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
  assert.doesNotMatch(html, /rgba\(110, 168, 254/);
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new vm.Script(match[1]));
  }
});

test("offline quiz exports bake user appearance preferences and settings dialog", async () => {
  const { buildOfflineQuizHtml } = await import("../js/offline-export.js");
  const html = buildOfflineQuizHtml(
    { title: "Themed Quiz", questions: [] },
    {},
    {
      theme: "dark",
      preset: "forest",
      accent: "#0d7452",
      background: "cool",
      size: "large",
      font: "serif",
      density: "spacious",
      contrast: "high",
      motion: "reduced",
      customEnabled: true,
      customBg: "#101b17",
      customSurface: "#182922",
      customText: "#eef7f3",
    }
  );
  assert.match(html, /data-theme="dark"/);
  assert.match(html, /data-preset="forest"/);
  assert.match(html, /data-text-size="large"/);
  assert.match(html, /data-font="serif"/);
  assert.match(html, /data-density="spacious"/);
  assert.match(html, /data-contrast="high"/);
  assert.match(html, /data-motion="reduced"/);
  assert.match(html, /id="offline-settings-toggle"/);
  assert.match(html, /id="offline-appearance-dialog"/);
  assert.match(html, /#101b17/);
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new vm.Script(match[1]));
  }
});
