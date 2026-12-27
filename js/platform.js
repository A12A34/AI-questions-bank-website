export async function api(path, method = "GET", body) {
  const response = await fetch("/api/" + path, {
    method, credentials: "same-origin", cache: "no-store",
    ...(method === "GET" ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(data.error || "The online service is unavailable.");
  return data;
}
export function node(tag, content, attrs = {}) {
  const el = document.createElement(tag);
  if (content != null) el.textContent = content;
  Object.assign(el, attrs);
  return el;
}
function button(label, action) {
  const el = node("button", label, { type: "button", className: "btn btn-secondary btn-small" });
  el.addEventListener("click", async () => {
    el.disabled = true;
    try { await action(); } catch (e) { alert(e.message); } finally { el.disabled = false; }
  });
  return el;
}
function field(parent, label, input) {
  const wrap = node("label", label);
  wrap.append(input); parent.append(wrap); return input;
}
function select(options, value) {
  const el = node("select");
  for (const [id, name] of options) el.append(node("option", name, { value: id }));
  el.value = value ?? ""; return el;
}
function semesterSelect(catalog, value) {
  return select(catalog.semesters.map(s => [s.id, s.name]), value);
}
function folderSelect(catalog, semester, value) {
  return select([["", "No folder"], ...catalog.folders.filter(f => f.semester_id === semester)
    .map(f => [f.id, f.name])], value || "");
}
export function placementFields(parent, catalog, semester, folder = "") {
  const group = node("div", null, { className: "form-grid" });
  const sem = field(group, "Semester", semesterSelect(catalog, semester));
  let folders = field(group, "Folder", folderSelect(catalog, semester, folder));
  sem.addEventListener("change", () => {
    const next = folderSelect(catalog, sem.value, "");
    folders.replaceChildren(...next.children);
    folders.value = "";
  });
  parent.append(group);
  return () => ({ semester_id: sem.value, folder_id: folders.value || null });
}
export async function dashboard(root, getCatalog, refresh, selected) {
  root.replaceChildren();
  const status = node("p", "", { role: "status" });
  const tabs = node("div", null, { className: "home-actions" });
  const panel = node("div", null, { className: "admin-list" });
  root.append(tabs, status, panel);
  let active = "Quizzes";
  async function change(tab) {
    active = tab; panel.replaceChildren(); status.textContent = "";
    const cat = getCatalog();
    const save = async (path, body) => {
      await api("admin/" + path, "POST", body);
      await refresh(); await change(active);
      status.textContent = "Saved for all users.";
    };
    if (tab === "Quizzes") {
      panel.append(button("New quiz", () => editQuiz(null)));
      for (const q of cat.quizzes) {
        const row = node("article", null, { className: "admin-item" });
        row.append(node("strong", q.title + " · " + q.status + " · " + q.semester_id),
          button("Edit / move", () => editQuiz(q.id)));
        for (const [label, state] of [["Publish","approved"],["Unpublish","draft"],["Reject","rejected"]])
          row.append(button(label, () => save("quiz", { id: q.id, status: state })));
        row.append(button("Delete", async () => {
          if (confirm("Permanently delete " + q.title + "?")) await save("quiz", { id: q.id, delete: true });
        }));
        panel.append(row);
      }
      async function editQuiz(id) {
        const original = id ? (await api("quizzes/" + id)).quiz : null;
        const editor = node("section", null, { className: "quiz-form" });
        editor.append(node("h3", id ? "Edit quiz" : "Create quiz"));
        const place = placementFields(editor, cat, original?.semester_id || selected, original?.folder_id);
        const state = field(editor, "Status", select([["draft","Draft"],["pending","Pending"],["approved","Published"],["rejected","Rejected"]], original?.status || "draft"));
        const editable = { ...(original?.content || { title: "", subject: "", questions: [{ id: "q1", type: "mcq", prompt: "", choices: ["A","B"], answer: 0 }] }) };
        delete editable.gradeLevel; delete editable.difficulty;
        const json = field(editor, "Quiz content JSON", node("textarea", null, { className: "json-editor",
          value: JSON.stringify(editable, null, 2) }));
        editor.append(button("Save quiz", async () => {
          const content = JSON.parse(json.value);
          await save("quiz", { ...(id ? { id } : {}), ...place(), status: state.value, content });
        }), button("Cancel", () => change("Quizzes")));
        panel.prepend(editor); editor.scrollIntoView({ block: "nearest" });
      }
    } else if (tab === "Folders") {
      const edit = folder => {
        const form = node("section", null, { className: "quiz-form" });
        const name = field(form, "Folder name", node("input", null, { value: folder?.name || "" }));
        const sem = field(form, "Semester", semesterSelect(cat, folder?.semester_id || selected));
        const pos = field(form, "Order", node("input", null, { type: "number", value: folder?.position || 0 }));
        const visible = field(form, "Visible", node("input", null, { type: "checkbox", checked: folder?.visible ?? true }));
        form.append(button("Save folder", () => save("folder", { ...(folder ? { id: folder.id } : {}),
          name: name.value, semester_id: sem.value, position: Number(pos.value), visible: visible.checked })),
          button("Cancel", () => change("Folders")));
        panel.prepend(form);
      };
      panel.append(button("New folder", () => edit(null)));
      for (const f of cat.folders) {
        const row = node("article", null, { className: "admin-item" });
        row.append(node("strong", f.name + " · " + f.semester_id + (f.visible ? "" : " · Hidden")),
          button("Edit", () => edit(f)), button("Delete", async () => {
            if (confirm("Delete this empty folder?")) await save("folder", { id: f.id, delete: true });
          }));
        panel.append(row);
      }
    } else if (tab === "Settings") {
      const names = Object.fromEntries(cat.semesters.map(s => [s.id, field(panel, s.id + " name", node("input", null, { value: s.name }))]));
      const home = field(panel, "Default home", semesterSelect(cat, cat.settings.default_semester));
      const access = field(panel, "Public access", node("input", null, { type: "checkbox", checked: cat.settings.public_access }));
      panel.append(button("Save settings", () => save("settings", { names: { s1: names.s1.value, s2: names.s2.value },
        default_semester: home.value, public_access: access.checked })));
    } else {
      const overview = await api("admin/overview");
      if (tab === "Users") for (const u of overview.profiles) {
        const row = node("article", null, { className: "admin-item" });
        row.append(node("strong", (u.name || u.email || u.id) + " · " + (u.email || u.id)));
        const role = select([["user","User"],["admin","Admin"]], u.role);
        const suspended = node("input", null, { type: "checkbox", checked: u.suspended });
        row.append(role); field(row, "Suspended", suspended);
        row.append(button("Save user", () => save("user", { id: u.id, role: role.value, suspended: suspended.checked })));
        panel.append(row);
      } else {
        panel.append(node("h3", "Feedback"), node("pre", JSON.stringify(overview.feedback, null, 2)),
          node("h3", "Audit events"), node("pre", JSON.stringify(overview.events, null, 2)));
      }
    }
  }
  for (const tab of ["Quizzes","Folders","Users","Settings","Activity"]) tabs.append(button(tab, () => change(tab)));
  await change(active);
}
