const { randomUUID } = require("node:crypto");

function createStudyRoutes({ db, fail, requireUser, requireAdmin, validateKey }) {
  const one = async filters => (await db("study_lessons", filters))[0];
  const clean = (v, n) => typeof v === "string" ? v.trim().slice(0,n) : "";
  return async function studyRoute(path, method, body, user) {
    if (path === "study/lessons" && method === "GET") {
      const [rows,settings] = await Promise.all([
        db("study_lessons",{status:"eq.published",order:"position.asc,title.asc",
          select:"id,semester_id,subject,title,summary,position,status,updated_at"}),
        user ? Promise.resolve(null) : db("site_settings",{id:"eq.1"})
      ]);
      if (!user && !settings?.[0]?.public_access) fail(401,"Sign in to view this site.");
      return { lessons:rows.map(({markdown,...meta})=>meta) };
    }
    if (path.startsWith("study/lessons/") && !user) {
      const settings=(await db("site_settings",{id:"eq.1"}))[0];
      if (!settings?.public_access) fail(401,"Sign in to view this site.");
    }
    if (/^study\/lessons\/[a-zA-Z0-9_-]+$/.test(path) && method === "GET") {
      const lesson = await one({ id:"eq."+validateKey(path.split("/")[2]), status:"eq.published" });
      if (!lesson) fail(404,"Lesson not found.");
      return { lesson };
    }
    if (path === "study/progress" && method === "GET") {
      requireUser(user);
      return { progress:await db("study_progress",{user_id:"eq."+user.id}) };
    }
    if (path === "study/progress" && method === "PUT") {
      requireUser(user);
      const id=validateKey(body.lesson_id);
      if (typeof body.completed !== "boolean") fail(400,"Invalid completion.");
      if (!await one({id:"eq."+id,status:"eq.published"})) fail(404,"Lesson not found.");
      await db("study_progress",{on_conflict:"user_id,lesson_id"},{
        method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
        body:JSON.stringify({user_id:user.id,lesson_id:id,completed:body.completed,updated_at:new Date().toISOString()})
      });
      return {ok:true};
    }
    if (path === "admin/study" && method === "GET") {
      requireAdmin(user);
      return { lessons:await db("study_lessons",{order:"semester_id.asc,subject.asc,position.asc"}) };
    }
    if (path === "admin/study" && method === "POST") {
      requireAdmin(user);
      const id=body.id ? validateKey(body.id) : randomUUID();
      const title=clean(body.title,160), subject=clean(body.subject,80);
      const markdown=clean(body.markdown,200000);
      if (!title || !subject || !markdown || !["s1","s2"].includes(body.semester_id) ||
          !["draft","published"].includes(body.status)) fail(400,"Invalid lesson.");
      const lesson={id,title,subject,markdown,summary:clean(body.summary,500),semester_id:body.semester_id,
        status:body.status,position:Number.isSafeInteger(body.position)?body.position:0,updated_at:new Date().toISOString()};
      await db("study_lessons",{on_conflict:"id"},{method:"POST",
        headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(lesson)});
      return {lesson};
    }
    return undefined;
  };
}
module.exports={createStudyRoutes};
