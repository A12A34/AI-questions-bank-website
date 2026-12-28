import { kinds, examples, compactQuiz, parseQuiz } from "./quiz-authoring.mjs";
export function mountAuthoring(form) {
  const byId = id => document.getElementById(id);
  const json = byId("quiz-form-questions"), panel = byId("manual-questions");
  const jsonPanel = byId("json-panel"), manualPanel = byId("manual-panel");
  const fields = {
    title:byId("quiz-form-title"),subject:byId("quiz-form-subject"),description:byId("quiz-form-description"),
    text:byId("quiz-form-pinned-text"),images:byId("quiz-form-pinned-images"),videos:byId("quiz-form-pinned-videos")
  };
  let mode = "manual", cards = [], extra = {};
  const el = (tag, text) => { const n=document.createElement(tag); if(text) n.textContent=text; return n; };
  const lines = s => s.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  function add(q={type:"mcq",prompt:""}) {
    const card=el("fieldset"); card.className="author-card";
    const legend=el("legend"); card.append(legend);
    const body=el("div"); body.className="author-fields";
    const controls=el("div"); controls.className="form-actions";
    const remove=el("button","Remove"); remove.type="button"; remove.className="btn btn-ghost";
    remove.onclick=()=>{ cards=cards.filter(c=>c.node!==card);card.remove();renumber(); };
    let original={...q}, values={}, typeSelect, renderedType;
    function field(label,value,multiline=false) {
      const l=el("label",label), input=el(multiline?"textarea":"input");
      input.value=value??""; l.append(input);body.append(l);return input;
    }
    function render(type) {
      renderedType=type;
      body.replaceChildren(); values={};
      values.prompt=field(type==="reading"?"Reading text":"Question prompt",type==="reading"?original.text||original.prompt:original.prompt,true);
      values.topic=field("Topic (optional)",original.topic);
      if(type==="mcq"||type==="multi") {
        values.choices=field("Choices — one per line",(original.choices||["",""]).join("\n"),true);
        const a=Array.isArray(original.answer)?original.answer:[original.answer??0];
        values.answer=field(type==="multi"?"Correct choice numbers (e.g. 1,3)":"Correct choice number",a.map(x=>x+1).join(","));
      } else if(type==="tf") {
        const l=el("label","Correct answer"), select=el("select");
        for(const v of ["true","false"]) { const o=el("option",v);o.value=v;select.append(o); }
        select.value=String(original.answer??true);l.append(select);body.append(l);values.answer=select;
      } else if(type==="match") {
        values.pairs=field("Pairs — left | right, one per line",(original.pairs||[]).map(p=>p.left+" | "+p.right).join("\n"),true);
      } else if(type==="numeric") {
        values.answer=field("Numeric answer",original.answer);
        values.accepted=field("Other accepted answers (comma separated)",(original.acceptedAnswers||[]).join(", "));
      } else if(type!=="reading") values.model=field("Model answer / code",original.modelAnswer,true);
      values.explanation=field("Explanation (optional)",original.explanation,true);
      values.image=field("Question image URL (optional)",original.image);
    }
    function read() {
      const t=renderedType, q={...original,type:t};
      for(const k of ["prompt","text","choices","answer","acceptedAnswers","pairs","modelAnswer","image"]) delete q[k];
      if(t==="reading") q.text=values.prompt.value; else q.prompt=values.prompt.value;
      if(values.topic.value) q.topic=values.topic.value; else delete q.topic;
      if(values.choices) {
        q.choices=lines(values.choices.value);
        const a=values.answer.value.split(",").map(s=>Number(s.trim())-1);
        q.answer=t==="multi"?a:a[0];
      }
      if(t==="tf") q.answer=values.answer.value==="true";
      if(t==="match") q.pairs=lines(values.pairs.value).map(s=>{const [left,...right]=s.split("|");return {left:left.trim(),right:right.join("|").trim()};});
      if(t==="numeric") {
        q.answer=Number(values.answer.value);
        if(!values.answer.value.trim()) q.answer="";
        const a=values.accepted.value.split(",").map(s=>s.trim()).filter(Boolean);
        if(a.length) q.acceptedAnswers=[q.answer,...a];
      }
      if(values.model) q.modelAnswer=values.model.value;
      if(values.explanation.value) q.explanation=values.explanation.value;
      if(values.image.value) q.image=values.image.value;
      return q;
    }
    typeSelect=el("select");typeSelect.setAttribute("aria-label","Question type");
    for(const [key,label] of Object.entries(kinds)) {const o=el("option",label);o.value=key;typeSelect.append(o);}
    typeSelect.value=q.type==="code-writing"?"code":q.type;
    typeSelect.onchange=()=>{original=read();original.type=typeSelect.value;render(typeSelect.value);};
    const up=el("button","Move up");up.type="button";up.className="btn btn-ghost";
    up.onclick=()=>{const i=cards.findIndex(c=>c.node===card);if(i>0){[cards[i-1],cards[i]]=[cards[i],cards[i-1]];panel.insertBefore(card,cards[i].node);renumber();}};
    controls.append(up,remove);card.append(typeSelect,body,controls);
    cards.push({node:card,read,legend});panel.append(card);render(typeSelect.value);renumber();
  }
  function renumber(){cards.forEach((c,i)=>c.legend.textContent="Question "+(i+1));}
  function readManual() {
    const refs={text:fields.text.value,images:lines(fields.images.value),videos:lines(fields.videos.value)};
    const quiz={...extra,title:fields.title.value,subject:fields.subject.value,description:fields.description.value,
      questions:cards.map(c=>c.read())};
    if(refs.text||refs.images.length||refs.videos.length) quiz.pinnedReferences=refs;
    else delete quiz.pinnedReferences;
    return quiz;
  }
  function load(quiz) {
    const {questions,title,subject,description,pinnedReferences,...rest}=quiz;
    extra=rest;
    for(const [k,v] of Object.entries({title,subject,description,text:pinnedReferences?.text,images:pinnedReferences?.images,videos:pinnedReferences?.videos}))
      fields[k].value=Array.isArray(v)?v.map(x=>typeof x==="string"?x:x.url||"").join("\n"):v||"";
    panel.replaceChildren();cards=[];(questions||[]).forEach(add);
    if(!cards.length)add();
  }
  function switchMode(next) {
    if(next===mode)return;
    if(next==="json") json.value=compactQuiz(readManual());
    else if(json.value.trim()) load(parseQuiz(json.value));
    mode=next;manualPanel.hidden=mode!=="manual";jsonPanel.hidden=mode!=="json";
    // Metadata and reference fields are edited in the JSON object while in JSON mode.
    byId("creator-metadata").hidden=mode==="json";
    fields.title.required=mode!=="json"; fields.subject.required=mode!=="json";
    byId("mode-manual").setAttribute("aria-pressed",String(mode==="manual"));
    byId("mode-json").setAttribute("aria-pressed",String(mode==="json"));
  }
  function attempt(fn) {try{fn();}catch(e){byId("quiz-form-status").textContent=e.message;}}
  byId("mode-manual").onclick=()=>attempt(()=>switchMode("manual"));
  byId("mode-json").onclick=()=>attempt(()=>switchMode("json"));
  byId("add-question").onclick=()=>add();
  byId("load-template").onclick=()=>attempt(()=>{
    if(json.value.trim() && !confirm("Replace the current JSON with the example?"))return;
    json.value=compactQuiz({title:"Example quiz",subject:"General",description:"Example of every question type",
      pinnedReferences:{text:"Reference notes shown beside the quiz.",images:["https://example.com/image.png"],videos:["https://example.com/video.mp4"]},questions:examples});
  });
  byId("format-json").onclick=()=>attempt(()=>{json.value=compactQuiz(parseQuiz(json.value));});
  byId("copy-json").onclick=()=>attempt(()=>{navigator.clipboard.writeText(json.value).catch(()=>{json.select();});});
  add();
  form.addEventListener("reset",()=>{setTimeout(()=>{panel.replaceChildren();cards=[];extra={};add();mode="manual";fields.title.required=true;fields.subject.required=true;manualPanel.hidden=false;jsonPanel.hidden=true;byId("creator-metadata").hidden=false;byId("mode-manual").setAttribute("aria-pressed","true");byId("mode-json").setAttribute("aria-pressed","false");},0);});
  return { getContent:()=>{
    const quiz=parseQuiz(mode==="manual"?JSON.stringify(readManual()):json.value);
    quiz.title ||= fields.title.value.trim(); quiz.subject ||= fields.subject.value.trim();
    quiz.questions=quiz.questions.map(q=>["essay","fill"].includes(q.type)?{...q,type:"writing"}:q);
    return quiz;
  }, getMode:()=>mode };
}
