const test=require("node:test");
const assert=require("node:assert/strict");
const {createStudyRoutes}=require("../server/study.cjs");
function fixture() {
  const lessons=[{id:"a",title:"Published",status:"published",markdown:"# A"},{id:"b",title:"Draft",status:"draft",markdown:"# B"}];
  const progress=[];
  const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
  const db=async(table,filters={},options={})=>{
    if(table==="site_settings")return [{public_access:true}];
    if(table==="study_lessons")return lessons.filter(l=>(!filters.id||filters.id==="eq."+l.id)&&(!filters.status||filters.status==="eq."+l.status));
    if(table==="study_progress"){
      if(options.method==="POST"){progress.push(JSON.parse(options.body));return [];}
      return progress.filter(p=>filters.user_id==="eq."+p.user_id);
    }
  };
  const requireUser=u=>{if(!u)fail(401,"Sign in");};
  const requireAdmin=u=>{requireUser(u);if(u.role!=="admin")fail(403,"Admin");};
  const validateKey=id=>{if(!/^[a-z0-9_-]+$/.test(id||""))fail(400,"Invalid");return id;};
  return createStudyRoutes({db,fail,requireUser,requireAdmin,validateKey});
}
test("study browsing hides drafts and requires public access",async()=>{
  const route=fixture(),list=await route("study/lessons","GET",{},null);
  assert.deepEqual(list.lessons.map(l=>l.id),["a"]);
  assert.equal(list.lessons[0].markdown,undefined);
  await assert.rejects(route("study/lessons/b","GET",{},null),{status:404});
  await assert.rejects(route("admin/study","GET",{}, {role:"user"}),{status:403});
});
test("study progress is scoped to authenticated users and published lessons",async()=>{
  const route=fixture(),user={id:"user1",role:"user"};
  await assert.rejects(route("study/progress","PUT",{lesson_id:"a",completed:true},null),{status:401});
  await assert.rejects(route("study/progress","PUT",{lesson_id:"b",completed:true},user),{status:404});
  await route("study/progress","PUT",{lesson_id:"a",completed:true},user);
  assert.equal((await route("study/progress","GET",{},user)).progress[0].completed,true);
  assert.equal((await route("study/progress","GET",{}, {id:"user2"})).progress.length,0);
});
test("offline progress validation and completion threshold",async()=>{
  const {parseProgress,progressFile,isAutoComplete}=await import("../js/study-content.mjs");
  assert.deepEqual(parseProgress(progressFile(["a","a","b"])),["a","b"]);
  assert.throws(()=>parseProgress('{"format":"wrong"}'));
  assert.equal(isAutoComplete(59,true),false);
  assert.equal(isAutoComplete(60,false),false);
  assert.equal(isAutoComplete(60,true),true);
});

test("offline Study Hub HTML bakes user appearance preferences and valid scripts",async()=>{
  const vm=require("node:vm");
  const {buildOfflineStudyHtml}=await import("../js/study-content.mjs");
  const html=buildOfflineStudyHtml(
    "<section><h1>Lesson</h1></section>",
    "<nav><a href='#lesson'>Lesson</a></nav>",
    {theme:"dark",preset:"amber",background:"warm",size:"extra",font:"monospace",density:"compact",contrast:"high",motion:"reduced"}
  );
  assert.match(html,/data-theme="dark"/);
  assert.match(html,/data-preset="amber"/);
  assert.match(html,/data-text-size="extra"/);
  assert.match(html,/data-font="monospace"/);
  assert.match(html,/data-density="compact"/);
  assert.match(html,/id="offline-theme-toggle"/);
  assert.match(html,/id="offline-settings-toggle"/);
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
    assert.doesNotThrow(()=>new vm.Script(match[1]));
  }
});
