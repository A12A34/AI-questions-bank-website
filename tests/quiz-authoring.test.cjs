const test = require("node:test");
const assert = require("node:assert/strict");

test("all-type quiz template round trips with one question per line", async () => {
  const { examples, compactQuiz, parseQuiz } = await import("../js/quiz-authoring.mjs");
  const quiz = { title:"Example", subject:"General", pinnedReferences:{text:"Notes",images:["https://example.com/a.png"],videos:[]}, questions:examples };
  const json = compactQuiz(quiz);
  assert.deepEqual(parseQuiz(json),quiz);
  assert.equal(json.split("\n").filter(line=>line.trim().startsWith('{"id":')).length,examples.length);
});

test("quiz editor rejects invalid answers and duplicate IDs", async () => {
  const { parseQuiz } = await import("../js/quiz-authoring.mjs");
  assert.throws(()=>parseQuiz('[{"type":"mcq","prompt":"Q","choices":["A","B"],"answer":4}]'),/indexes/);
  assert.throws(()=>parseQuiz('[{"id":"x","type":"tf","prompt":"Q","answer":true},{"id":"x","type":"tf","prompt":"Q","answer":false}]'),/Duplicate/);
});
