const {randomInt,createHmac}=require("node:crypto");
const E=require("./hosted-engine.cjs");
function createHostedRoutes({db,fail,requireUser,validateKey}){
  const rpc=(name,args)=>db("rpc/"+name,{}, {method:"POST",body:JSON.stringify(args)});
  const one=async(table,filters)=>(await db(table,{...filters,limit:"1"}))[0];
  const codeCheck=code=>{if(!/^\d{6}$/.test(code||""))fail(400,"Enter a six-digit code.");return code;};
  async function locate(code){
    const row=await one("hosted_sessions",{code:"eq."+codeCheck(code),select:"id"});
    if(!row)fail(404,"Session not found.");
    return row.id;
  }
  async function read(id){const b=await rpc("hosted_read",{p_id:id});if(!b)fail(404,"Session not found.");return b;}
  function tick(b,now){
    if(now>=new Date(b.session.expires_at).getTime()&&b.session.state.phase!=="finished"){
      b.session.state.phase="finished";b.session.state.endsAt=null;return true;
    }
    return E.advanceClock(b.session.state,now);
  }
  function playerFor(b,token){
    if(typeof token!=="string"||token.length>100)return null;
    return b.players.find(p=>!p.data.removed&&p.data.tokenHash===E.hash(token))||null;
  }
  function project(b,user,token,now){
    const s=b.session.state,host=user?.id===b.session.host_id,p=playerFor(b,token);
    if(!host&&!p)fail(403,"Join this session first.");
    const revealedResponses=b.responses.filter(r=>s.play==="self"||s.phase==="finished"||
      r.question_index<s.index||(s.phase==="reveal"&&r.question_index===s.index));
    const ranking=E.summary(s,b.players,revealedResponses);
    const mine=p?b.responses.filter(r=>r.player_id===p.id):[];
    const index=s.play==="self"?(p?Array.from({length:s.questions.length},(_,i)=>i).find(i=>!mine.find(r=>r.question_index===i)?.data.acknowledged)??s.questions.length:0):s.index;
    const reveal=s.play==="live"&&(s.phase==="reveal"||s.phase==="finished")||s.play==="self"&&mine.some(r=>r.question_index===index);
    const visible=s.play==="self"?index<s.questions.length&&(s.phase==="active"||mine.some(r=>r.question_index===index)):s.phase==="question"||s.phase==="reveal"||s.phase==="paused";
    const q=visible?E.publicQuestion(s.questions[index],reveal):null;
    const answered=mine.find(r=>r.question_index===index);
    return {code:b.session.code,title:s.title,play:s.play,mode:s.mode,phase:s.phase,locked:s.locked,host,playerId:p?.id||null,
      index,total:s.questions.length,seconds:s.seconds,endsAt:s.endsAt,deadline:s.deadline,now,question:q,
      answered:!!answered,feedback:answered&&reveal?{correct:answered.data.correct,selfRating:answered.data.selfRating}:null,
      players:ranking.map(({id,nickname,avatar,team,points,island,correct,graded,completed})=>({id,nickname,avatar,team,points,island,...(host||id===p?.id?{correct,graded,completed}:{})})),
      teams:[0,1].map(team=>ranking.filter(p=>p.team===team).reduce((n,p)=>n+p.points,0)),
      answerCount:b.responses.filter(r=>r.question_index===s.index).length,
      myStats:p?ranking.find(x=>x.id===p.id)||null:null,
      myAnswers:mine.map(r=>({index:r.question_index,...(revealedResponses.includes(r)?{correct:r.data.correct,selfRating:r.data.selfRating}:{})}))};
  }
  async function transact(id,fn){
    for(let retry=0;retry<30;retry++){
      const b=await read(id),oldPlayers=new Map(b.players.map(p=>[p.id,JSON.stringify(p.data)]));
      const oldResponses=new Map(b.responses.map(r=>[r.player_id+":"+r.question_index,JSON.stringify(r.data)]));
      const now=Date.now();tick(b,now);
      const result=fn(b,now);
      const players=b.players.filter(p=>oldPlayers.get(p.id)!==JSON.stringify(p.data)).map(p=>({id:p.id,data:p.data}));
      const responses=b.responses.filter(r=>oldResponses.get(r.player_id+":"+r.question_index)!==JSON.stringify(r.data)).map(r=>({player_id:r.player_id,question_index:r.question_index,data:r.data}));
      // A commit also serializes clock transitions and concurrent joins.
      if(players.length||responses.length||result.force){
        const ok=await rpc("hosted_commit",{p_id:id,p_version:b.session.version,p_state:b.session.state,p_players:players,p_responses:responses});
        if(!ok){await new Promise(resolve=>setTimeout(resolve,5+randomInt(35)));continue;}
      }
      return {b,result:result.value};
    }
    fail(409,"Session changed. Please retry.");
  }
  // Capture the state before clock/control changes for compare-and-swap.
  async function change(id,fn){
    return transact(id,(b,now)=>{
      const value=fn(b,now);return {value,force:true};
    });
  }
  async function limited(req,kind,limit){
    const ip=String(req.headers["x-real-ip"]||req.socket?.remoteAddress||"unknown");
    const bucket=createHmac("sha256",process.env.SUPABASE_SERVICE_ROLE_KEY||"local-test").update(kind+":"+ip).digest("hex");
    if(!await rpc("hosted_rate",{p_bucket:bucket,p_limit:limit}))fail(429,"Too many attempts. Try again in a minute.");
  }
  return async function hostedRoute(req,path,body,user){
    if(!path.startsWith("hosted/"))return undefined;
    if(req.method!=="POST")fail(405,"Method not allowed.");
    if(path==="hosted/create"){
      requireUser(user);await limited(req,"create",10);
      const quiz=await one("quizzes",{id:"eq."+validateKey(body.quizId)});
      if(!quiz)fail(404,"Quiz not found.");
      const folder=quiz.folder_id?await one("folders",{id:"eq."+quiz.folder_id}):null;
      const publicQuiz=quiz.status==="approved"&&(!quiz.folder_id||folder?.visible);
      const ownDraft=quiz.author_id===user.id&&quiz.status==="draft";
      if(!publicQuiz&&!ownDraft)fail(403,"You cannot host this quiz.");
      const state=E.create(quiz.content,body.options||{});
      const expires=new Date(state.play==="self"?state.deadline:Date.now()+86400000).toISOString();
      for(let i=0;i<12;i++){
        const code=String(randomInt(1000000)).padStart(6,"0");
        try{
          const rows=await db("hosted_sessions",{}, {method:"POST",body:JSON.stringify({code,host_id:user.id,expires_at:expires,state})});
          return project({session:rows[0],players:[],responses:[]},user,null,Date.now());
        }catch(e){if(e.status!==409)throw e;}
      }
      fail(503,"Could not allocate a room code. Try again.");
    }
    if(path==="hosted/join"){
      if(!user){const settings=await one("site_settings",{id:"eq.1"});if(!settings?.public_access)fail(401,"Sign in to join.");}
      await limited(req,"join",30);
      const id=await locate(body.code);
      const {b,result}=await change(id,(b,now)=>{
        if(new Date(b.session.expires_at).getTime()<=now)fail(409,"Session expired.");
        return E.join(b.session.state,b.players,body.nickname,body.avatar,now);
      });
      return {token:result.token,...project(b,null,result.token,Date.now())};
    }
    if(!["hosted/state","hosted/control","hosted/answer","hosted/rate","hosted/continue","hosted/remove","hosted/report","hosted/qr","hosted/review"].includes(path))fail(404,"Unknown session action.");
    const id=await locate(body.code),token=body.token;
    if(path==="hosted/qr"){
      requireUser(user);const b=await read(id);
      if(b.session.host_id!==user.id)fail(403,"Only the host can share this code.");
      const origin=String(req.headers.origin||"");
      if(!/^https?:\/\/[^/]+$/.test(origin))fail(400,"Invalid origin.");
      const qr=require("qrcode-generator")(0,"M");qr.addData(origin+"/?join="+b.session.code);qr.make();
      return {image:"data:image/svg+xml;base64,"+Buffer.from(qr.createSvgTag({cellSize:4,margin:8,scalable:true})).toString("base64")};
    }
    if(path==="hosted/state"){
      const b=await read(id);
      if(!user||user.id!==b.session.host_id){if(!playerFor(b,token))fail(403,"Join this session first.");}
      if(tick(b,Date.now())) {
        const updated=await change(id,()=>null);return project(updated.b,user,token,Date.now());
      }
      return project(b,user,token,Date.now());
    }
    if(path==="hosted/report"){
      requireUser(user);const b=await read(id);
      if(b.session.host_id!==user.id)fail(403,"Only the host can view this report.");
      const s=b.session.state;
      return {title:s.title,players:E.summary(s,b.players,b.responses),questions:s.questions.map((q,i)=>{
        const rs=b.responses.filter(r=>r.question_index===i);
        return {index:i,prompt:q.prompt||q.text||"",responses:rs.length,correct:rs.filter(r=>r.data.correct===true).length,graded:rs.filter(r=>typeof r.data.correct==="boolean").length,selfCorrect:rs.filter(r=>r.data.selfRating===true).length,selfRated:rs.filter(r=>typeof r.data.selfRating==="boolean").length};
      })};
    }
    if(path==="hosted/review"){
      const b=await read(id),p=playerFor(b,token),s=b.session.state;
      if(!p)fail(403,"Join this session first.");
      return {answers:b.responses.filter(r=>r.player_id===p.id&&(s.play==="self"||s.phase==="finished"||r.question_index<s.index||s.phase==="reveal"&&r.question_index===s.index))
        .map(r=>({index:r.question_index,question:E.publicQuestion(s.questions[r.question_index],true),result:{correct:r.data.correct,selfRating:r.data.selfRating}}))};
    }
    const {b}=await change(id,(b,now)=>{
      const s=b.session.state,host=user?.id===b.session.host_id,p=playerFor(b,token);
      if(["hosted/control","hosted/remove"].includes(path)){
        if(!host)fail(403,"Only the host can control this session.");
        if(path==="hosted/control")E.control(s,body.action,now);
        else {const target=b.players.find(p=>p.id===body.playerId);if(!target)fail(404,"Player not found.");target.data.removed=true;}
      }else{
        if(!p)fail(403,"Join this session first.");
        if(s.play==="self"&&(s.phase!=="active"||now>=s.deadline))fail(409,"Challenge has ended.");
        if(path==="hosted/answer")E.answer(s,p,b.responses,body.index,body.value,now);
        else if(path==="hosted/rate") E.rate(s,p,b.responses,body.index,body.rating);
        else {
          const r=b.responses.find(r=>r.player_id===p.id&&r.question_index===body.index);
          if(s.play!=="self"||!r)fail(400,"Answer first.");
          if(E.selfTypes.has(s.questions[body.index].type)&&typeof r.data.selfRating!=="boolean")fail(400,"Assess your answer first.");
          r.data.acknowledged=true;
        }
      }
    });
    return project(b,user,token,Date.now());
  };
}
module.exports={createHostedRoutes};
