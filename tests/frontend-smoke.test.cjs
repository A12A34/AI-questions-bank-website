const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

test("home initializes and remembers the selected semester", async () => {
  const html = fs.readFileSync("index.html", "utf8");
  const elements = new Map();
  class Element {
    constructor() {
      this.children = []; this.listeners = {}; this.dataset = {}; this.style = {};
      this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
    }
    querySelectorAll() { return []; }
    addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
    setAttribute(name, value) { this[name] = value; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
  }
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) elements.set(match[1], new Element());
  const storage = new Map();
  const catalog = {
    user: null, settings: { default_semester: "s1" },
    semesters: [{ id: "s1", name: "12AI Semester 1" }, { id: "s2", name: "12AI Semester 2" }],
    folders: [{ id: "math", name: "Math", semester_id: "s1", visible: true }],
    quizzes: [{ id: "sample", title: "Sample", subject: "Math", folder_id: "math", semester_id: "s1", status: "approved" }],
  };
  const context = {
    document: {
      getElementById: id => elements.get(id) || null,
      createElement: () => new Element(), querySelectorAll: () => [],
      documentElement: new Element(),
    },
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) },
    api: async path => path === "me" ? { user: null, state: null } : catalog,
    initPreferences() {}, getPreferences: () => ({theme:"light",accent:"#175bb5",size:"medium",view:"list"}), restorePreferences() {},
    initHosted() {}, openHost() {},
    node: () => new Element(), dashboard() {}, placementFields() {}, downloadOfflineQuizHtml() {},
    addEventListener() {}, console, setTimeout, clearTimeout,
  };
  context.window = context;
  vm.createContext(context);
  const source = fs.readFileSync("js/app.js", "utf8")
    .replace(/^import .*;\r?\n/gm, "").replace(/init\(\);\s*$/, "globalThis.ready = init();");
  vm.runInContext(source, context);
  await context.ready;
  const switcher = elements.get("semester-switcher");
  assert.equal(switcher.children.length, 2);
  assert.equal(storage.get("qb-home"), "s1");
  switcher.children[1].listeners.click[0]();
  assert.equal(storage.get("qb-home"), "s2");
  assert.equal(switcher.children[1]["aria-pressed"], "true");
});
