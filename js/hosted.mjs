import {api} from "./platform.js";
const avatars={fox:"Fox",owl:"Owl",cat:"Cat",panda:"Panda",turtle:"Turtle",dolphin:"Dolphin"};
const avatarArt={fox:"🦊",owl:"🦉",cat:"🐱",panda:"🐼",turtle:"🐢",dolphin:"🐬"};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let dialog,body,status,timer,pollTimer,current=null,token=null,signature="",busy=false,getUser=()=>null;
const request=(action,data={})=>api("hosted/"+action,"POST",data);
function stored(code){try{return sessionStorage.getItem("qb-game:"+code);}catch{return null;}}
function remember(code,t){try{sessionStorage.setItem("qb-game:"+code,t);}catch{}}
function button(label,fn,primary=false){
  const b=document.createElement("button");b.type="button";b.className="btn "+(primary?"btn-primary":"btn-secondary");b.textContent=label;
  b.onclick=()=>run(fn,b);return b;
}
async function run(fn,b){
  if(b)b.disabled=true;
  try{status.textContent="";await fn();}catch(e){status.textContent=e.message;}
  finally{if(b)b.disabled=false;}
}
function stop(){clearTimeout(pollTimer);clearInterval(timer);current=null;signature="";busy=false;}
function show(){
  if(!dialog){
    dialog=document.createElement("dialog");dialog.className="hosted-dialog";
    dialog.innerHTML='<header><h2>Quiz multiplayer</h2><button type="button" class="btn btn-ghost" data-close>Close</button></header><p role="status" class="hosted-status"></p><div class="hosted-body"></div>';
    document.body.append(dialog);body=dialog.querySelector(".hosted-body");status=dialog.querySelector(".hosted-status");
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();dialog.addEventListener("close",stop);
  }
  stop();body.replaceChildren();status.textContent="";if(!dialog.open)dialog.showModal();
}
function form(html){const f=document.createElement("form");f.className="hosted-form";f.innerHTML=html;body.append(f);return f;}
function submit(f,label,fn){
  const b=document.createElement("button");b.type="submit";b.className="btn btn-primary";b.textContent=label;f.append(b);
  f.onsubmit=e=>{e.preventDefault();run(()=>fn(new FormData(f)),b);};
}
export function initHosted(options={}){
  getUser=options.getUser||getUser;
  document.getElementById("join-hosted")?.addEventListener("click",()=>openJoin());
  document.getElementById("host-current")?.addEventListener("click",()=>{const q=options.getCurrent?.();if(q)openHost(q);});
  const code=new URLSearchParams(location.search).get("join");
  if(/^\d{6}$/.test(code||""))openJoin(code);
}
export function openHost(quiz){
  show();body.innerHTML="<h3>Host "+esc(quiz.title)+"</h3>";
  if(!getUser()){status.textContent="Sign in to host a quiz.";return;}
  const f=form('<label>Play type<select name="play"><option value="live">Host-paced live</option><option value="self">Self-paced challenge</option></select></label>'+
    '<label>Game mode<select name="mode"><option value="classic">Classic</option><option value="teams">Teams</option><option value="island">Island Journey</option></select></label>'+
    '<label>Seconds per live question (0 = unlimited)<input name="seconds" type="number" min="0" max="300" value="30"></label>'+
    '<label><input name="speed" type="checkbox"> Speed bonus for timed questions</label>'+
    '<label>Challenge deadline (local time)<input name="deadline" type="datetime-local"></label>');
  const d=new Date(Date.now()+86400000);f.elements.deadline.value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  const update=()=>{f.elements.deadline.disabled=f.elements.play.value!=="self";f.elements.seconds.disabled=f.elements.play.value==="self";f.elements.speed.disabled=f.elements.play.value==="self"||f.elements.mode.value==="island";};
  f.onchange=update;update();
  submit(f,"Create session",async data=>{
    const play=data.get("play"),options={play,mode:data.get("mode"),seconds:Number(data.get("seconds")),speed:data.has("speed"),deadline:play==="self"?new Date(data.get("deadline")).getTime():undefined};
    const s=await request("create",{quizId:quiz.id,options});begin(s,null);
  });
}
export function openJoin(code=""){
  show();body.innerHTML="<h3>Join a quiz</h3>";
  const f=form('<label>Room code<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required value="'+esc(code)+'"></label>'+
    '<label>Nickname<input name="nickname" maxlength="24" required autocomplete="off"></label>'+
    '<label>Avatar<select name="avatar">'+Object.entries(avatars).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join("")+'</select></label>');
  submit(f,"Join session",async data=>{
    const code=String(data.get("code"));
    if(stored(code)){
      try{const s=await request("state",{code,token:stored(code)});begin(s,stored(code));return;}catch{}
    }
    const s=await request("join",{code,nickname:data.get("nickname"),avatar:data.get("avatar")});
    remember(code,s.token);begin(s,s.token);
  });
  if(getUser())body.append(button("Resume as host",async()=>{
    const s=await request("state",{code:f.elements.code.value});begin(s,null);
  }));
  if(code&&stored(code))run(async()=>begin(await request("state",{code,token:stored(code)}),stored(code)));
}
function begin(s,t){
  stop();current=s;token=t;signature="";render(true);schedule();
  timer=setInterval(()=>{const el=body.querySelector("[data-timer]");if(el&&current?.endsAt)el.textContent=Math.max(0,Math.ceil((current.endsAt-Date.now())/1000))+"s";},250);
}
async function act(action,extra={}){
  if(busy)return;busy=true;
  try{const s=await request(action,{code:current.code,token,...extra});current=s;render(true);}
  finally{busy=false;}
}
function schedule(){
  clearTimeout(pollTimer);if(!current||!dialog.open)return;
  pollTimer=setTimeout(async()=>{
    let delay=2000;
    try{if(!busy){const s=await request("state",{code:current.code,token});current=s;render(false);}}
    catch(e){status.textContent="Connection interrupted. Retrying.";delay=5000;}
    schedule();
  },2000);
}
function render(force){
  const s=current;if(!s)return;
  const sig=[s.code,s.phase,s.index,s.answered,s.question?.id,s.host,s.locked].join(":");
  if(force||sig!==signature){
    signature=sig;body.replaceChildren();
    const title=document.createElement("h3");title.textContent=s.title;body.append(title);
    const share=document.createElement("p");share.className="hosted-code";share.textContent="Room code: "+s.code+" · "+s.mode+" · "+s.play;body.append(share);
    const controls=document.createElement("div");controls.className="hosted-actions";body.append(controls);
    if(s.host){
      controls.append(button("Show QR / link",async()=>{
        const {image}=await request("qr",{code:s.code});
        const area=document.createElement("div");area.innerHTML='<img alt="Join QR code" width="180" src="'+esc(image)+'"><p><a href="'+esc(location.origin+"/?join="+s.code)+'">Join link</a></p>';body.append(area);
      }));
      const actions=s.play==="self"?(s.phase==="active"?["lock","end"]:[]):s.phase==="lobby"?["start","lock","end"]:s.phase==="question"?["pause","reveal","lock","end"]:s.phase==="paused"?["resume","lock","end"]:s.phase==="reveal"?["next","lock","end"]:[];
      for(const a of actions)controls.append(button(a==="lock"?(s.locked?"Unlock joining":"Lock joining"):a[0].toUpperCase()+a.slice(1),()=>act("control",{action:a}),a==="start"||a==="next"));
      controls.append(button("Download report CSV",downloadReport));
    }
    if(s.playerId)controls.append(button("Review my answers",async()=>{
      const result=await request("review",{code:s.code,token});
      const review=document.createElement("section");review.className="hosted-review";
      review.innerHTML="<h3>Answer review</h3>"+result.answers.map(a=>"<article><h4>"+esc(a.question.prompt||a.question.text)+"</h4><p>"+esc(answerText(a.question))+"</p><p>"+esc(a.question.explanation||"")+"</p></article>").join("");
      body.append(review);
    }));
    const main=document.createElement("section");main.className="hosted-question";body.append(main);
    if(s.phase==="paused")main.textContent="Game paused.";
    else if(s.phase==="lobby")main.textContent="Waiting for the host to start.";
    else if(s.question)renderQuestion(main,s);
    else main.textContent=s.phase==="finished"?"Session ended.":"You have completed the challenge.";
    const rank=document.createElement("section");rank.dataset.ranking="";body.append(rank);
  }
  const rank=body.querySelector("[data-ranking]");if(!rank)return;
  rank.innerHTML="<h3>Participants · "+s.players.length+"/20</h3>"+
    (s.myStats?"<p>Your accuracy: "+(s.myStats.graded?Math.round(100*s.myStats.correct/s.myStats.graded)+"%":"—")+" · Completed: "+s.myStats.completed+"/"+s.total+" · Self-assessed: "+s.myStats.selfCorrect+"/"+s.myStats.selfRated+"</p>":"")+
    (s.host&&s.phase==="question"?"<p>Answers received: "+s.answerCount+"</p>":"")+
    (s.mode==="teams"?"<p>Team 1: "+s.teams[0]+" · Team 2: "+s.teams[1]+"</p>":"")+
    (s.mode==="island"?"<p>Island checkpoints advance with correct answers.</p>":"");
  const ul=document.createElement("ol");
  for(const p of s.players){
    const li=document.createElement("li");li.textContent=(avatarArt[p.avatar]||"")+" "+p.nickname+" · "+(s.mode==="island"?p.island+" checkpoints":p.points+" pts")+(p.team!==null?" · Team "+(p.team+1):"");
    if(s.mode==="island"){const progress=document.createElement("progress");progress.className="island-progress";progress.max=s.total;progress.value=p.island;progress.setAttribute("aria-label",p.nickname+" island progress");li.append(progress);}
    if(s.host&&s.phase!=="finished")li.append(button("Remove",()=>act("remove",{playerId:p.id})));
    ul.append(li);
  }
  rank.append(ul);
}
function answerText(q){
  if(q.type==="mcq")return "Answer: "+(q.acceptedAnswers||[q.answer]).map(i=>q.choices[i]).join(", ");
  if(q.type==="multi")return "Answer: "+(q.answer||[]).map(i=>q.choices[i]).join(", ");
  if(q.type==="tf")return "Answer: "+String(q.answer);
  const answer=q.modelAnswer??q.answer??q.pairs??q.acceptedAnswers??"Reading complete";
  return "Answer: "+(typeof answer==="object"?JSON.stringify(answer):answer);
}
function renderQuestion(main,s){
  const q=s.question;
  main.innerHTML="<p>Question "+(s.index+1)+" / "+s.total+' <strong data-timer></strong></p><h3>'+esc(q.prompt||q.text)+'</h3>';
  if(q.text&&q.prompt)main.insertAdjacentHTML("beforeend","<p>"+esc(q.text)+"</p>");
  const images=[q.image,...(Array.isArray(q.images)?q.images:[])].filter(x=>typeof x==="string"&&/^(https?:\/\/|\/(?!\/)|data:image\/(?:png|jpeg|webp);base64,)/i.test(x));
  for(const src of images){const img=document.createElement("img");img.src=src;img.alt="Question illustration";img.className="hosted-image";main.append(img);}
  if(s.feedback||s.phase==="reveal"){
    main.insertAdjacentHTML("beforeend","<p>"+esc(q.explanation||"Answer revealed.")+"</p><p>"+esc(answerText(q))+"</p>");
    if(s.play==="live"&&s.answered&&["writing","essay","fill","code","code-writing","coding"].includes(q.type)&&s.feedback?.selfRating==null)
      main.append(button("Self-assessed correct",()=>act("rate",{index:s.index,rating:true})),button("Self-assessed incorrect",()=>act("rate",{index:s.index,rating:false})));
    if(s.play==="self"&&s.answered){
      if(["writing","essay","fill","code","code-writing","coding"].includes(q.type)&&s.feedback?.selfRating==null){
        main.append(button("Self-assessed correct",()=>act("rate",{index:s.index,rating:true})),button("Self-assessed incorrect",()=>act("rate",{index:s.index,rating:false})));
      }else main.append(button("Continue",()=>act("continue",{index:s.index}),true));
    }
    return;
  }
  if(s.answered){main.insertAdjacentHTML("beforeend","<p>Answer submitted. Waiting for reveal.</p>");return;}
  if(s.host&&!s.playerId){
    if(q.choices){const list=document.createElement("ol");for(const choice of q.choices){const li=document.createElement("li");li.textContent=choice;list.append(li);}main.append(list);}
    main.insertAdjacentHTML("beforeend","<p>Waiting for player answers.</p>");return;
  }
  const f=document.createElement("form");f.className="hosted-form";main.append(f);
  if(q.type==="mcq"||q.type==="multi")q.choices.forEach((c,i)=>f.insertAdjacentHTML("beforeend",'<label><input type="'+(q.type==="multi"?"checkbox":"radio")+'" name="choice" value="'+i+'" '+(q.type==="mcq"?"required":"")+'> '+esc(c)+'</label>'));
  else if(q.type==="tf")f.innerHTML='<label><input type="radio" name="choice" value="true" required> True</label><label><input type="radio" name="choice" value="false"> False</label>';
  else if(q.type==="numeric")f.innerHTML='<label>Number<input name="value" type="number" step="any" required></label>';
  else if(q.type==="match")q.left.forEach((l,i)=>f.insertAdjacentHTML("beforeend",'<label>'+esc(l)+'<select name="m'+i+'" required><option value="">Select</option>'+q.right.map((r,j)=>'<option value="'+j+'">'+esc(r)+'</option>').join("")+'</select></label>'));
  else if(q.type!=="reading")f.innerHTML='<label>Your response<textarea name="value" maxlength="20000" required></textarea></label>';
  submit(f,q.type==="reading"?"Mark read":"Submit answer",async data=>{
    let value=q.type==="mcq"?Number(data.get("choice")):q.type==="multi"?data.getAll("choice").map(Number):q.type==="tf"?data.get("choice")==="true":q.type==="numeric"?Number(data.get("value")):q.type==="reading"?true:q.type==="match"?q.left.map((_,i)=>({leftIndex:i,rightIndex:Number(data.get("m"+i))})):String(data.get("value"));
    await act("answer",{index:s.index,value});
  });
}
async function downloadReport(){
  const r=await request("report",{code:current.code});
  const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const csv=[["Player","Points","Correct","Graded","Completed","Self-correct","Self-rated"],...r.players.map(p=>[p.nickname,p.points,p.correct,p.graded,p.completed,p.selfCorrect,p.selfRated]),[],["Question","Responses","Correct","Graded","Self-correct","Self-rated"],...r.questions.map(q=>[q.prompt,q.responses,q.correct,q.graded,q.selfCorrect,q.selfRated])].map(row=>row.map(cell).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="quiz-report-"+current.code+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
