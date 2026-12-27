// Local integration fixture only. Never deploy or use for real accounts.
const http = require("node:http");
const tables = {
  profiles: [{ id: "admin", name: "Test Admin", role: "admin", suspended: false },
    { id: "user", name: "Test User", role: "user", suspended: false }],
  semesters: [{ id: "s1", name: "12AI Semester 1", position: 1 }, { id: "s2", name: "12AI Semester 2", position: 2 }],
  site_settings: [{ id: 1, default_semester: "s1", public_access: true }],
  folders: [{ id: "math", semester_id: "s1", name: "Mathematics", position: 0, visible: true }],
  quizzes: [{ id: "sample", folder_id: "math", semester_id: "s1", status: "approved",
    content: { id: "sample", title: "Sample quiz", subject: "Mathematics",
      questions: [{ id: "q1", type: "mcq", prompt: "What is 2 + 2?", choices: ["3","4"], answer: 1 }] } }],
  feedback: [], audit_events: [], user_state: [],
};
http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost");
  let raw = ""; for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const send = (data, status = 200) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
  if (u.pathname === "/auth/v1/user") return send({ id: req.headers.authorization.split(" ")[1] });
  if (u.pathname === "/auth/v1/token") {
    const id = body.email?.startsWith("admin") ? "admin" : "user";
    return send({ access_token: id, refresh_token: id, expires_in: 3600, user: { id } });
  }
  if (u.pathname === "/auth/v1/logout") return send({});
  if (u.pathname === "/rest/v1/rpc/set_user_state") {
    let row = tables.user_state.find(r => r.user_id === body.p_user);
    if (!row) { row = { user_id: body.p_user, home: {}, bookmarks: {}, progress: {} }; tables.user_state.push(row); }
    if (body.p_kind === "home") row.home = body.p_value;
    else row[body.p_kind][body.p_key] = body.p_value;
    return send({});
  }
  const table = u.pathname.split("/").at(-1);
  if (!tables[table]) return send({}, 404);
  let rows = tables[table];
  const filters = [...u.searchParams].filter(([,v]) => v.startsWith("eq."));
  const matches = row => filters.every(([k,v]) => String(row[k]) === v.slice(3));
  if (req.method === "POST") {
    const existing = rows.find(r => body.id && r.id === body.id);
    if (existing) Object.assign(existing, body); else rows.push(body);
    return send([body]);
  }
  if (req.method === "PATCH") {
    rows.filter(matches).forEach(r => Object.assign(r, body)); return send(rows.filter(matches));
  }
  if (req.method === "DELETE") {
    tables[table] = rows.filter(r => !matches(r)); return send([]);
  }
  rows = rows.filter(matches);
  if (u.searchParams.has("limit")) rows = rows.slice(0, Number(u.searchParams.get("limit")));
  if (u.searchParams.get("select")?.includes("title:content")) rows = rows.map(r => ({
    ...r, title: r.content?.title, subject: r.content?.subject, description: r.content?.description,
  }));
  send(rows);
}).listen(3101, "127.0.0.1", () => console.log("Mock Supabase on 3101"));
