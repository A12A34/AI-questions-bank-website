const test = require("node:test");
const assert = require("node:assert/strict");
const { handler } = require("../server/api.cjs");

test("nested API routes export the platform handler for Vercel", () => {
  for (const route of ["auth", "quizzes", "admin"]) {
    assert.equal(require(`../api/${route}/[action].js`), handler);
  }
});
