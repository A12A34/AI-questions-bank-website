const { randomUUID } = require("node:crypto");

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };
const text = (value, max = 120) => typeof value === "string" ? value.trim().slice(0, max) : "";
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const keyPattern = /^[a-zA-Z0-9_-]{1,120}$/;
function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) fail(503, "The online database is not configured.");
  return { url, anon, service };
}
async function upstream(path, options = {}, privileged = false, token) {
  const c = config();
  const key = privileged ? c.service : c.anon;
  const response = await fetch(c.url + path, {
    ...options,
    headers: { apikey: key, Authorization: `Bearer ${token || key}`,
      "Content-Type": "application/json", ...options.headers },
    signal: AbortSignal.timeout(12000),
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  if (!response.ok) {
    if (!privileged) fail(response.status === 429 ? 429 : 401, "Authentication failed. Check your credentials or confirm your email.");
    if (response.status === 409) fail(409, "A conflicting record already exists.");
    console.error("Database request failed", response.status, data?.code);
    fail(502, "Database request failed.");
  }
  return data;
}
function query(filters = {}) {
  return new URLSearchParams(filters).toString();
}
const eq = value => `eq.${value}`;
const db = (table, filters = {}, options = {}) => upstream(
  `/rest/v1/${table}?${query(filters)}`,
  { ...options, headers: { Prefer: "return=representation", ...options.headers } }, true);
const write = (table, method, body, filters = {}, headers = {}) =>
  db(table, filters, { method, body: JSON.stringify(body), headers });
const first = async (table, filters) => (await db(table, { ...filters, limit: "1" }))[0] || null;
const upsert = (table, row, conflict = "id") =>
  write(table, "POST", row, { on_conflict: conflict }, { Prefer: "resolution=merge-duplicates,return=representation" });
async function audit(user, action, detail = {}) {
  await write("audit_events", "POST", { actor_id: user?.id || null, action, detail });
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").map(s => s.trim().split("="))
    .filter(p => p.length === 2).map(([k,v]) => [k, decodeURIComponent(v)]));
}
function cookie(name, value, age, req) {
  const secure = process.env.NODE_ENV === "production" || !!req.headers["x-forwarded-proto"]?.includes("https");
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? "; Secure" : ""}`;
}
function sessionCookies(res, req, session) {
  res.setHeader("Set-Cookie", [
    cookie("qb_access", session.access_token, session.expires_in || 3600, req),
    cookie("qb_refresh", session.refresh_token, 60 * 60 * 24 * 30, req),
  ]);
}
function clearCookies(res, req) {
  res.setHeader("Set-Cookie", [cookie("qb_access", "", 0, req), cookie("qb_refresh", "", 0, req)]);
}
async function identity(req, res) {
  const c = cookies(req);
  let user;
  if (c.qb_access) {
    try { user = await upstream("/auth/v1/user", {}, false, c.qb_access); }
    catch (e) { if (e.status !== 401) throw e; }
  }
  if (!user && c.qb_refresh) {
    try {
      const s = await upstream("/auth/v1/token?grant_type=refresh_token",
        { method: "POST", body: JSON.stringify({ refresh_token: c.qb_refresh }) });
      sessionCookies(res, req, s);
      user = s.user;
    } catch (e) {
      if (e.status !== 401) throw e;
      clearCookies(res, req);
    }
  }
  if (!user?.id) return null;
  const profile = await first("profiles", { id: eq(user.id) });
  if (!profile || profile.suspended) { clearCookies(res, req); fail(403, "Account access is suspended."); }
  return profile;
}
function requireUser(user) { if (!user) fail(401, "Please sign in."); }
function requireAdmin(user) { requireUser(user); if (user.role !== "admin") fail(403, "Administrator access required."); }
function validateKey(id) { if (!keyPattern.test(id || "")) fail(400, "Invalid identifier."); return id; }
function validateContent(c) {
  if (!isObject(c) || !text(c.title) || !Array.isArray(c.questions) || !c.questions.length || c.questions.length > 5000)
    fail(400, "A title and valid questions are required.");
  const types = new Set(["mcq","tf","multi","match","numeric","writing","reading","code","code-writing","fill","essay"]);
  const ids = new Set();
  for (const q of c.questions) {
    if (!isObject(q) || !types.has(q.type) || (q.type !== "reading" && !text(q.prompt, 50000)) ||
      typeof q.id !== "string" || ids.has(q.id)) fail(400, "Invalid or duplicate question.");
    ids.add(q.id);
    if (q.type === "mcq" && (!Array.isArray(q.choices) || q.choices.length < 2 ||
      !(Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [q.answer]).every(a =>
        Number.isInteger(a) && a >= 0 && a < q.choices.length) ||
      !(Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [q.answer]).length)) fail(400, "Invalid MCQ answer.");
    if (q.type === "tf" && typeof q.answer !== "boolean") fail(400, "Invalid true/false answer.");
  }
  if (JSON.stringify(c).length > 4000000) fail(413, "Quiz is too large.");
  return c;
}
async function placement(folderId, semesterId) {
  if (!["s1","s2"].includes(semesterId)) fail(400, "Invalid semester.");
  if (folderId) {
    const folder = await first("folders", { id: eq(validateKey(folderId)) });
    if (!folder || folder.semester_id !== semesterId) fail(400, "Folder must belong to the selected semester.");
  }
}
async function catalog(user) {
  const [semesters, settings, folders, quizzes] = await Promise.all([
    db("semesters", { order: "position.asc" }), first("site_settings", { id: "eq.1" }),
    db("folders", { order: "position.asc" }), db("quizzes", { order: "id.asc",
      select: "id,folder_id,semester_id,status,author_id,updated_at,title:content->>title,subject:content->>subject,description:content->>description" }),
  ]);
  const admin = user?.role === "admin";
  if (!settings.public_access && !user) fail(401, "Sign in to view this site.");
  const visible = new Set(folders.filter(f => f.visible).map(f => f.id));
  return { semesters, settings, folders: admin ? folders : folders.filter(f => f.visible),
    quizzes: quizzes.filter(q => admin || (q.status === "approved" && (!q.folder_id || visible.has(q.folder_id))) ||
      (user && q.author_id === user.id && q.status === "draft")),
    user };
}
const studyRoute = require("./study.cjs").createStudyRoutes({db,fail,requireUser,requireAdmin,validateKey});
const hostedRoute = require("./hosted.cjs").createHostedRoutes({db,fail,requireUser,validateKey});
async function route(req, res, path, body) {
  const method = req.method;
  if (path === "auth/register" || path === "auth/login") {
    if (method !== "POST") fail(405, "Method not allowed.");
    const email = text(body.email, 254).toLowerCase(), password = body.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8 || password.length > 128)
      fail(400, "Enter a valid email and password of 8–128 characters.");
    const register = path.endsWith("register");
    const result = await upstream(register ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password",
      { method: "POST", body: JSON.stringify({ email, password, ...(register ? { data: { name: text(body.name) || email.split("@")[0] } } : {}) }) });
    if (!result?.access_token) return { confirmationRequired: true };
    sessionCookies(res, req, result);
    return { signedIn: true };
  }
  if (path === "auth/logout" && method === "POST") {
    const c = cookies(req);
    if (c.qb_access) {
      try { await upstream("/auth/v1/logout", { method: "POST" }, false, c.qb_access); } catch { /* clear local cookies regardless */ }
    }
    clearCookies(res, req);
    return { ok: true };
  }
  const user = await identity(req, res);
  if (path.startsWith("hosted/")) {
    const result = await hostedRoute(req, path, body, user);
    if (result !== undefined) return result;
  }
  if (path.startsWith("study/") || path === "admin/study") {
    const result = await studyRoute(path, method, body, user);
    if (result !== undefined) return result;
  }
  if (path === "bootstrap" && method === "GET") {
    const [listing, state] = await Promise.all([
      catalog(user),
      user ? first("user_state", { user_id: eq(user.id) }) : Promise.resolve(null)
    ]);
    return { ...listing, state };
  }
  if (path === "catalog" && method === "GET") return catalog(user);
  if (/^quizzes\/[a-zA-Z0-9_-]+$/.test(path) && method === "GET") {
    const id = validateKey(path.split("/")[1]);
    const listing = await catalog(user);
    if (!listing.quizzes.some(q => q.id === id)) fail(404, "Quiz not found.");
    const quiz = await first("quizzes", { id: eq(id) });
    if (!quiz) fail(404, "Quiz not found.");
    return { quiz };
  }
  if (path === "me" && method === "GET") {
    const state = user ? await first("user_state", { user_id: eq(user.id) }) : null;
    return { user, state };
  }
  if (path === "state" && method === "PUT") {
    requireUser(user);
    if (!["home","bookmarks","progress"].includes(body.kind) || !isObject(body.value) && !Array.isArray(body.value))
      fail(400, "Invalid state.");
    if (body.kind === "home" && !["s1","s2"].includes(body.value?.semester)) fail(400, "Invalid home.");
    if (body.kind !== "home") validateKey(body.key);
    if (JSON.stringify(body.value).length > 2000000) fail(413, "State too large.");
    await upstream("/rest/v1/rpc/set_user_state", { method: "POST", body: JSON.stringify({
      p_user: user.id, p_kind: body.kind, p_key: body.key || "", p_value: body.value
    }) }, true);
    return { ok: true };
  }
  if (path === "feedback" && method === "POST") {
    const message = text(body.message, 2000);
    if (!message) fail(400, "Feedback is required.");
    await write("feedback", "POST", { user_id: user?.id || null,
      content: { message, category: text(body.category), priority: text(body.priority), rating: Number(body.rating) || 0 } });
    return { ok: true };
  }
  if (path === "quizzes/submit" && method === "POST") {
    requireUser(user);
    const content = { ...validateContent(body.content) };
    delete content.gradeLevel; delete content.difficulty;
    await placement(body.folder_id, body.semester_id);
    const id = randomUUID();
    await write("quizzes", "POST", { id, content: { ...content, id }, folder_id: body.folder_id || null,
      semester_id: body.semester_id, author_id: user.id, status: "pending" });
    await audit(user, "submitted", { id });
    return { id };
  }
  requireAdmin(user);
  if (path === "admin/overview" && method === "GET") {
    const [profiles, feedback, events] = await Promise.all([
      db("profiles", { order: "created_at.desc" }), db("feedback", { order: "created_at.desc", limit: "200" }),
      db("audit_events", { order: "created_at.desc", limit: "200" }),
    ]);
    return { profiles, feedback, events };
  }
  if (path === "admin/quiz" && method === "POST") {
    const id = body.id ? validateKey(body.id) : randomUUID();
    const old = body.id ? await first("quizzes", { id: eq(id) }) : null;
    if (body.id && !old) fail(404, "Quiz not found.");
    if (body.delete === true) {
      if (!old) fail(404, "Quiz not found.");
      await db("quizzes", { id: eq(id) }, { method: "DELETE" });
      await audit(user, "deleted-quiz", { id }); return { ok: true };
    }
    const content = { ...validateContent(body.content || old?.content) };
    for (const key of ["gradeLevel", "difficulty"]) {
      if (old?.content && key in old.content) content[key] = old.content[key];
      else delete content[key];
    }
    const semester_id = body.semester_id || old?.semester_id;
    const folder_id = body.folder_id === undefined ? old?.folder_id : body.folder_id;
    await placement(folder_id, semester_id);
    const status = body.status || old?.status || "draft";
    if (!["pending","approved","rejected","draft"].includes(status)) fail(400, "Invalid status.");
    await upsert("quizzes", { id, content: { ...content, id }, semester_id, folder_id: folder_id || null,
      status, author_id: old?.author_id || user.id, updated_at: new Date().toISOString() });
    await audit(user, "saved-quiz", { id, status }); return { id };
  }
  if (path === "admin/folder" && method === "POST") {
    const id = body.id ? validateKey(body.id) : randomUUID();
    if (body.delete) {
      if (await first("quizzes", { folder_id: eq(id) })) fail(409, "Move quizzes before deleting this folder.");
      await db("folders", { id: eq(id) }, { method: "DELETE" });
    } else {
      const name = text(body.name, 80);
      if (!name || !["s1","s2"].includes(body.semester_id)) fail(400, "Invalid folder.");
      if (body.id) {
        const old = await first("folders", { id: eq(id) });
        if (!old) fail(404, "Folder not found.");
        if (old.semester_id !== body.semester_id) {
          await upstream("/rest/v1/rpc/move_folder", { method: "POST",
            body: JSON.stringify({ p_id: id, p_semester: body.semester_id }) }, true);
        }
      }
      await upsert("folders", { id, name, semester_id: body.semester_id,
        position: Number.isInteger(body.position) ? body.position : 0, visible: body.visible !== false });
    }
    await audit(user, "saved-folder", { id, deleted: !!body.delete }); return { id };
  }
  if (path === "admin/user" && method === "POST") {
    const id = text(body.id, 36);
    if (!/^[0-9a-f-]{36}$/i.test(id) || !["user","admin"].includes(body.role) || typeof body.suspended !== "boolean")
      fail(400, "Invalid user.");
    if (id === user.id && (body.role !== "admin" || body.suspended)) fail(400, "You cannot remove your own admin access.");
    if (!await first("profiles", { id: eq(id) })) fail(404, "User not found.");
    await write("profiles", "PATCH", { role: body.role, suspended: body.suspended }, { id: eq(id) });
    await audit(user, "updated-user", { id, role: body.role, suspended: body.suspended }); return { ok: true };
  }
  if (path === "admin/settings" && method === "POST") {
    if (!["s1","s2"].includes(body.default_semester) || typeof body.public_access !== "boolean" ||
      !text(body.names?.s1, 80) || !text(body.names?.s2, 80)) fail(400, "Invalid settings.");
    for (const id of ["s1","s2"]) await write("semesters", "PATCH", { name: text(body.names[id], 80) }, { id: eq(id) });
    await write("site_settings", "PATCH", { default_semester: body.default_semester, public_access: body.public_access }, { id: "eq.1" });
    await audit(user, "updated-settings"); return { ok: true };
  }
  fail(404, "Endpoint not found.");
}
async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    if (!["GET","HEAD"].includes(req.method)) {
      const origin = req.headers.origin;
      const host = req.headers.host;
      if (!origin || new URL(origin).host !== host) fail(403, "Invalid request origin.");
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) fail(415, "JSON required.");
    }
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { fail(400, "Invalid JSON."); } }
    if (!body && !["GET","HEAD"].includes(req.method)) {
      let raw = "";
      for await (const chunk of req) { raw += chunk; if (raw.length > 4500000) fail(413, "Request too large."); }
      try { body = JSON.parse(raw || "{}"); } catch { fail(400, "Invalid JSON."); }
    }
    const path = new URL(req.url, "http://localhost").pathname.replace(/^\/api\//, "").replace(/\/$/, "");
    const result = await route(req, res, path, body || {});
    res.statusCode = 200; res.end(JSON.stringify(result));
  } catch (error) {
    res.statusCode = error.status || 500;
    if (!error.status) console.error(error);
    res.end(JSON.stringify({ error: error.status ? error.message : "Unexpected server error." }));
  }
}
module.exports = { handler, db, write, upsert, validateContent, route };
