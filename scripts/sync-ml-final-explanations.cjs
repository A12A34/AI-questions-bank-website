const fs = require("node:fs");
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const { db } = require("../server/api.cjs");
const local = JSON.parse(fs.readFileSync("data/final/ml-final-exam.json", "utf8"));

async function main() {
  const rows = await db("quizzes", { id: "eq.ml-final-exam" });
  if (rows.length !== 1) throw Error("Expected one live ML Final exam.");
  const row = rows[0], questions = row.content.questions;
  if (questions.length !== local.questions.length) throw Error("Question counts differ.");
  const byId = new Map(local.questions.map(q => [q.id, q]));
  let added = 0;
  const updated = questions.map(q => {
    const source = byId.get(q.id);
    if (!source || ["type", "prompt", "choices", "answer"].some(
      key => JSON.stringify(q[key]) !== JSON.stringify(source[key])))
      throw Error("Question differs: " + q.id);
    if (q.explanation) return q;
    if (!source.explanation) throw Error("Missing explanation: " + q.id);
    added++;
    return { ...q, explanation: source.explanation };
  });
  console.log(`Matched ${questions.length} questions; ${added} explanations to add.`);
  if (!process.argv.includes("--apply") || !added) return;
  const result = await db("quizzes", { id: "eq.ml-final-exam", updated_at: "eq." + row.updated_at }, {
    method: "PATCH", body: JSON.stringify({ content: { ...row.content, questions: updated },
      updated_at: new Date().toISOString() })
  });
  if (result.length !== 1) throw Error("Quiz changed during update. Recheck before retrying.");
  const saved = await db("quizzes", { id: "eq.ml-final-exam" });
  const count = saved[0].content.questions.filter(q => q.explanation).length;
  if (count !== questions.length) throw Error("Verification failed.");
  console.log(`Verified ${count} explanations in Supabase.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
