const test=require("node:test");
const assert=require("node:assert/strict");
const {handler}=require("../server/api.cjs");
test("nested Study Hub routes use the API handler",()=>{
  assert.equal(require("../api/study/[action].js"),handler);
  assert.equal(require("../api/study/lessons/[id].js"),handler);
});
