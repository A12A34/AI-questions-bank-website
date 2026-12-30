import {api} from "./platform.js";
import {getPreferences} from "./preferences.mjs?v=4";
import {renderMarkdown,toMarkdown,downloadFile,progressFile,parseProgress,isAutoComplete,offlineStudy} from "./study-content.mjs";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn,cls="btn btn-secondary")=>{const b=el("button",text,cls);b.type="button";b.onclick=()=>run(fn);return b;};
const status=msg=>{$("study-status").textContent=msg||"";};
const run=async fn=>{try{await fn();}catch(e){status(e.message||"Study Hub is unavailable.");}};
const readStore=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}");}catch{return {};}};
const saveStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{status("Browser storage is unavailable.");}};
let lessons=[],progress={},user=null,active=null,timer=null,routeVersion=0,manualOverride=false,hubActive=false,loadedFor,loadedAt=0;
const guestKey="study-hub-guest-v1";
function stopTimer(){clearInterval(timer);timer=null;}
function setPanels(name) {
  for(const [id,kind] of [["study-library","library"],["study-reader","reader"],["study-editor","editor"]])$(id).hidden=name!==kind;
}
function navigate(path){location.hash=path;}
async function saveProgress(id,completed) {
  progress[id]=completed;
  if(!user){saveStore(guestKey,progress);return;}
  const key="study-hub-pending-"+user.id,pending=readStore(key);pending[id]=completed;saveStore(key,pending);
  await api("study/progress","PUT",{lesson_id:id,completed});
  const remaining=readStore(key);if(remaining[id]===completed){delete remaining[id];saveStore(key,remaining);}
}
async function loadProgress(remote) {
  user=globalThis.studySessionUser || null;
  $("study-admin").hidden=user?.role!=="admin";
  if(!user){progress=readStore(guestKey);return;}
  progress=Object.fromEntries(remote.progress.map(p=>[p.lesson_id,p.completed]));
  const pendingKey="study-hub-pending-"+user.id,pending=readStore(pendingKey),guest=readStore(guestKey);
  const valid=new Set(lessons.map(l=>l.id));
  for(const [id,value] of Object.entries(guest))if(valid.has(id)&&value&&!(id in progress)&&!(id in pending))pending[id]=true;
  for(const [id,value] of Object.entries(pending)) {
    if(!valid.has(id)){delete pending[id];continue;}
    try{await api("study/progress","PUT",{lesson_id:id,completed:value});progress[id]=value;delete pending[id];delete guest[id];}
    catch{progress[id]=value;status("Progress sync is pending. It will retry when you reopen Study Hub.");}
  }
  saveStore(pendingKey,pending);saveStore(guestKey,guest);
}
function populateSubjects(){
  const select=$("study-subject"),old=select.value;
  const subjects=[...new Set(lessons.filter(l=>!$("study-semester").value||l.semester_id===$("study-semester").value).map(l=>l.subject))].sort();
  select.replaceChildren(new Option("All subjects",""),...subjects.map(s=>new Option(s,s)));
  if(subjects.includes(old))select.value=old;
}
function visibleLessons(){
  const sem=$("study-semester").value,sub=$("study-subject").value,q=$("study-search").value.trim().toLowerCase();
  return lessons.filter(l=>(!sem||l.semester_id===sem)&&(!sub||l.subject===sub)&&(!q||[l.title,l.subject,l.summary].join(" ").toLowerCase().includes(q)));
}
function renderLibrary() {
  stopTimer();active=null;setPanels("library");populateSubjects();
  const host=$("study-cards");host.replaceChildren();
  const visible=visibleLessons(),groups=new Map();
  for(const l of visible){const key=l.semester_id+"|"+l.subject;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(l);}
  if(!groups.size){host.append(el("p","No lessons match your filters."));return;}
  for(const [key,items] of [...groups].sort(([a],[b])=>a.localeCompare(b))) {
    const [sem,subject]=key.split("|"),all=lessons.filter(l=>l.semester_id===sem&&l.subject===subject);
    const done=all.filter(l=>progress[l.id]).length,pct=all.length?Math.round(100*done/all.length):0;
    const group=el("section",undefined,"study-group"),head=el("div",undefined,"study-group-head");
    const title=el("div");title.append(el("p","Semester "+sem.slice(1),"eyebrow"),el("h2",subject),el("p",done+" of "+all.length+" lessons complete · "+pct+"%"));
    const bar=el("progress");bar.max=100;bar.value=pct;bar.setAttribute("aria-label",subject+" progress");title.append(bar);
    head.append(title,button("Download subject",()=>downloadLessons(all,subject)));group.append(head);
    const grid=el("div",undefined,"study-grid");
    for(const l of items){
      const card=el("article",undefined,"study-card");card.append(el("p",progress[l.id]?"Completed":"Not completed","study-badge"),el("h3",l.title),el("p",l.summary));
      const actions=el("div",undefined,"form-actions");actions.append(button("Read lesson",()=>navigate("study/"+l.id),"btn btn-primary"),button("Download",()=>downloadLessons([l],l.title)));
      card.append(actions);grid.append(card);
    }
    group.append(grid);host.append(group);
  }
}
async function getLesson(id){return (await api("study/lessons/"+encodeURIComponent(id))).lesson;}
async function downloadLessons(items,name){
  status("Preparing offline download…");
  const full=await Promise.all(items.map(l=>getLesson(l.id)));
  const html=await offlineStudy(full, getPreferences());
  downloadFile(name.replace(/[^a-z0-9_-]+/gi,"-")+".html",html,"text/html");status("Offline download ready.");
}
async function reader(id,version) {
  const lesson=await getLesson(id);if(version!==routeVersion)return;
  active=lesson;manualOverride=false;setPanels("reader");
  const host=$("study-reader");host.replaceChildren();
  const back=button("← Lesson library",()=>navigate("study"),"btn btn-ghost");
  const layout=el("div",undefined,"study-reading-layout"),toc=el("nav",undefined,"study-toc");toc.setAttribute("aria-label","Table of contents");
  const article=el("article",undefined,"study-article");
  article.append(back,el("p",lesson.subject+" · Semester "+lesson.semester_id.slice(1),"eyebrow"),el("h1",lesson.title),el("p",lesson.summary,"study-summary"));
  const body=renderMarkdown(lesson.markdown);article.append(body);
  toc.append(el("h2","Contents"));
  for(const h of body.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const a=el("a",h.textContent);a.href="#"+h.id;a.onclick=e=>{e.preventDefault();h.scrollIntoView({behavior:"smooth"});};toc.append(a);
  }
  const end=el("div",undefined,"study-end");end.setAttribute("aria-label","End of lesson");article.append(end);
  const complete=button(progress[id]?"Mark incomplete":"Mark complete",async()=>{
    manualOverride=true;const value=!progress[id];complete.textContent=value?"Mark incomplete":"Mark complete";
    await saveProgress(id,value);status(value?"Lesson completed.":"Lesson marked incomplete.");
  },"btn btn-primary");
  const actions=el("div",undefined,"form-actions");actions.append(complete,button("Download lesson",()=>downloadLessons([lesson],lesson.title)));article.append(actions);
  const siblings=lessons.filter(l=>l.semester_id===lesson.semester_id&&l.subject===lesson.subject);
  const index=siblings.findIndex(l=>l.id===id),nav=el("div",undefined,"form-actions");
  if(index>0)nav.append(button("← Previous",()=>navigate("study/"+siblings[index-1].id)));
  if(index>=0&&index<siblings.length-1)nav.append(button("Next lesson →",()=>navigate("study/"+siblings[index+1].id)));
  article.append(nav);layout.append(toc,article);host.append(layout);
  let seconds=0,atEnd=false,last=performance.now();
  timer=setInterval(()=>{
    const now=performance.now(),delta=Math.min((now-last)/1000,1.5);last=now;
    if(document.visibilityState!=="visible")return;
    seconds+=delta;
    const rect=end.getBoundingClientRect();if(rect.top<=window.innerHeight&&rect.bottom>=0)atEnd=true;
    if(!manualOverride&&!progress[id]&&isAutoComplete(seconds,atEnd)){
      manualOverride=true;complete.textContent="Mark incomplete";
      run(async()=>{await saveProgress(id,true);status("Lesson automatically completed.");});
    }
  },1000);
  window.scrollTo(0,0);
}
async function route() {
  const hash=location.hash.slice(1),isStudy=hash==="study"||hash.startsWith("study/");
  const version=++routeVersion;stopTimer();
  $("study-view").hidden=!isStudy;
  if(!isStudy){if(hubActive){$("view-home").hidden=false;$("view-quiz").hidden=true;}hubActive=false;return;}
  hubActive=true;
  $("view-home").hidden=true;$("view-quiz").hidden=true;status("Loading lessons…");
  const sessionKey=globalThis.studySessionUser?.id || "guest";
  if(loadedFor!==sessionKey || Date.now()-loadedAt>30000) {
    const [data,remote]=await Promise.all([
      api("study/lessons"),
      globalThis.studySessionUser ? api("study/progress") : Promise.resolve(null)
    ]);
    if(version!==routeVersion)return;
    lessons=data.lessons;await loadProgress(remote);loadedFor=sessionKey;loadedAt=Date.now();
  }
  if(version!==routeVersion)return;
  status("");
  if(hash==="study")renderLibrary();
  else if(hash==="study/admin")await adminList();
  else await reader(decodeURIComponent(hash.slice(6)),version);
}
function field(host,label,tag,value=""){
  const l=el("label",label),input=el(tag);input.value=value;l.append(input);host.append(l);return input;
}
async function adminList(){
  if(user?.role!=="admin")throw Error("Administrator access required.");
  setPanels("editor");const host=$("study-editor");host.replaceChildren();
  host.append(el("h1","Manage lessons"),button("Back to library",()=>navigate("study")),button("Create lesson",()=>editLesson()));
  const data=await api("admin/study");
  for(const l of data.lessons){
    const row=el("article",undefined,"study-card");row.append(el("h3",l.title),el("p",l.subject+" · "+l.status));
    row.append(button("Edit",()=>editLesson(l)),button(l.status==="published"?"Unpublish":"Publish",async()=>{
      await api("admin/study","POST",{...l,status:l.status==="published"?"draft":"published"});loadedFor=undefined;await adminList();
    }));host.append(row);
  }
}
function editLesson(existing={}){
  const host=$("study-editor");host.replaceChildren(el("h1",existing.id?"Edit lesson":"Create lesson"));
  const form=el("form",undefined,"study-edit-form");host.append(form);
  const title=field(form,"Title","input",existing.title),subject=field(form,"Subject","input",existing.subject);
  const summary=field(form,"Summary","textarea",existing.summary);
  const semester=el("select");for(const id of ["s1","s2"])semester.append(new Option("Semester "+id.slice(1),id));
  semester.value=existing.semester_id||"s1";const semLabel=el("label","Semester");semLabel.append(semester);form.append(semLabel);
  const md=field(form,"Markdown","textarea",existing.markdown);md.rows=16;
  const visual=el("div",undefined,"study-visual");visual.contentEditable="true";visual.setAttribute("role","textbox");visual.setAttribute("aria-label","Visual lesson editor");visual.hidden=true;
  const tools=el("div",undefined,"form-actions");tools.hidden=true;
  for(const [label,cmd,arg] of [["Heading","formatBlock","h2"],["Paragraph","formatBlock","p"],["Bold","bold"],["List","insertUnorderedList"]])
    tools.append(button(label,()=>{visual.focus();document.execCommand(cmd,false,arg||null);}));
  tools.append(button("Image",()=>{const url=prompt("Image URL (https://…)");if(url&&/^https:\/\//i.test(url)){visual.focus();document.execCommand("insertImage",false,url);}}));
  let mode="markdown";
  const switcher=el("div",undefined,"form-actions");
  function switchEditor(next){
    if(next===mode)return;
    if(next==="visual"){visual.replaceChildren(renderMarkdown(md.value));}
    else md.value=toMarkdown(visual);
    mode=next;md.parentElement.hidden=next==="visual";visual.hidden=next!=="visual";tools.hidden=next!=="visual";
  }
  switcher.append(button("Markdown",()=>switchEditor("markdown")),button("Visual editor",()=>switchEditor("visual")));
  form.insertBefore(switcher,md.parentElement);form.append(tools,visual);
  const file=field(form,"Import Markdown or JSON","input");file.type="file";file.accept=".md,.markdown,.json";
  file.onchange=()=>run(async()=>{
    const f=file.files[0];if(!f)return;const text=await f.text();
    if(/\.json$/i.test(f.name)){const data=JSON.parse(text);if(typeof data.markdown!=="string")throw Error("JSON must contain a markdown field.");
      title.value=data.title||title.value;subject.value=data.subject||subject.value;summary.value=data.summary||summary.value;md.value=data.markdown;
    } else md.value=text;
    if(mode==="visual"){visual.replaceChildren(renderMarkdown(md.value));}
    status("Imported into the editor. Save to apply.");
  });
  const preview=el("div");form.append(button("Preview",()=>{if(mode==="visual")md.value=toMarkdown(visual);preview.replaceChildren(renderMarkdown(md.value));}),preview);
  const actions=el("div",undefined,"form-actions");
  for(const [label,state] of [["Save draft","draft"],["Publish","published"]])actions.append(button(label,async()=>{
    const markdown=mode==="visual"?toMarkdown(visual):md.value;
    await api("admin/study","POST",{id:existing.id,title:title.value,subject:subject.value,summary:summary.value,
      semester_id:semester.value,markdown,status:state,position:existing.position||0});
    loadedFor=undefined;status("Lesson saved.");await adminList();
  },"btn btn-primary"));
  actions.append(button("Cancel",adminList));form.append(actions);
}
$("btn-study-hub").onclick=()=>navigate("study");
$("study-home").onclick=()=>{location.hash="";};
$("study-admin").onclick=()=>navigate("study/admin");
$("study-search").oninput=renderLibrary;
$("study-semester").onchange=renderLibrary;
$("study-subject").onchange=renderLibrary;
$("study-import-progress").onclick=()=>$("study-progress-file").click();
$("study-progress-file").onchange=()=>run(async()=>{
  const input=$("study-progress-file"),file=input.files[0];if(!file)return;
  try{
    const ids=parseProgress(await file.text()),valid=new Set(lessons.map(l=>l.id));
    const added=ids.filter(id=>valid.has(id)&&!progress[id]),unknown=ids.filter(id=>!valid.has(id)).length;
    if(!confirm("Mark "+added.length+" lessons complete? "+unknown+" unknown lessons will be skipped."))return;
    for(const id of added)await saveProgress(id,true);
    renderLibrary();status("Imported "+added.length+" completed lessons.");
  }finally{input.value="";}
});
window.addEventListener("hashchange",()=>run(route));
if(globalThis.studyAppReady)run(route);
else window.addEventListener("study-app-ready",()=>run(route),{once:true});
