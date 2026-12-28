const test = require("node:test");
const assert = require("node:assert/strict");
const { handler, validateContent } = require("../server/api.cjs");
const fs = require("node:fs");

test("all existing banks retain valid content for import and editing", () => {
  const manifest = JSON.parse(fs.readFileSync("data/banks.json", "utf8"));
  for (const meta of manifest.banks) {
    const bank = JSON.parse(fs.readFileSync("data/" + meta.file, "utf8"));
    bank.title ||= meta.title;
    bank.questions = bank.questions.map((q, i) => ({ ...q, id: String(q.id ?? "q" + (i + 1)) }));
    assert.doesNotThrow(() => validateContent(bank), meta.id);
  }
});

test("server enforces origin, identity, role and catalog visibility", async () => {
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_ANON_KEY = "anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  const originalFetch = global.fetch;
  const tables = {
    profiles: [
      { id: "user", role: "user", suspended: false },
      { id: "admin", role: "admin", suspended: false },
      { id: "blocked", role: "user", suspended: true },
    ],
    semesters: [{ id: "s1", name: "Semester 1" }, { id: "s2", name: "Semester 2" }],
    site_settings: [{ id: 1, default_semester: "s1", public_access: true }],
    folders: [{ id: "visible", visible: true, semester_id: "s1" }, { id: "private", visible: false, semester_id: "s1" }],
    quizzes: [
      { id: "a", folder_id: "visible", status: "approved" },
      { id: "b", folder_id: "private", status: "approved" },
      { id: "c", folder_id: "visible", status: "pending" },
    ],
    audit_events: [],
  };
  let lastState;
  global.fetch = async (url, options = {}) => {
    const u = new URL(url);
    if (u.pathname === "/auth/v1/user") {
      const id = options.headers.Authorization.split(" ")[1];
      return Response.json({ id });
    }
    if (u.pathname === "/rest/v1/rpc/set_user_state") {
      lastState = JSON.parse(options.body); return Response.json({});
    }
    const table = u.pathname.split("/").at(-1);
    let rows = tables[table] || [];
    if (options.method === "POST") {
      const row = JSON.parse(options.body);
      const existing = rows.find(r => r.id && r.id === row.id);
      if (existing) Object.assign(existing, row); else rows.push(row);
      return Response.json([row]);
    }
    for (const [key, value] of u.searchParams) {
      if (value.startsWith("eq.")) rows = rows.filter(row => String(row[key]) === value.slice(3));
    }
    if (u.searchParams.has("limit")) rows = rows.slice(0, Number(u.searchParams.get("limit")));
    return Response.json(rows);
  };
  async function call(path, { token, method = "GET", origin = "https://site.test", body = {} } = {}) {
    const req = { method, url: "/api/" + path, body, headers: {
      host: "site.test", origin, "content-type": "application/json",
      ...(token ? { cookie: "qb_access=" + token } : {}),
    } };
    const res = { headers: {}, statusCode: 200, setHeader(k, v) { this.headers[k] = v; },
      end(raw) { this.data = JSON.parse(raw); } };
    await handler(req, res); return res;
  }
  try {
    const bootstrap = await call("bootstrap", { token: "user" });
    assert.equal(bootstrap.statusCode, 200);
    assert.equal(bootstrap.data.user.id, "user");
    assert.deepEqual(bootstrap.data.quizzes.map(q => q.id), ["a"]);
    assert.equal((await call("bootstrap", { token: "blocked" })).statusCode, 403);
    const publicCatalog = await call("catalog");
    assert.deepEqual(publicCatalog.data.quizzes.map(q => q.id), ["a"]);
    assert.equal((await call("admin/overview", { token: "user" })).statusCode, 403);
    assert.equal((await call("admin/overview")).statusCode, 401);
    assert.equal((await call("catalog", { token: "blocked" })).statusCode, 403);
    assert.equal((await call("admin/quiz", { token: "admin", method: "POST", origin: "https://evil.test" })).statusCode, 403);
    assert.equal((await call("quizzes/b")).statusCode, 404);
    const admin = await call("catalog", { token: "admin" });
    assert.equal(admin.data.quizzes.length, 3);
    assert.equal(admin.data.user.role, "admin");
    const content = { title: "New quiz", subject: "Math", questions: [
      { id: "q1", type: "tf", prompt: "One equals one.", answer: true },
    ] };
    const submitted = await call("quizzes/submit", { token: "user", method: "POST",
      body: { content, semester_id: "s1", folder_id: "visible" } });
    assert.equal(submitted.statusCode, 200);
    const id = submitted.data.id;
    assert.equal((await call("quizzes/" + id)).statusCode, 404);
    assert.equal((await call("admin/quiz", { token: "user", method: "POST", body: { id, status: "approved" } })).statusCode, 403);
    assert.equal((await call("admin/quiz", { token: "admin", method: "POST", body: { id, status: "approved" } })).statusCode, 200);
    assert.equal((await call("quizzes/" + id)).statusCode, 200);
    assert.equal((await call("quizzes/submit", { token: "user", method: "POST",
      body: { content, semester_id: "s2", folder_id: "visible" } })).statusCode, 400);
    assert.equal((await call("state", { token: "user", method: "PUT",
      body: { user_id: "admin", kind: "home", value: { semester: "s2" } } })).statusCode, 200);
    assert.equal(lastState.p_user, "user");
  } finally { global.fetch = originalFetch; }
});
