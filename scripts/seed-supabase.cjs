const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { db } = require("../server/api.cjs");
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const aliases = { ML: "Machine Learning", DL: "Deep Learning", IoT: "Internet of Things",
  Math: "Mathematics", GRD: "Graduation project", "Software Engineering": "Graduation project",
  Islamic: "Islamic Studies", islamic: "Islamic Studies", phyisics: "Physics",
  physics: "Physics", chemistry: "Chemistry", history: "History" };
const folderId = name => "s1-" + createHash("sha256").update(name).digest("hex").slice(0, 16);
async function insertMissing(table, rows) {
  for (const row of rows) {
    await db(table, { on_conflict: "id" }, { method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(row) });
  }
}
async function main() {
  const manifest = JSON.parse(fs.readFileSync("data/banks.json", "utf8")).banks;
  const folders = new Map(), quizzes = [];
  for (const meta of manifest) {
    const file = path.resolve("data", meta.file);
    if (!file.startsWith(path.resolve("data") + path.sep)) throw Error("Invalid bank path");
    const bank = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(bank.questions)) throw Error("Missing questions: " + meta.id);
    const name = aliases[meta.subject] || meta.subject || "Graduation project";
    const id = folderId(name);
    if (!folders.has(id)) folders.set(id, { id, name, semester_id: "s1", position: folders.size, visible: true });
    quizzes.push({ id: meta.id, folder_id: id, semester_id: "s1", status: "approved",
      content: { ...meta, ...bank, id: meta.id, questions: bank.questions.map((q, i) => ({ ...q, id: String(q.id ?? "q" + (i + 1)) })) } });
  }
  if (process.argv.includes("--dry-run")) {
    console.log(`Validated ${quizzes.length} quizzes, ${folders.size} folders, ${quizzes.reduce((n,q)=>n+q.content.questions.length,0)} questions.`);
    return;
  }
  await insertMissing("folders", folders.values());
  await insertMissing("quizzes", quizzes);
  console.log(`Imported missing records for ${quizzes.length} quizzes. Existing database records were preserved.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
