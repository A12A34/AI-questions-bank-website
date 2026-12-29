const defaults = {theme:"light",accent:"#175bb5",size:"medium",view:"list",background:"neutral",font:"default",density:"comfortable",contrast:"standard",motion:"normal"};
const fields=Object.keys(defaults);
const key = "qb-appearance-v1";
const colors = ["#175bb5","#7047bd","#087a56","#b24426","#a63272"];
const media = matchMedia("(prefers-color-scheme: dark)");
let prefs = {...defaults}, changed = () => {}, scope = "";
function clean(p={}) {
  return {
    theme:["light","dark","system"].includes(p.theme)?p.theme:defaults.theme,
    accent:/^#[0-9a-f]{6}$/i.test(p.accent||"")?p.accent:defaults.accent,
    size:["small","medium","large","extra"].includes(p.size)?p.size:defaults.size,
    view:["grid","list"].includes(p.view)?p.view:defaults.view,
    background:["neutral","warm","cool"].includes(p.background)?p.background:defaults.background,
    font:["default","system","serif","monospace"].includes(p.font)?p.font:defaults.font,
    density:["compact","comfortable","spacious"].includes(p.density)?p.density:defaults.density,
    contrast:["standard","high"].includes(p.contrast)?p.contrast:defaults.contrast,
    motion:["normal","reduced"].includes(p.motion)?p.motion:defaults.motion
  };
}
function local() { try{
  const stored=localStorage.getItem(key+scope) || (scope ? localStorage.getItem(key) : null);
  return clean(stored?JSON.parse(stored):{theme:localStorage.getItem("qb-theme")});
}catch{return {...defaults};} }
function save() { try{localStorage.setItem(key+scope,JSON.stringify(prefs));}catch{} }
function luminance(hex) {
  const rgb=hex.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
function readable(hex, dark) {
  let rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
  const bg=dark?"#1c2330":"#ffffff", target=dark?255:0;
  for(let i=0;i<24;i++){
    const v="#"+rgb.map(x=>Math.round(x).toString(16).padStart(2,"0")).join("");
    const a=luminance(v),b=luminance(bg);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5)return v;
    rgb=rgb.map(x=>x*.9+target*.1);
  }
  return dark?"#ffffff":"#000000";
}
function apply() {
  const root=document.documentElement, dark=prefs.theme==="dark"||(prefs.theme==="system"&&media.matches);
  root.dataset.theme=dark?"dark":"light";
  root.dataset.textSize=prefs.size;
  root.dataset.quizView=prefs.view;
  for(const field of ["background","font","density","contrast","motion"])root.dataset[field]=prefs[field];
  const accent=readable(prefs.accent,dark);
  root.style.setProperty("--accent",accent);
  root.style.setProperty("--accent-strong",accent);
  root.style.setProperty("--accent-soft",accent+"20");
  root.style.setProperty("--accent-soft-strong",accent+"38");
  root.style.setProperty("--accent-border",accent+"88");
  root.style.setProperty("--focus-shadow","0 0 0 2px "+accent+"66");
  root.style.setProperty("--accent-ink",luminance(accent)>.179?"#101820":"#ffffff");
  document.querySelectorAll("[data-view-choice]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.viewChoice===prefs.view)));
  const form=document.getElementById("appearance-form");
  if(form){for(const field of fields) if(form.elements[field])form.elements[field].value=prefs[field];}
}
export function getPreferences(){return {...prefs};}
export function setPreferences(value,notify=true) {
  prefs=clean(value); save(); apply(); if(notify)changed({...prefs});
}
export function restorePreferences(value, userId = null) {
  scope=userId ? ":user:"+userId : "";
  if(value) setPreferences(value,false);
  else {prefs=local();save();apply();}
}
export function initPreferences(onChange) {
  changed=onChange; prefs=local();
  const settings=document.createElement("button");
  settings.type="button";settings.className="btn btn-ghost";settings.textContent="Settings";
  document.getElementById("theme-toggle").replaceWith(settings);
  const dialog=document.createElement("dialog");
  dialog.className="appearance-dialog";dialog.setAttribute("aria-labelledby","appearance-title");
  dialog.innerHTML=`<form id="appearance-form">
    <header><h2 id="appearance-title">Appearance settings</h2><button type="button" data-close class="btn btn-ghost">Close</button></header>
    <label>Theme<select name="theme"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
    <label>Accent color<input type="color" name="accent"></label>
    <div class="accent-presets" aria-label="Accent presets"></div>
    <label>Text size<select name="size"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option><option value="extra">Extra Large</option></select></label>
    <label>Background<select name="background"><option value="neutral">Neutral</option><option value="warm">Warm</option><option value="cool">Cool</option></select></label>
    <label>Font<select name="font"><option value="default">Default</option><option value="system">System</option><option value="serif">Serif</option><option value="monospace">Monospace</option></select></label>
    <label>Density<select name="density"><option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="spacious">Spacious</option></select></label>
    <label>Contrast<select name="contrast"><option value="standard">Standard</option><option value="high">High</option></select></label>
    <label>Motion<select name="motion"><option value="normal">Normal</option><option value="reduced">Reduced</option></select></label>
    <label>Default subject folder view<select name="view"><option value="grid">Grid</option><option value="list">List</option></select></label>
    <button type="button" data-reset class="btn btn-secondary">Reset settings</button>
  </form>`;
  document.body.append(dialog);
  const form=dialog.querySelector("form");
  for(const color of colors){
    const b=document.createElement("button");b.type="button";b.className="accent-swatch";
    b.style.background=color;b.setAttribute("aria-label","Use accent "+color);
    b.onclick=()=>setPreferences({...prefs,accent:color});form.querySelector(".accent-presets").append(b);
  }
  settings.onclick=()=>{apply();dialog.showModal();};
  dialog.querySelector("[data-close]").onclick=()=>dialog.close();
  dialog.querySelector("[data-reset]").onclick=()=>setPreferences(defaults);
  form.addEventListener("submit",e=>e.preventDefault());
  form.addEventListener("change",()=>setPreferences(Object.fromEntries(new FormData(form))));
  document.querySelectorAll("[data-view-choice]").forEach(b=>b.addEventListener("click",()=>setPreferences({...prefs,view:b.dataset.viewChoice})));
  media.addEventListener("change",apply);apply();
}
