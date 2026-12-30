const test = require("node:test");
const assert = require("node:assert/strict");

test("cleanPreferences sanitizes invalid inputs and preserves valid values", async () => {
  const { cleanPreferences, DEFAULT_PREFERENCES } = await import("../js/theme-tokens.mjs");
  const cleaned = cleanPreferences({
    theme: "neon",
    preset: "unknown",
    accent: "not-a-color",
    size: "giant",
    background: "rainbow",
    font: "comic",
    density: "ultra",
    contrast: "extreme",
    motion: "fast",
    customEnabled: 1,
    customBg: "#123456",
    customSurface: "bad",
  });
  assert.equal(cleaned.theme, DEFAULT_PREFERENCES.theme);
  assert.equal(cleaned.preset, "lavender");
  assert.equal(cleaned.accent, DEFAULT_PREFERENCES.accent);
  assert.equal(cleaned.size, "medium");
  assert.equal(cleaned.customEnabled, true);
  assert.equal(cleaned.customBg, "#123456");
  assert.equal(cleaned.customSurface, "");
});

test("all paired presets achieve WCAG AA contrast in light and dark modes", async () => {
  const { PRESET_IDS, resolveThemeTokens } = await import("../js/theme-tokens.mjs");
  for (const preset of PRESET_IDS) {
    for (const theme of ["light", "dark"]) {
      const resolved = resolveThemeTokens({ preset, theme, contrast: "standard" }, false);
      assert.ok(resolved.contrast.textOnSurface >= 4.5, `${preset}/${theme} textOnSurface ${resolved.contrast.textOnSurface}`);
      assert.ok(resolved.contrast.accentOnSurface >= 4.5, `${preset}/${theme} accentOnSurface ${resolved.contrast.accentOnSurface}`);
      assert.ok(resolved.contrast.inkOnAccent >= 4.5, `${preset}/${theme} inkOnAccent ${resolved.contrast.inkOnAccent}`);
    }
  }
});

test("custom surface overrides and high contrast mode apply cleanly", async () => {
  const { resolveThemeTokens } = await import("../js/theme-tokens.mjs");
  const custom = resolveThemeTokens({
    theme: "dark",
    preset: "forest",
    customEnabled: true,
    customBg: "#101018",
    customSurface: "#1b1b26",
    customText: "#f5f5ff",
    contrast: "high",
  });
  assert.equal(custom.mode, "dark");
  assert.equal(custom.tokens["--bg"], "#101018");
  assert.equal(custom.tokens["--surface"], "#1b1b26");
  assert.equal(custom.tokens["--text"], "#ffffff");
  assert.ok(custom.contrast.textOnSurface >= 7);
});
