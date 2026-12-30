/**
 * Shared theme token engine used by the web app, offline Quiz HTML exports,
 * offline Study Hub exports, and automated Node tests.
 * Zero DOM side effects on import.
 */

export const THEME_PRESETS = {
  lavender: {
    id: "lavender",
    label: "Lavender",
    light: {
      bg: "#f7f4fc",
      bgElev: "#ffffff",
      surface: "#ffffff",
      border: "#dcd3eb",
      hoverBorder: "#9687c4",
      text: "#302442",
      muted: "#625773",
      accent: "#6041aa",
      hero: "#e3d4fa",
      heroEnd: "#efe6ff",
      heroBorder: "#d4c5f2",
      heroText: "#30254d",
      heroMuted: "#51466a",
      ok: "#187047",
      okBg: "rgba(24, 112, 71, 0.12)",
      err: "#ad2844",
      errBg: "rgba(173, 40, 68, 0.10)",
      warn: "#7a5600",
      warnBg: "rgba(158, 111, 0, 0.12)",
    },
    dark: {
      bg: "#171521",
      bgElev: "#211e30",
      surface: "#292539",
      border: "#40394f",
      hoverBorder: "#806fa5",
      text: "#f4f0ff",
      muted: "#b8b0ca",
      accent: "#c1afff",
      hero: "#2e2447",
      heroEnd: "#362952",
      heroBorder: "#51416e",
      heroText: "#f4f0ff",
      heroMuted: "#d0c5e5",
      ok: "#65d99e",
      okBg: "rgba(61, 214, 140, 0.14)",
      err: "#ff8fa5",
      errBg: "rgba(255, 123, 123, 0.14)",
      warn: "#f0c14a",
      warnBg: "rgba(240, 193, 74, 0.14)",
    },
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    light: {
      bg: "#f0f6fc",
      bgElev: "#ffffff",
      surface: "#ffffff",
      border: "#ccdae8",
      hoverBorder: "#7a9ec2",
      text: "#14263b",
      muted: "#4b6078",
      accent: "#175bb5",
      hero: "#dbeafb",
      heroEnd: "#ecf4fd",
      heroBorder: "#b8d3f2",
      heroText: "#132944",
      heroMuted: "#3e5773",
      ok: "#156d49",
      okBg: "rgba(21, 109, 73, 0.11)",
      err: "#b42318",
      errBg: "rgba(180, 35, 24, 0.10)",
      warn: "#7a5600",
      warnBg: "rgba(158, 111, 0, 0.12)",
    },
    dark: {
      bg: "#0f1824",
      bgElev: "#152132",
      surface: "#1c2b40",
      border: "#2c3f57",
      hoverBorder: "#577ca8",
      text: "#eef4fc",
      muted: "#a9bad0",
      accent: "#82b6ff",
      hero: "#1b2e47",
      heroEnd: "#223856",
      heroBorder: "#35537a",
      heroText: "#eef4fc",
      heroMuted: "#c0d0e4",
      ok: "#57d99b",
      okBg: "rgba(61, 214, 140, 0.14)",
      err: "#ff8c8c",
      errBg: "rgba(255, 123, 123, 0.14)",
      warn: "#f0c14a",
      warnBg: "rgba(240, 193, 74, 0.14)",
    },
  },
  forest: {
    id: "forest",
    label: "Forest",
    light: {
      bg: "#f2f8f5",
      bgElev: "#ffffff",
      surface: "#ffffff",
      border: "#cde0d6",
      hoverBorder: "#78ab93",
      text: "#173026",
      muted: "#496559",
      accent: "#0d7452",
      hero: "#d8eee3",
      heroEnd: "#ebf7f1",
      heroBorder: "#b4dac8",
      heroText: "#133226",
      heroMuted: "#3c5c4e",
      ok: "#0f6e4b",
      okBg: "rgba(15, 110, 75, 0.11)",
      err: "#b42318",
      errBg: "rgba(180, 35, 24, 0.10)",
      warn: "#7a5600",
      warnBg: "rgba(158, 111, 0, 0.12)",
    },
    dark: {
      bg: "#101b17",
      bgElev: "#15251f",
      surface: "#1d3129",
      border: "#2d463c",
      hoverBorder: "#568a74",
      text: "#eef7f3",
      muted: "#a7c1b6",
      accent: "#6ee0b3",
      hero: "#1b352b",
      heroEnd: "#224235",
      heroBorder: "#345c4c",
      heroText: "#eef7f3",
      heroMuted: "#bdd6cb",
      ok: "#6ee0b3",
      okBg: "rgba(110, 224, 179, 0.14)",
      err: "#ff9185",
      errBg: "rgba(255, 145, 133, 0.14)",
      warn: "#f0c14a",
      warnBg: "rgba(240, 193, 74, 0.14)",
    },
  },
  amber: {
    id: "amber",
    label: "Paper",
    light: {
      bg: "#faf4ea",
      bgElev: "#fffaf2",
      surface: "#fffdf8",
      border: "#ddd0bc",
      hoverBorder: "#b09673",
      text: "#332517",
      muted: "#6b5741",
      accent: "#a3471f",
      hero: "#f2e2ca",
      heroEnd: "#f9f0e1",
      heroBorder: "#dbc29f",
      heroText: "#362414",
      heroMuted: "#614c37",
      ok: "#1e6e43",
      okBg: "rgba(30, 110, 67, 0.11)",
      err: "#b12828",
      errBg: "rgba(177, 40, 40, 0.10)",
      warn: "#7a5200",
      warnBg: "rgba(122, 82, 0, 0.12)",
    },
    dark: {
      bg: "#1f1813",
      bgElev: "#281f18",
      surface: "#33271e",
      border: "#4d3c2f",
      hoverBorder: "#8c694e",
      text: "#fbf3ea",
      muted: "#cbb7a3",
      accent: "#f5a57a",
      hero: "#38281d",
      heroEnd: "#443022",
      heroBorder: "#634835",
      heroText: "#fbf3ea",
      heroMuted: "#dcc6b1",
      ok: "#70d69c",
      okBg: "rgba(112, 214, 156, 0.14)",
      err: "#ff9482",
      errBg: "rgba(255, 148, 130, 0.14)",
      warn: "#f3c75e",
      warnBg: "rgba(243, 199, 94, 0.14)",
    },
  },
  rose: {
    id: "rose",
    label: "Rose",
    light: {
      bg: "#fbf4f7",
      bgElev: "#ffffff",
      surface: "#ffffff",
      border: "#e4d2db",
      hoverBorder: "#b889a1",
      text: "#3a1f2c",
      muted: "#6e4f5e",
      accent: "#a62f6d",
      hero: "#f5dde8",
      heroEnd: "#fbecf3",
      heroBorder: "#e2bfd0",
      heroText: "#3d1c2c",
      heroMuted: "#684455",
      ok: "#177049",
      okBg: "rgba(23, 112, 73, 0.11)",
      err: "#b42318",
      errBg: "rgba(180, 35, 24, 0.10)",
      warn: "#7a5600",
      warnBg: "rgba(158, 111, 0, 0.12)",
    },
    dark: {
      bg: "#1d1419",
      bgElev: "#261a21",
      surface: "#31222b",
      border: "#4c3542",
      hoverBorder: "#8c5b75",
      text: "#fdf2f7",
      muted: "#c9aebc",
      accent: "#f497c6",
      hero: "#3a222f",
      heroEnd: "#462838",
      heroBorder: "#653b52",
      heroText: "#fdf2f7",
      heroMuted: "#dfc3d1",
      ok: "#6ed9a2",
      okBg: "rgba(110, 217, 162, 0.14)",
      err: "#ff8f99",
      errBg: "rgba(255, 143, 153, 0.14)",
      warn: "#f0c14a",
      warnBg: "rgba(240, 193, 74, 0.14)",
    },
  },
};

export const PRESET_IDS = Object.keys(THEME_PRESETS);

export const BACKGROUND_TINTS = {
  light: {
    warm: { bg: "#fbf4e8", bgElev: "#fffaf1", surface: "#fffdf7", border: "#d8c6ac", hero: "#f3e5ce", heroEnd: "#fbf3e4", heroBorder: "#dcc4a1" },
    cool: { bg: "#eaf5fc", bgElev: "#f6fbff", surface: "#fafdff", border: "#b8d3e5", hero: "#d8ebf8", heroEnd: "#ebf5fc", heroBorder: "#b4d2e8" },
  },
  dark: {
    warm: { bg: "#211914", bgElev: "#2b201a", surface: "#362820", border: "#5b4436", hero: "#38271e", heroEnd: "#443025", heroBorder: "#644939" },
    cool: { bg: "#101d29", bgElev: "#162636", surface: "#1f3346", border: "#344e65", hero: "#193045", heroEnd: "#203a52", heroBorder: "#345470" },
  },
};

export const APPEARANCE_KEY = "qb-appearance-v1";
export const LEGACY_THEME_KEY = "qb-theme";

export const DEFAULT_PREFERENCES = {
  theme: "light",
  preset: "lavender",
  accent: THEME_PRESETS.lavender.light.accent,
  size: "medium",
  view: "list",
  background: "neutral",
  font: "default",
  density: "comfortable",
  contrast: "standard",
  motion: "normal",
  customEnabled: false,
  customBg: "",
  customSurface: "",
  customText: "",
};

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isValidHex(value) {
  return typeof value === "string" && HEX_RE.test(value.trim());
}

function normalizeHex(value, fallback = "") {
  return isValidHex(value) ? value.trim().toLowerCase() : fallback;
}

export function cleanPreferences(raw = {}) {
  const input = raw && typeof raw === "object" ? raw : {};
  const preset = PRESET_IDS.includes(input.preset) ? input.preset : DEFAULT_PREFERENCES.preset;
  const presetAccent = THEME_PRESETS[preset].light.accent;
  return {
    theme: ["light", "dark", "system"].includes(input.theme) ? input.theme : DEFAULT_PREFERENCES.theme,
    preset,
    accent: normalizeHex(input.accent, presetAccent),
    size: ["small", "medium", "large", "extra"].includes(input.size) ? input.size : DEFAULT_PREFERENCES.size,
    view: ["grid", "list"].includes(input.view) ? input.view : DEFAULT_PREFERENCES.view,
    background: ["neutral", "warm", "cool"].includes(input.background) ? input.background : DEFAULT_PREFERENCES.background,
    font: ["default", "system", "serif", "monospace"].includes(input.font) ? input.font : DEFAULT_PREFERENCES.font,
    density: ["compact", "comfortable", "spacious"].includes(input.density) ? input.density : DEFAULT_PREFERENCES.density,
    contrast: ["standard", "high"].includes(input.contrast) ? input.contrast : DEFAULT_PREFERENCES.contrast,
    motion: ["normal", "reduced"].includes(input.motion) ? input.motion : DEFAULT_PREFERENCES.motion,
    customEnabled: Boolean(input.customEnabled),
    customBg: normalizeHex(input.customBg, ""),
    customSurface: normalizeHex(input.customSurface, ""),
    customText: normalizeHex(input.customText, ""),
  };
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex(rgb) {
  return "#" + rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0")).join("");
}

export function mixHex(hexA, hexB, weightB = 0.5) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex([
    a[0] + (b[0] - a[0]) * w,
    a[1] + (b[1] - a[1]) * w,
    a[2] + (b[2] - a[2]) * w,
  ]);
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((x) => {
    const v = x / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const a = luminance(hexA);
  const b = luminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function readableOn(hex, bgHex, minRatio = 4.5) {
  if (!isValidHex(hex) || !isValidHex(bgHex)) return hex;
  if (contrastRatio(hex, bgHex) >= minRatio) return hex.toLowerCase();
  const darkBg = luminance(bgHex) < 0.35;
  const target = darkBg ? "#ffffff" : "#101010";
  let current = hex.toLowerCase();
  for (let i = 0; i < 28; i++) {
    current = mixHex(current, target, 0.12);
    if (contrastRatio(current, bgHex) >= minRatio) return current;
  }
  return target;
}

export function bestInk(bgHex) {
  const white = "#ffffff";
  const dark = "#111827";
  return contrastRatio(white, bgHex) >= contrastRatio(dark, bgHex) ? white : dark;
}

export function resolveThemeTokens(rawPrefs = DEFAULT_PREFERENCES, systemPrefersDark = false) {
  const prefs = cleanPreferences(rawPrefs);
  const mode = prefs.theme === "dark" || (prefs.theme === "system" && systemPrefersDark) ? "dark" : "light";
  const dark = mode === "dark";
  const presetObj = THEME_PRESETS[prefs.preset] || THEME_PRESETS.lavender;
  const base = { ...presetObj[mode] };

  if (prefs.background !== "neutral" && BACKGROUND_TINTS[mode][prefs.background]) {
    Object.assign(base, BACKGROUND_TINTS[mode][prefs.background]);
  }

  const presetMatchesAccent = prefs.accent === presetObj.light.accent.toLowerCase();
  const rawAccent = presetMatchesAccent ? presetObj[mode].accent : prefs.accent;

  if (prefs.customEnabled) {
    if (prefs.customBg) {
      base.bg = prefs.customBg;
      base.bgElev = mixHex(prefs.customBg, dark ? "#ffffff" : "#ffffff", dark ? 0.06 : 0.65);
      base.hero = mixHex(prefs.customBg, rawAccent, dark ? 0.2 : 0.14);
      base.heroEnd = mixHex(prefs.customBg, rawAccent, dark ? 0.12 : 0.08);
      base.heroBorder = mixHex(prefs.customBg, rawAccent, dark ? 0.42 : 0.32);
      base.border = mixHex(prefs.customBg, dark ? "#ffffff" : "#000000", dark ? 0.2 : 0.16);
    }
    if (prefs.customSurface) {
      base.surface = prefs.customSurface;
      base.bgElev = prefs.customSurface;
    }
    if (prefs.customText) {
      base.text = prefs.customText;
      base.heroText = prefs.customText;
      base.muted = mixHex(prefs.customText, base.bg, 0.34);
      base.heroMuted = mixHex(prefs.customText, base.hero, 0.28);
    }
  }

  if (prefs.contrast === "high") {
    base.text = dark ? "#ffffff" : "#0a0a0a";
    base.heroText = base.text;
    base.muted = dark ? "#f0eff7" : "#222222";
    base.heroMuted = base.muted;
    base.border = dark ? "#b8b8cc" : "#444444";
    base.hoverBorder = dark ? "#ffffff" : "#111111";
    base.heroBorder = base.border;
  }

  const text = readableOn(base.text, base.surface, prefs.contrast === "high" ? 7 : 4.5);
  const accent = readableOn(rawAccent, base.surface, prefs.contrast === "high" ? 5.2 : 4.5);
  const accentInk = bestInk(accent);
  const accentHover = dark ? mixHex(accent, "#ffffff", 0.16) : mixHex(accent, "#000000", 0.14);
  const accentSoft = accent + (dark ? "2e" : "1c");
  const accentSoftStrong = accent + (dark ? "47" : "2e");
  const accentBorder = accent + (dark ? "99" : "7a");
  const answeredBg = mixHex(base.surface, accent, dark ? 0.22 : 0.12);
  const chipCountBg = mixHex(base.surface, accent, dark ? 0.2 : 0.14);
  const focusShadow = `0 0 0 3px ${accent}${dark ? "88" : "55"}`;
  const heroBg = prefs.background === "neutral" && !prefs.customEnabled && presetMatchesAccent
    ? base.hero
    : mixHex(base.bg, accent, dark ? 0.22 : 0.13);
  const heroEnd = prefs.background === "neutral" && !prefs.customEnabled && presetMatchesAccent
    ? base.heroEnd
    : mixHex(base.bg, accent, dark ? 0.14 : 0.06);
  const heroBorder = prefs.background === "neutral" && !prefs.customEnabled && presetMatchesAccent
    ? base.heroBorder
    : mixHex(base.border, accent, dark ? 0.45 : 0.32);
  const heroText = readableOn(base.heroText, heroBg, 4.5);
  const heroMuted = readableOn(base.heroMuted, heroBg, 4.5);
  const heroAccent = readableOn(accent, heroBg, 4.5);

  const tokens = {
    "--bg": base.bg,
    "--bg-elev": base.bgElev,
    "--surface": base.surface,
    "--border": base.border,
    "--hover-border": base.hoverBorder,
    "--text": text,
    "--muted": readableOn(base.muted, base.surface, 4.5),
    "--accent": accent,
    "--accent-strong": accent,
    "--accent-hover": accentHover,
    "--accent-ink": accentInk,
    "--accent-soft": accentSoft,
    "--accent-soft-strong": accentSoftStrong,
    "--accent-border": accentBorder,
    "--focus-shadow": focusShadow,
    "--answered-bg": answeredBg,
    "--chip-count-bg": chipCountBg,
    "--chip-count-text": text,
    "--hero-bg": heroBg,
    "--hero-end": heroEnd,
    "--hero-border": heroBorder,
    "--hero-text": heroText,
    "--hero-muted": heroMuted,
    "--hero-accent": heroAccent,
    "--ok": readableOn(base.ok, base.surface, 4.5),
    "--ok-bg": base.okBg,
    "--err": readableOn(base.err, base.surface, 4.5),
    "--err-bg": base.errBg,
    "--warn": readableOn(base.warn, base.surface, 4.5),
    "--warn-bg": base.warnBg,
    "--shadow": dark ? "0 10px 30px rgba(0, 0, 0, 0.38)" : "0 3px 12px rgba(32, 24, 52, 0.07)",
  };

  return {
    mode,
    prefs,
    tokens,
    metaThemeColor: base.bg,
    contrast: {
      textOnBg: Number(contrastRatio(text, base.bg).toFixed(2)),
      textOnSurface: Number(contrastRatio(text, base.surface).toFixed(2)),
      accentOnSurface: Number(contrastRatio(accent, base.surface).toFixed(2)),
      inkOnAccent: Number(contrastRatio(accentInk, accent).toFixed(2)),
    },
  };
}

export function applyThemeTokens(root, rawPrefs, systemPrefersDark = false, doc = globalThis.document) {
  const resolved = resolveThemeTokens(rawPrefs, systemPrefersDark);
  const { mode, prefs, tokens, metaThemeColor } = resolved;
  root.dataset.theme = mode;
  root.dataset.preset = prefs.preset;
  root.dataset.textSize = prefs.size;
  root.dataset.quizView = prefs.view;
  root.dataset.background = prefs.background;
  root.dataset.font = prefs.font;
  root.dataset.density = prefs.density;
  root.dataset.contrast = prefs.contrast;
  root.dataset.motion = prefs.motion;
  root.style.colorScheme = mode;
  for (const [prop, val] of Object.entries(tokens)) {
    root.style.setProperty(prop, val);
  }
  const meta = doc?.querySelector?.('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", metaThemeColor);
  return resolved;
}

export function tokensToCssDeclarations(tokens) {
  return Object.entries(tokens).map(([k, v]) => `${k}: ${v};`).join(" ");
}

export function getSharedThemeCss() {
  return `
html[data-text-size="small"] { font-size: 14px; }
html[data-text-size="medium"] { font-size: 16px; }
html[data-text-size="large"] { font-size: 18px; }
html[data-text-size="extra"] { font-size: 20px; }
html[data-text-size] body { font-size: 1rem; }
html[data-font="system"] { --font: system-ui, -apple-system, "Segoe UI", sans-serif; }
html[data-font="serif"] { --font: Georgia, "Times New Roman", serif; }
html[data-font="monospace"] { --font: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
html[data-font="system"] body,
html[data-font="serif"] body,
html[data-font="monospace"] body { font-family: var(--font); }
html[data-font]:not([data-font="default"]) button,
html[data-font]:not([data-font="default"]) input,
html[data-font]:not([data-font="default"]) select,
html[data-font]:not([data-font="default"]) textarea { font-family: inherit; }
html[data-density="compact"] .quiz-entry,
html[data-density="compact"] .question-card,
html[data-density="compact"] .study-card,
html[data-density="compact"] .study-article { padding: .6rem .75rem; }
html[data-density="spacious"] .quiz-entry,
html[data-density="spacious"] .question-card,
html[data-density="spacious"] .study-card,
html[data-density="spacious"] .study-article { padding: 1.5rem 1.75rem; }
html[data-density="compact"] .bank-list,
html[data-density="compact"] .folder-quizzes,
html[data-density="compact"] .question-list { gap: .45rem; }
html[data-density="spacious"] .bank-list,
html[data-density="spacious"] .folder-quizzes,
html[data-density="spacious"] .question-list { gap: 1.35rem; }
html[data-motion="reduced"] *,
html[data-motion="reduced"] *::before,
html[data-motion="reduced"] *::after {
  animation-duration: .01ms !important;
  transition-duration: .01ms !important;
  scroll-behavior: auto !important;
}
html[data-theme="dark"] select,
html[data-theme="dark"] option { background-color: var(--surface); color: var(--text); }
html[data-theme="light"] select,
html[data-theme="light"] option { background-color: var(--surface); color: var(--text); }
`;
}

/**
 * Returns a tiny self-contained runtime snippet for offline HTML exports so
 * saved/exported preferences apply immediately and can be changed offline.
 */
export function getOfflineThemeRuntimeData(rawPrefs = DEFAULT_PREFERENCES) {
  const cleaned = cleanPreferences(rawPrefs);
  return {
    defaults: cleaned,
    presets: THEME_PRESETS,
    tints: BACKGROUND_TINTS,
  };
}

/**
 * Self-contained inline browser script (no imports) that mirrors applyThemeTokens
 * for offline Quiz HTML and offline Study Hub HTML exports.
 */
export function getOfflineThemeScriptSource(storageKey) {
  return `(function () {
  var KEY = ${JSON.stringify(storageKey)};
  var DATA = JSON.parse(document.getElementById("offline-theme-config").textContent);
  var PRESETS = DATA.presets;
  var TINTS = DATA.tints;
  var DEFAULTS = DATA.defaults;
  var HEX = /^#[0-9a-f]{6}$/i;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : { matches: false, addEventListener: function () {} };

  function cleanHex(v, fb) { return typeof v === "string" && HEX.test(v.trim()) ? v.trim().toLowerCase() : fb; }
  function clean(raw) {
    var p = raw && typeof raw === "object" ? raw : {};
    var preset = PRESETS[p.preset] ? p.preset : DEFAULTS.preset;
    return {
      theme: ["light", "dark", "system"].indexOf(p.theme) >= 0 ? p.theme : DEFAULTS.theme,
      preset: preset,
      accent: cleanHex(p.accent, PRESETS[preset].light.accent),
      size: ["small", "medium", "large", "extra"].indexOf(p.size) >= 0 ? p.size : DEFAULTS.size,
      background: ["neutral", "warm", "cool"].indexOf(p.background) >= 0 ? p.background : DEFAULTS.background,
      font: ["default", "system", "serif", "monospace"].indexOf(p.font) >= 0 ? p.font : DEFAULTS.font,
      density: ["compact", "comfortable", "spacious"].indexOf(p.density) >= 0 ? p.density : DEFAULTS.density,
      contrast: ["standard", "high"].indexOf(p.contrast) >= 0 ? p.contrast : DEFAULTS.contrast,
      motion: ["normal", "reduced"].indexOf(p.motion) >= 0 ? p.motion : DEFAULTS.motion,
      customEnabled: Boolean(p.customEnabled),
      customBg: cleanHex(p.customBg, ""),
      customSurface: cleanHex(p.customSurface, ""),
      customText: cleanHex(p.customText, "")
    };
  }
  function hexRgb(h) { h = h.replace("#", ""); return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
  function rgbHex(a) { return "#" + a.map(function (c) { return Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0"); }).join(""); }
  function mix(a, b, w) {
    var x = hexRgb(a), y = hexRgb(b);
    return rgbHex([x[0] + (y[0]-x[0])*w, x[1] + (y[1]-x[1])*w, x[2] + (y[2]-x[2])*w]);
  }
  function lum(h) {
    var c = hexRgb(h).map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x,y) + 0.05) / (Math.min(x,y) + 0.05); }
  function readable(h, bg, min) {
    if (!HEX.test(h) || !HEX.test(bg)) return h;
    if (ratio(h, bg) >= min) return h.toLowerCase();
    var target = lum(bg) < 0.35 ? "#ffffff" : "#101010";
    var cur = h.toLowerCase();
    for (var i = 0; i < 28; i++) { cur = mix(cur, target, 0.12); if (ratio(cur, bg) >= min) return cur; }
    return target;
  }
  function bestInk(bg) { return ratio("#ffffff", bg) >= ratio("#111827", bg) ? "#ffffff" : "#111827"; }
  function load() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved) return clean(JSON.parse(saved));
    } catch (e) {}
    return clean(DEFAULTS);
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }

  var prefs = load();
  function apply() {
    var dark = prefs.theme === "dark" || (prefs.theme === "system" && media.matches);
    var mode = dark ? "dark" : "light";
    var pObj = PRESETS[prefs.preset] || PRESETS.lavender;
    var base = Object.assign({}, pObj[mode]);
    if (prefs.background !== "neutral" && TINTS[mode][prefs.background]) Object.assign(base, TINTS[mode][prefs.background]);
    var matchesPreset = prefs.accent === pObj.light.accent.toLowerCase();
    var rawAccent = matchesPreset ? pObj[mode].accent : prefs.accent;
    if (prefs.customEnabled) {
      if (prefs.customBg) {
        base.bg = prefs.customBg;
        base.bgElev = mix(prefs.customBg, "#ffffff", dark ? 0.06 : 0.65);
        base.hero = mix(prefs.customBg, rawAccent, dark ? 0.2 : 0.14);
        base.heroEnd = mix(prefs.customBg, rawAccent, dark ? 0.12 : 0.08);
        base.heroBorder = mix(prefs.customBg, rawAccent, dark ? 0.42 : 0.32);
        base.border = mix(prefs.customBg, dark ? "#ffffff" : "#000000", dark ? 0.2 : 0.16);
      }
      if (prefs.customSurface) { base.surface = prefs.customSurface; base.bgElev = prefs.customSurface; }
      if (prefs.customText) {
        base.text = prefs.customText; base.heroText = prefs.customText;
        base.muted = mix(prefs.customText, base.bg, 0.34);
        base.heroMuted = mix(prefs.customText, base.hero, 0.28);
      }
    }
    if (prefs.contrast === "high") {
      base.text = dark ? "#ffffff" : "#0a0a0a";
      base.heroText = base.text;
      base.muted = dark ? "#f0eff7" : "#222222";
      base.heroMuted = base.muted;
      base.border = dark ? "#b8b8cc" : "#444444";
      base.hoverBorder = dark ? "#ffffff" : "#111111";
      base.heroBorder = base.border;
    }
    var text = readable(base.text, base.surface, prefs.contrast === "high" ? 7 : 4.5);
    var accent = readable(rawAccent, base.surface, prefs.contrast === "high" ? 5.2 : 4.5);
    var ink = bestInk(accent);
    var heroBg = prefs.background === "neutral" && !prefs.customEnabled && matchesPreset ? base.hero : mix(base.bg, accent, dark ? 0.22 : 0.13);
    var heroEnd = prefs.background === "neutral" && !prefs.customEnabled && matchesPreset ? base.heroEnd : mix(base.bg, accent, dark ? 0.14 : 0.06);
    var heroBorder = prefs.background === "neutral" && !prefs.customEnabled && matchesPreset ? base.heroBorder : mix(base.border, accent, dark ? 0.45 : 0.32);
    var root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.preset = prefs.preset;
    root.dataset.textSize = prefs.size;
    root.dataset.background = prefs.background;
    root.dataset.font = prefs.font;
    root.dataset.density = prefs.density;
    root.dataset.contrast = prefs.contrast;
    root.dataset.motion = prefs.motion;
    root.style.colorScheme = mode;
    var map = {
      "--bg": base.bg, "--bg-elev": base.bgElev, "--surface": base.surface, "--border": base.border,
      "--hover-border": base.hoverBorder, "--text": text, "--muted": readable(base.muted, base.surface, 4.5),
      "--accent": accent, "--accent-strong": accent,
      "--accent-hover": dark ? mix(accent, "#ffffff", 0.16) : mix(accent, "#000000", 0.14),
      "--accent-ink": ink, "--accent-soft": accent + (dark ? "2e" : "1c"),
      "--accent-soft-strong": accent + (dark ? "47" : "2e"),
      "--accent-border": accent + (dark ? "99" : "7a"),
      "--focus-shadow": "0 0 0 3px " + accent + (dark ? "88" : "55"),
      "--answered-bg": mix(base.surface, accent, dark ? 0.22 : 0.12),
      "--chip-count-bg": mix(base.surface, accent, dark ? 0.2 : 0.14),
      "--chip-count-text": text,
      "--hero-bg": heroBg, "--hero-end": heroEnd, "--hero-border": heroBorder,
      "--hero-text": readable(base.heroText, heroBg, 4.5),
      "--hero-muted": readable(base.heroMuted, heroBg, 4.5),
      "--hero-accent": readable(accent, heroBg, 4.5),
      "--ok": readable(base.ok, base.surface, 4.5), "--ok-bg": base.okBg,
      "--err": readable(base.err, base.surface, 4.5), "--err-bg": base.errBg,
      "--warn": readable(base.warn, base.surface, 4.5), "--warn-bg": base.warnBg
    };
    Object.keys(map).forEach(function (k) { root.style.setProperty(k, map[k]); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", base.bg);

    var toggle = document.getElementById("offline-theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.textContent = dark ? "Light mode" : "Dark mode";
      toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    var form = document.getElementById("offline-appearance-form");
    if (form) {
      ["theme", "preset", "accent", "size", "background", "font", "density", "contrast", "motion"].forEach(function (f) {
        if (form.elements[f]) form.elements[f].value = prefs[f];
      });
      if (form.elements.customEnabled) form.elements.customEnabled.checked = prefs.customEnabled;
      if (form.elements.customBg) form.elements.customBg.value = prefs.customBg || base.bg;
      if (form.elements.customSurface) form.elements.customSurface.value = prefs.customSurface || base.surface;
      if (form.elements.customText) form.elements.customText.value = prefs.customText || text;
    }
  }
  function update(next) { prefs = clean(next); save(prefs); apply(); }
  apply();
  if (media.addEventListener) media.addEventListener("change", apply);
  function bind() {
    apply();
    var toggle = document.getElementById("offline-theme-toggle");
    if (toggle) toggle.addEventListener("click", function () {
      var isDark = document.documentElement.dataset.theme === "dark";
      update(Object.assign({}, prefs, { theme: isDark ? "light" : "dark" }));
    });
    var openBtn = document.getElementById("offline-settings-toggle");
    var dialog = document.getElementById("offline-appearance-dialog");
    var form = document.getElementById("offline-appearance-form");
    if (openBtn && dialog && form) {
      openBtn.addEventListener("click", function () { apply(); if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", ""); });
      var closeBtn = dialog.querySelector("[data-close]");
      if (closeBtn) closeBtn.addEventListener("click", function () { if (dialog.close) dialog.close(); else dialog.removeAttribute("open"); });
      var resetBtn = dialog.querySelector("[data-reset]");
      if (resetBtn) resetBtn.addEventListener("click", function () { update(DEFAULTS); });
      dialog.addEventListener("click", function (e) { if (e.target === dialog && dialog.close) dialog.close(); });
      form.addEventListener("submit", function (e) { e.preventDefault(); });
      function readForm(e) {
        var next = Object.assign({}, prefs, {
          theme: form.elements.theme.value,
          preset: form.elements.preset.value,
          accent: form.elements.accent.value,
          size: form.elements.size.value,
          background: form.elements.background.value,
          font: form.elements.font.value,
          density: form.elements.density.value,
          contrast: form.elements.contrast.value,
          motion: form.elements.motion.value,
          customEnabled: Boolean(form.elements.customEnabled && form.elements.customEnabled.checked),
          customBg: form.elements.customBg ? form.elements.customBg.value : "",
          customSurface: form.elements.customSurface ? form.elements.customSurface.value : "",
          customText: form.elements.customText ? form.elements.customText.value : ""
        });
        if (e && e.target && e.target.name === "preset") {
          next.accent = PRESETS[next.preset].light.accent;
          next.customEnabled = false;
          next.customBg = "";
          next.customSurface = "";
          next.customText = "";
        }
        update(next);
      }
      form.addEventListener("input", readForm);
      form.addEventListener("change", readForm);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();`;
}
