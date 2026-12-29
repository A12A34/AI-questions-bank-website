const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../server/hosted-engine.cjs");
const {createHostedRoutes}=require("../server/hosted.cjs");
test("hosted Vercel route uses the platform handler",()=>{
  assert.equal(require("../api/hosted/[action].js"),require("../server/api.cjs").handler);
});
const quiz={title:"Test",questions:[
  {id:"q1",type:"mcq",prompt:"Pick",choices:["A","B"],answer:1,explanation:"B"},
  {id:"q2",type:"tf",prompt:"True?",answer:true},
  {id:"q3",type:"writing",prompt:"Explain",modelAnswer:"Example"}
]};
test("live timing, pause, duplicate answers and self assessment",()=>{
  const s=E.create(quiz,{seconds:10,speed:true,mode:"classic"},1000),players=[],rs=[];
  E.join(s,players,"Player","owl",1000);E.control(s,"start",1000);
  E.answer(s,players[0],rs,0,1,2000);
  assert.throws(()=>E.answer(s,players[0],rs,0,1,2001));
  assert.ok(rs[0].data.points>1000);
  E.control(s,"pause",3000);E.control(s,"resume",5000);
  assert.equal(s.endsAt,13000);assert.equal(E.advanceClock(s,13000),true);
  assert.equal(s.phase,"reveal");E.control(s,"next",13000);
  assert.throws(()=>E.answer(s,players[0],rs,0,1,13001));
});
test("all question types and matching order",()=>{
  const cases=[
    [{type:"mcq",choices:["a","b"],answer:1},1,true],
    [{type:"tf",answer:false},true,false],
    [{type:"multi",choices:["a","b","c"],answer:[0,2]},[2,0],true],
    [{type:"numeric",answer:2},2,true],
    [{type:"match",pairs:[{left:"a",right:"x"},{left:"b",right:"y"}],hostedOrder:[1,0]},[{leftIndex:0,rightIndex:1},{leftIndex:1,rightIndex:0}],true],
    ...["writing","essay","fill","code","code-writing"].map(type=>[{type},"response",null]),
    [{type:"reading"},true,null]
  ];
  for(const [q,v,expected] of cases)assert.equal(E.grade(q,v),expected);
  assert.equal(E.publicQuestion(quiz.questions[0],false).answer,undefined);
});
test("self-paced deadline and acknowledgment",()=>{
  const s=E.create(quiz,{play:"self",deadline:10000},1000),p=[],r=[];
  E.join(s,p,"Player","fox",1000);E.answer(s,p[0],r,0,1,2000);
  assert.throws(()=>E.answer(s,p[0],r,1,true,2001));
  r[0].data.acknowledged=true;E.answer(s,p[0],r,1,true,2002);
  assert.throws(()=>E.answer(s,p[0],r,2,"text",10000));
  E.advanceClock(s,10000);assert.equal(s.phase,"finished");
});
test("atomic concurrent joins, privacy and host controls",async()=>{
  let bundle={session:{id:"session",code:"123456",host_id:"host",expires_at:new Date(Date.now()+60000).toISOString(),version:0,state:E.create(quiz,{seconds:30})},players:[],responses:[]};
  const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
  const db=async(table,filters,options)=>{
    if(table==="site_settings")return [{public_access:true}];
    if(table==="hosted_sessions")return [{id:"session"}];
    const args=JSON.parse(options.body);
    if(table==="rpc/hosted_rate")return true;
    if(table==="rpc/hosted_read")return structuredClone(bundle);
    if(table==="rpc/hosted_commit"){
      if(args.p_version!==bundle.session.version)return false;
      bundle.session.state=args.p_state;bundle.session.version++;
      for(const p of args.p_players){const i=bundle.players.findIndex(x=>x.id===p.id);if(i<0)bundle.players.push(p);else bundle.players[i]=p;}
      for(const r of args.p_responses){const i=bundle.responses.findIndex(x=>x.player_id===r.player_id&&x.question_index===r.question_index);if(i<0)bundle.responses.push(r);else bundle.responses[i]=r;}
      return true;
    }
    throw Error(table);
  };
  const route=createHostedRoutes({db,fail,requireUser:u=>{if(!u)fail(401,"Sign in");},validateKey:x=>x});
  const req={method:"POST",headers:{"x-real-ip":"test"}};
  const call=(action,data,user=null)=>route(req,"hosted/"+action,data,user);
  const joined=await Promise.all(Array.from({length:20},(_,i)=>call("join",{code:"123456",nickname:"Player "+i,avatar:"owl"})));
  assert.equal(bundle.players.length,20);
  await assert.rejects(call("join",{code:"123456",nickname:"Extra"}));
  await assert.rejects(call("control",{code:"123456",action:"start"}));
  await call("control",{code:"123456",action:"start"},{id:"host"});
  const token=joined[0].token;
  const answer=await call("answer",{code:"123456",token,index:0,value:1});
  assert.equal(answer.question.answer,undefined);assert.equal(answer.myAnswers[0].correct,undefined);
  assert.equal(answer.myStats.points,0);
  await call("control",{code:"123456",action:"reveal"},{id:"host"});
  const revealed=await call("state",{code:"123456",token});
  assert.equal(revealed.question.answer,1);assert.equal(revealed.myAnswers[0].correct,true);
});
