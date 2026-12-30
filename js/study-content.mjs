import {
  PRESET_IDS,
  THEME_PRESETS,
  getOfflineThemeRuntimeData,
  getOfflineThemeScriptSource,
  getSharedThemeCss,
  resolveThemeTokens,
  tokensToCssDeclarations,
} from "./theme-tokens.mjs";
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
function escapeAttr(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function safeJson(data) {
  return JSON.stringify(data).replace(/<\/script/gi, "<\\/script").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
export function buildOfflineStudyHtml(lessonsHtml, navHtml, initialPreferences = null) {
  const resolved = resolveThemeTokens(initialPreferences || undefined, false);
  const { mode, prefs, tokens, metaThemeColor } = resolved;
  const isDark = mode === "dark";
  const themeConfigJson = safeJson(getOfflineThemeRuntimeData(prefs));
  const themeScript = getOfflineThemeScriptSource("study-offline-appearance-v1");
  const presetOptions = PRESET_IDS.map((id) => `<option value="${id}">${THEME_PRESETS[id].label}</option>`).join("");
  const style = `
    :root { --radius: 14px; --font: "IBM Plex Sans", "Segoe UI", system-ui, sans-serif; }
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font: 16px/1.65 var(--font); color: var(--text); background: var(--bg); }
    .study-offline-wrap { max-width: 900px; margin: auto; padding: 1.25rem 1.25rem 3.5rem; }
    .study-offline-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border); margin-bottom: 1rem; }
    .study-offline-bar h1 { margin: 0; font-size: 1.4rem; color: var(--text); }
    .study-offline-actions { display: flex; gap: .5rem; flex-wrap: wrap; align-items: center; }
    .btn { appearance: none; border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 9px; padding: .48rem .9rem; font: inherit; font-weight: 600; cursor: pointer; }
    .btn-primary { background: var(--accent-strong); color: var(--accent-ink, #fff); border-color: transparent; }
    .btn:hover { border-color: var(--accent); }
    section, nav { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.4rem; margin: 1rem 0; box-shadow: var(--shadow); }
    nav a { color: var(--accent); margin-right: 1rem; display: inline-block; margin-block: .2rem; }
    img { max-width: 100%; height: auto; border-radius: 8px; }
    pre { overflow: auto; padding: .9rem; border-radius: 10px; background: var(--accent-soft); border: 1px solid var(--border); }
    blockquote { border-left: 3px solid var(--accent); margin: 1rem 0; padding: .3rem 1rem; color: var(--muted); }
    h1, h2, h3 { color: var(--accent); }
    .study-progress-label { display: inline-flex; align-items: center; gap: .45rem; font-weight: 600; margin-top: .8rem; cursor: pointer; }
    .study-progress-label input { accent-color: var(--accent); width: 1rem; height: 1rem; }
    .offline-appearance-dialog { width: min(460px, calc(100% - 1.5rem)); max-height: 88vh; padding: 0; overflow: hidden; border: 1px solid var(--border); border-radius: 16px; background: var(--bg-elev); color: var(--text); box-shadow: var(--shadow); }
    .offline-appearance-dialog::backdrop { background: rgba(8,10,18,.58); }
    .offline-appearance-header, .offline-appearance-footer { display: flex; align-items: center; justify-content: space-between; gap: .75rem; padding: .85rem 1.1rem; border-bottom: 1px solid var(--border); }
    .offline-appearance-footer { border-bottom: 0; border-top: 1px solid var(--border); }
    .offline-appearance-header h2 { margin: 0; font-size: 1.05rem; color: var(--text); }
    .offline-appearance-body { overflow-y: auto; max-height: 60vh; padding: 1rem 1.1rem; display: grid; gap: .75rem; }
    .offline-appearance-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .65rem; }
    .offline-appearance-dialog label { display: grid; gap: .28rem; font-size: .84rem; font-weight: 600; }
    .offline-appearance-dialog select { padding: .45rem .55rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text); font: inherit; }
    .offline-appearance-dialog input[type="color"] { width: 46px; height: 36px; padding: 2px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); cursor: pointer; }
    .offline-custom-toggle { display: flex !important; align-items: center; gap: .5rem; }
    .offline-custom-colors { display: flex; flex-wrap: wrap; gap: .8rem; }
    ${getSharedThemeCss()}
    @media (max-width: 560px) { .offline-appearance-grid { grid-template-columns: 1fr; } }
  `;
  return `<!doctype html><html lang="en" data-theme="${mode}" data-preset="${prefs.preset}" data-text-size="${prefs.size}" data-background="${prefs.background}" data-font="${prefs.font}" data-density="${prefs.density}" data-contrast="${prefs.contrast}" data-motion="${prefs.motion}" style="color-scheme: ${mode}; ${escapeAttr(tokensToCssDeclarations(tokens))}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="${escapeAttr(metaThemeColor)}"><title>Study Hub Offline</title><script id="offline-theme-config" type="application/json">${themeConfigJson}</script><style>${style}</style><script>${themeScript}</script></head><body><div class="study-offline-wrap"><header class="study-offline-bar"><h1>Study Hub</h1><div class="study-offline-actions"><button type="button" id="offline-theme-toggle" class="btn" aria-pressed="${String(isDark)}">${isDark ? "Light mode" : "Dark mode"}</button><button type="button" id="offline-settings-toggle" class="btn" aria-haspopup="dialog">Settings</button></div></header><dialog id="offline-appearance-dialog" class="offline-appearance-dialog" aria-labelledby="offline-appearance-title"><form id="offline-appearance-form"><header class="offline-appearance-header"><h2 id="offline-appearance-title">Appearance settings</h2><button type="button" data-close class="btn">Close</button></header><div class="offline-appearance-body"><div class="offline-appearance-grid"><label>Mode<select name="theme"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label><label>Preset<select name="preset">${presetOptions}</select></label><label>Background tint<select name="background"><option value="neutral">Neutral</option><option value="warm">Warm</option><option value="cool">Cool</option></select></label><label>Text size<select name="size"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option><option value="extra">Extra Large</option></select></label><label>Font<select name="font"><option value="default">Default</option><option value="system">System</option><option value="serif">Serif</option><option value="monospace">Monospace</option></select></label><label>Density<select name="density"><option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="spacious">Spacious</option></select></label><label>Contrast<select name="contrast"><option value="standard">Standard</option><option value="high">High</option></select></label><label>Motion<select name="motion"><option value="normal">Normal</option><option value="reduced">Reduced</option></select></label></div><label>Accent color<input type="color" name="accent"></label><label class="offline-custom-toggle"><input type="checkbox" name="customEnabled"> Override surface &amp; text colors</label><div class="offline-custom-colors"><label>Background<input type="color" name="customBg"></label><label>Surface<input type="color" name="customSurface"></label><label>Text<input type="color" name="customText"></label></div></div><footer class="offline-appearance-footer"><button type="button" data-reset class="btn">Reset to exported theme</button></footer></form></dialog>${navHtml}${lessonsHtml}<button id="export" class="btn btn-primary" type="button">Export progress JSON</button></div><script>document.querySelectorAll("input[data-id]").forEach(function(c){try{c.checked=localStorage.getItem("study-offline-"+c.dataset.id)==="1";}catch(e){}c.addEventListener("change",function(){try{localStorage.setItem("study-offline-"+c.dataset.id,c.checked?"1":"0");}catch(e){}});});document.getElementById("export").onclick=function(){var completed=[].slice.call(document.querySelectorAll("input[data-id]:checked")).map(function(x){return x.dataset.id;});var b=new Blob([JSON.stringify({format:"study-hub-progress",version:1,completed:completed},null,2)],{type:"application/json"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="study-progress.json";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);};<\/script></body></html>`;
}
export async function offlineStudy(lessons, initialPreferences = null) {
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
    const label=el("label"),check=el("input");label.className="study-progress-label";check.type="checkbox";check.dataset.id=l.id;
    label.append(check,document.createTextNode(" Completed"));section.append(label);sections.push(section);
  }
  const nav=el("nav");for(const l of lessons){const a=el("a",l.title);a.href="#lesson-"+l.id;nav.append(a);}
  return buildOfflineStudyHtml(sections.map(s=>s.outerHTML).join(""), nav.outerHTML, initialPreferences);
}
