const {randomUUID,randomBytes,createHash}=require("node:crypto");
const types=new Set(["mcq","tf","multi","numeric","match","writing","essay","fill","code","code-writing","coding","reading"]);
const selfTypes=new Set(["writing","essay","fill","code","code-writing","coding"]);
const hash=s=>createHash("sha256").update(s).digest("hex");
function bad(message,status=400){throw Object.assign(new Error(message),{status});}
function sameSet(a,b){return a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));}
function grade(q,value){
  const n=q.choices?.length||0, valid=i=>Number.isInteger(i)&&i>=0&&i<n;
  if(q.type==="mcq"){if(!valid(value))bad("Invalid choice.");return (q.acceptedAnswers||(Array.isArray(q.answer)?q.answer:[q.answer])).includes(value);}
  if(q.type==="tf"){if(typeof value!=="boolean")bad("Invalid answer.");return value===q.answer;}
  if(q.type==="multi"){if(!Array.isArray(value)||!value.every(valid)||new Set(value).size!==value.length)bad("Invalid choices.");return sameSet(value,Array.isArray(q.answer)?q.answer:q.acceptedAnswers||[q.answer]);}
  if(q.type==="numeric"){if(typeof value!=="number"||!Number.isFinite(value))bad("Enter a number.");return (q.acceptedAnswers||[q.answer]).some(x=>{
    const target=Number(x);if(!Number.isFinite(target))return false;
    const abs=Math.abs(target),tolerance=target===0?1e-9:abs<.01||abs>=1000?abs*.001: .001;
    return Math.abs(value-target)<=tolerance+1e-12;
  });}
  if(q.type==="match"){
    if(!Array.isArray(value)||value.length!==q.pairs.length||!sameSet(value.map(x=>x?.rightIndex),q.pairs.map((_,i)=>i))||!sameSet(value.map(x=>x?.leftIndex),q.pairs.map((_,i)=>i)))bad("Complete all matches.");
    return value.every(x=>{
      const original=(q.hostedOrder||q.pairs.map((_,i)=>i))[x.rightIndex];
      const pair=q.pairs[x.leftIndex],right=q.pairs[original]?.right;
      return right===pair.right||(pair.acceptedMatches||[]).includes(right);
    });
  }
  if(selfTypes.has(q.type)){if(typeof value!=="string"||!value.trim()||value.length>20000)bad("Enter an answer.");return null;}
  if(q.type==="reading"){if(value!==true)bad("Mark the reading complete.");return null;}
  bad("Unsupported question type.");
}
function publicQuestion(q,reveal){
  if(!q)return null;
  const out={id:q.id,type:q.type,prompt:q.prompt||"",text:q.text,image:q.image,images:q.images,language:q.language,choices:q.choices};
  // Matching labels are separately shuffled in the UI using stable indexes.
  if(q.type==="match"){
    out.left=q.pairs.map(p=>p.left);
    out.right=(q.hostedOrder||q.pairs.map((_,i)=>i)).map(i=>q.pairs[i].right);
  }
  if(reveal)Object.assign(out,{answer:q.answer,acceptedAnswers:q.acceptedAnswers,modelAnswer:q.modelAnswer,pairs:q.pairs,explanation:q.explanation,explanationImages:q.explanationImages});
  return out;
}
function create(content,options,now=Date.now()){
  const mode=["classic","teams","island"].includes(options.mode)?options.mode:"classic";
  const play=options.play==="self"?"self":"live";
  const seconds=Math.max(0,Math.min(300,Math.floor(Number(options.seconds)||0)));
  const deadline=play==="self"?Number(options.deadline||now+86400000):null;
  if(play==="self"&&(!Number.isFinite(deadline)||deadline<=now||deadline>now+7*86400000))bad("Choose a deadline within seven days.");
  if(!Array.isArray(content.questions)||!content.questions.length||content.questions.some(q=>!types.has(q.type)))bad("Quiz contains unsupported questions.");
  const questions=structuredClone(content.questions);
  for(const q of questions)if(q.type==="match"){
    q.hostedOrder=q.pairs.map((_,i)=>i);
    for(let i=q.hostedOrder.length-1;i>0;i--){const j=require("node:crypto").randomInt(i+1);[q.hostedOrder[i],q.hostedOrder[j]]=[q.hostedOrder[j],q.hostedOrder[i]];}
  }
  return {title:content.title,questions,play,mode,seconds,speed:!!options.speed&&mode!=="island",deadline,phase:play==="self"?"active":"lobby",index:0,locked:false,endsAt:null,remaining:null};
}
function advanceClock(s,now){
  if(s.play==="live"&&s.phase==="question"&&s.endsAt&&now>=s.endsAt){s.phase="reveal";s.endsAt=null;return true;}
  if(s.play==="self"&&s.phase==="active"&&now>=s.deadline){s.phase="finished";return true;}
  return false;
}
function control(s,action,now){
  if(action==="lock"){s.locked=!s.locked;return;}
  if(action==="end"){s.phase="finished";s.endsAt=null;return;}
  if(s.play!=="live")bad("This control requires live play.");
  if(action==="start"&&s.phase==="lobby"||action==="next"&&s.phase==="reveal"){
    if(action==="next")s.index++;
    if(s.index>=s.questions.length){s.phase="finished";return;}
    s.phase="question";s.endsAt=s.seconds?now+s.seconds*1000:null;return;
  }
  if(action==="reveal"&&s.phase==="question"){s.phase="reveal";s.endsAt=null;return;}
  if(action==="pause"&&s.phase==="question"){s.remaining=s.endsAt?Math.max(0,s.endsAt-now):null;s.phase="paused";s.endsAt=null;return;}
  if(action==="resume"&&s.phase==="paused"){s.phase="question";s.endsAt=s.remaining===null?null:now+s.remaining;return;}
  bad("Action is unavailable in this phase.",409);
}
function join(s,players,nickname,avatar,now){
  if(s.locked||s.phase==="finished"||s.play==="live"&&s.phase!=="lobby")bad("Joining is closed.",409);
  if(players.filter(p=>!p.data.removed).length>=20)bad("Session is full.",409);
  nickname=String(nickname||"").trim();
  if(!/^[\p{L}\p{N} _-]{1,24}$/u.test(nickname))bad("Use 1–24 letters, numbers or spaces.");
  if(players.some(p=>!p.data.removed&&p.data.nickname.toLowerCase()===nickname.toLowerCase()))bad("Nickname is already in use.");
  const token=randomBytes(32).toString("base64url");
  const id=randomUUID(), counts=[0,0];
  players.filter(p=>!p.data.removed).forEach(p=>counts[p.data.team||0]++);
  const data={nickname,avatar:["fox","owl","cat","panda","turtle","dolphin"].includes(avatar)?avatar:"owl",team:s.mode==="teams"?(counts[0]<=counts[1]?0:1):null,tokenHash:hash(token),removed:false,joinedAt:now};
  players.push({id,data});return {id,token};
}
function answer(s,player,responses,index,value,now){
  if(!Number.isInteger(index)||index<0||index>=s.questions.length)bad("Invalid question.");
  if(player.data.removed)bad("Removed from session.",403);
  if(s.play==="live"&&(s.phase!=="question"||index!==s.index||s.endsAt&&now>=s.endsAt))bad("Question is closed.",409);
  if(s.play==="self"&&(s.phase!=="active"||now>=s.deadline))bad("Challenge has ended.",409);
  if(responses.some(r=>r.player_id===player.id&&r.question_index===index))bad("Answer already submitted.",409);
  if(s.play==="self"&&index>0&&!responses.some(r=>r.player_id===player.id&&r.question_index===index-1&&r.data.acknowledged))bad("Complete the preceding question first.");
  const q=s.questions[index],correct=grade(q,value);
  const bonus=correct&&s.speed&&s.endsAt?Math.max(0,Math.min(500,Math.round(500*(s.endsAt-now)/(s.seconds*1000)))):0;
  responses.push({player_id:player.id,question_index:index,data:{value,correct,points:correct?1000+bonus:0,at:now,selfRating:null}});
}
function rate(s,player,responses,index,rating){
  const q=s.questions[index],r=responses.find(x=>x.player_id===player.id&&x.question_index===index);
  if(!q||!selfTypes.has(q.type)||!r||typeof rating!=="boolean")bad("Invalid self assessment.");
  if(s.play==="live"&&!(s.phase==="reveal"&&index===s.index||s.phase==="finished"||index<s.index))bad("Wait for answer reveal.");
  r.data.selfRating=rating;
}
function summary(s,players,responses){
  return players.filter(p=>!p.data.removed).map(p=>{
    const rs=responses.filter(r=>r.player_id===p.id),objective=rs.filter(r=>typeof r.data.correct==="boolean");
    return {id:p.id,nickname:p.data.nickname,avatar:p.data.avatar,team:p.data.team,points:objective.reduce((a,r)=>a+r.data.points,0),correct:objective.filter(r=>r.data.correct).length,graded:objective.length,completed:rs.length,selfCorrect:rs.filter(r=>r.data.selfRating===true).length,selfRated:rs.filter(r=>typeof r.data.selfRating==="boolean").length,island:rs.filter(r=>r.data.correct===true||r.data.selfRating===true).length};
  }).sort((a,b)=>b.points-a.points||b.correct-a.correct||a.nickname.localeCompare(b.nickname));
}
module.exports={hash,bad,grade,create,advanceClock,control,join,answer,rate,summary,publicQuestion,selfTypes};
