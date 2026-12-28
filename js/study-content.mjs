const el = (tag, text) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; return n; };
const safeUrl = value => { try { const u=new URL(value,location.href); return ["https:","http:"].includes(u.protocol)?u.href:""; } catch {return "";} };
function math(value) {
  const n=el("span");n.dataset.math=value;
  if(globalThis.katex) {try {n.innerHTML=katex.renderToString(value,{throwOnError:false,output:"mathml",trust:false});} catch {n.textContent=value;}}
  else n.textContent=value;
  return n;
}
function inline(parent, text) {
  const re=/(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`|\$[^$\n]+\$)/g;
  let pos=0;
  for(const m of text.matchAll(re)) {
    parent.append(document.createTextNode(text.slice(pos,m.index)));
    const s=m[0];let n;
    if(s.startsWith("![")) {
      const a=s.match(/^!\[([^\]]*)\]\(([^)]+)\)$/), url=safeUrl(a[2]);
      if(url){n=el("img");n.src=url;n.alt=a[1];n.loading="lazy";}else n=el("span",a[1]);
    } else if(s.startsWith("[")) {
      const a=s.match(/^\[([^\]]+)\]\(([^)]+)\)$/),url=safeUrl(a[2]);
      n=el(url?"a":"span",a[1]);if(url){n.href=url;n.rel="noopener noreferrer";}
    } else if(s.startsWith("**")) n=el("strong",s.slice(2,-2));
    else if(s.startsWith("`")) n=el("code",s.slice(1,-1));
    else n=math(s.slice(1,-1));
    parent.append(n);pos=m.index+s.length;
  }
  parent.append(document.createTextNode(text.slice(pos)));
}
export function renderMarkdown(markdown) {
  const root=el("div");root.className="study-prose";
  const lines=String(markdown||"").replace(/\r/g,"").split("\n");
  let i=0,heading=0;
  while(i<lines.length) {
    const line=lines[i++].trim();if(!line)continue;
    if(line.startsWith("```")) {
      const parts=[];while(i<lines.length&&!lines[i].trim().startsWith("```"))parts.push(lines[i++]);
      if(i<lines.length)i++;const pre=el("pre");pre.append(el("code",parts.join("\n")));root.append(pre);continue;
    }
    if(line.startsWith("$$")) {
      let value=line.slice(2);
      if(value.endsWith("$$")) value=value.slice(0,-2);
      else {const parts=[value];while(i<lines.length&&!lines[i].trim().includes("$$"))parts.push(lines[i++]);if(i<lines.length)parts.push(lines[i++].replace("$$",""));value=parts.join("\n");}
      const block=el("div");block.className="study-math";block.append(math(value.trim()));root.append(block);continue;
    }
    const h=line.match(/^(#{1,6})\s+(.+)$/);
    if(h){const n=el("h"+h[1].length);n.id="study-heading-"+(++heading);inline(n,h[2]);root.append(n);continue;}
    if(/^[-*] /.test(line)||/^\d+\. /.test(line)) {
      const ordered=/^\d+\. /.test(line),list=el(ordered?"ol":"ul");
      const add=s=>{const li=el("li");inline(li,s.replace(/^(?:[-*]|\d+\.)\s+/,""));list.append(li);};
      add(line);while(i<lines.length&&(ordered?/^\d+\. /:/^[-*] /).test(lines[i].trim()))add(lines[i++].trim());
      root.append(list);continue;
    }
    const p=el(line.startsWith("> ")?"blockquote":"p");inline(p,line.replace(/^> /,""));root.append(p);
  }
  return root;
}
export function toMarkdown(root) {
  function walk(n) {
    if(n.nodeType===3)return n.textContent;
    if(n.nodeType!==1)return "";
    if(n.dataset.math!==undefined)return n.parentElement?.classList.contains("study-math")?"$$\n"+n.dataset.math+"\n$$\n\n":"$"+n.dataset.math+"$";
    const t=n.tagName, inner=[...n.childNodes].map(walk).join("");
    if(/^H[1-6]$/.test(t))return "#".repeat(Number(t[1]))+" "+inner+"\n\n";
    if(t==="STRONG"||t==="B")return "**"+inner+"**";
    if(t==="CODE")return "`"+inner+"`";
    if(t==="PRE")return "```\n"+n.textContent+"\n```\n\n";
    if(t==="IMG")return "!["+(n.alt||"")+"]("+n.src+")";
    if(t==="A")return "["+inner+"]("+n.href+")";
    if(t==="LI")return "- "+inner+"\n";
    if(t==="BR")return "\n";
    if(["P","DIV","UL","OL","BLOCKQUOTE"].includes(t))return inner+"\n\n";
    return inner;
  }
  return [...root.childNodes].map(walk).join("").replace(/\n{3,}/g,"\n\n").trim();
}
export function downloadFile(name, data, type) {
  const url=URL.createObjectURL(new Blob([data],{type})),a=el("a");a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function progressFile(ids) {
  return JSON.stringify({format:"study-hub-progress",version:1,completed:[...new Set(ids)]},null,2);
}
export function parseProgress(text) {
  const data=JSON.parse(text);
  if(data?.format!=="study-hub-progress"||data.version!==1||!Array.isArray(data.completed)||
    data.completed.some(id=>typeof id!=="string"||!/^[a-zA-Z0-9_-]{1,120}$/.test(id)))throw Error("Invalid Study Hub progress file.");
  return [...new Set(data.completed)];
}
export function isAutoComplete(seconds, atEnd) {return seconds>=60 && atEnd;}
export async function offlineStudy(lessons) {
  const sections=[];
  for(const l of lessons) {
    const content=renderMarkdown(l.markdown);
    for(const img of content.querySelectorAll("img")) {
      const response=await fetch(img.src,{credentials:"omit",referrerPolicy:"no-referrer"});
      if(!response.ok)throw Error("Could not embed image: "+img.alt);
      const blob=await response.blob();
      if(!blob.type.startsWith("image/")||blob.size>5000000)throw Error("Images must be under 5 MB.");
      img.src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob);});
      img.removeAttribute("loading");
    }
    const section=el("section");section.id="lesson-"+l.id;section.append(el("h1",l.title),content);
    const label=el("label"),check=el("input");check.type="checkbox";check.dataset.id=l.id;
    try {check.checked=localStorage.getItem("study-offline-"+l.id)==="1";}catch{}check.addEventListener("change",()=>{try{localStorage.setItem("study-offline-"+l.id,check.checked?"1":"0");}catch{}});label.append(check,document.createTextNode(" Completed"));section.append(label);sections.push(section);
  }
  const nav=el("nav");for(const l of lessons){const a=el("a",l.title);a.href="#lesson-"+l.id;nav.append(a);}
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Study Hub Offline</title><style>body{font:17px/1.65 system-ui;color:#302442;background:#f7f4fc;max-width:850px;margin:auto;padding:24px}section,nav{background:white;border-radius:14px;padding:24px;margin:16px 0}img{max-width:100%}a{color:#6041aa;margin-right:12px}pre{overflow:auto}h1,h2,h3{color:#6041aa}</style><h1>Study Hub</h1>'+nav.outerHTML+sections.map(s=>s.outerHTML).join("")+
  '<button id="export">Export progress JSON</button><script>document.getElementById("export").onclick=()=>{const completed=[...document.querySelectorAll("input[data-id]:checked")].map(x=>x.dataset.id);const b=new Blob([JSON.stringify({format:"study-hub-progress",version:1,completed},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="study-progress.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}<\/script></html>';
}
