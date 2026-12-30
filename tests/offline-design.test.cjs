const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");

test("offline exports include standalone purple themes and valid scripts", async () => {
  const { buildOfflineQuizHtml } = await import("../js/offline-export.js");
  const html = buildOfflineQuizHtml({ title: "Sample", questions: [] });
  assert.match(html, /data-theme="light"/);
  assert.match(html, /id="offline-theme-toggle"/);
  assert.match(html, /--accent: #6041aa/);
  assert.match(html, /:root\[data-theme="dark"\]/);
  assert.match(html, /pinnedReferences:\s*parsed\.pinnedReferences/);
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new vm.Script(match[1]));
  }
});
