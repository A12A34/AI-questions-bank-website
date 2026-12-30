import {
  APPEARANCE_KEY,
  DEFAULT_PREFERENCES,
  LEGACY_THEME_KEY,
  PRESET_IDS,
  THEME_PRESETS,
  applyThemeTokens,
  cleanPreferences,
  isValidHex,
} from "./theme-tokens.mjs?v=1";

const ACCENT_PRESETS = ["#6041aa", "#175bb5", "#0d7452", "#a3471f", "#a62f6d", "#0f766e", "#4338ca"];
const media = window.matchMedia("(prefers-color-scheme: dark)");

let prefs = { ...DEFAULT_PREFERENCES };
let changed = () => {};
let scope = "";
let dialogRef = null;

function readLocal() {
  try {
    const stored = localStorage.getItem(APPEARANCE_KEY + scope) || (scope ? localStorage.getItem(APPEARANCE_KEY) : null);
    if (stored) return cleanPreferences(JSON.parse(stored));
    return cleanPreferences({ theme: localStorage.getItem(LEGACY_THEME_KEY) });
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function saveLocal(resolvedMode) {
  try {
    localStorage.setItem(APPEARANCE_KEY + scope, JSON.stringify(prefs));
    if (resolvedMode) localStorage.setItem(LEGACY_THEME_KEY, resolvedMode);
  } catch {
    // Ignore storage errors (private browsing / quota).
  }
}

function syncQuickToggle(mode) {
  const btn = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-toggle-icon");
  const label = document.getElementById("theme-toggle-label");
  if (!btn) return;
  const dark = mode === "dark";
  btn.setAttribute("aria-pressed", String(dark));
  btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  if (icon) icon.textContent = dark ? "☀" : "☾";
  if (label) label.textContent = dark ? "Light" : "Dark";
}

function syncDialogUi(resolved) {
  const form = document.getElementById("appearance-form");
  if (!form) return;
  const { mode, tokens, contrast } = resolved;

  for (const field of ["theme", "size", "background", "font", "density", "contrast", "motion", "view"]) {
    if (form.elements[field]) form.elements[field].value = prefs[field];
  }
  if (form.elements.accent) form.elements.accent.value = prefs.accent;
  const hexInput = form.elements.accentHex;
  if (hexInput && document.activeElement !== hexInput) hexInput.value = prefs.accent;

  if (form.elements.customEnabled) form.elements.customEnabled.checked = prefs.customEnabled;
  if (form.elements.customBg) form.elements.customBg.value = prefs.customBg || tokens["--bg"];
  if (form.elements.customSurface) form.elements.customSurface.value = prefs.customSurface || tokens["--surface"];
  if (form.elements.customText) form.elements.customText.value = prefs.customText || tokens["--text"];

  const customGrid = form.querySelector(".custom-color-grid");
  if (customGrid) customGrid.hidden = !prefs.customEnabled;

  form.querySelectorAll("[data-preset-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.presetChoice === prefs.preset));
    const chip = btn.querySelector(".preset-chip");
    const presetObj = THEME_PRESETS[btn.dataset.presetChoice];
    if (chip && presetObj) {
      const p = presetObj[mode];
      chip.children[0].style.background = p.bg;
      chip.children[1].style.background = p.surface;
      chip.children[2].style.background = p.accent;
    }
  });

  form.querySelectorAll("[data-accent-swatch]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.accentSwatch.toLowerCase() === prefs.accent.toLowerCase()));
  });

  const badge = document.getElementById("appearance-contrast-badge");
  if (badge) {
    badge.textContent = `Text ${contrast.textOnSurface}:1 · Button ${contrast.inkOnAccent}:1`;
  }
}

function apply() {
  const resolved = applyThemeTokens(document.documentElement, prefs, media.matches, document);
  syncQuickToggle(resolved.mode);
  document.querySelectorAll("[data-view-choice]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.viewChoice === prefs.view));
  });
  syncDialogUi(resolved);
  return resolved;
}

export function getPreferences() {
  return { ...prefs };
}

export function setPreferences(value, notify = true) {
  prefs = cleanPreferences(value);
  const resolved = apply();
  saveLocal(resolved.mode);
  if (notify) changed({ ...prefs });
}

export function restorePreferences(value, userId = null) {
  scope = userId ? ":user:" + userId : "";
  if (value) {
    setPreferences(value, false);
  } else {
    prefs = readLocal();
    const resolved = apply();
    saveLocal(resolved.mode);
  }
}

function buildDialog() {
  const dialog = document.createElement("dialog");
  dialog.id = "appearance-dialog";
  dialog.className = "appearance-dialog";
  dialog.setAttribute("aria-labelledby", "appearance-title");

  const presetButtons = PRESET_IDS.map((id) => {
    const p = THEME_PRESETS[id];
    return `<button type="button" class="preset-card" data-preset-choice="${id}" aria-pressed="false">
      <span class="preset-chip" aria-hidden="true">
        <span style="background:${p.light.bg}"></span>
        <span style="background:${p.light.surface}"></span>
        <span style="background:${p.light.accent}"></span>
      </span>
      <span>${p.label}</span>
    </button>`;
  }).join("");

  const swatches = ACCENT_PRESETS.map(
    (color) =>
      `<button type="button" class="accent-swatch" data-accent-swatch="${color}" style="background:${color}" aria-label="Use accent ${color}" aria-pressed="false"></button>`
  ).join("");

  dialog.innerHTML = `<form id="appearance-form" class="appearance-form" novalidate>
    <header class="appearance-header">
      <h2 id="appearance-title">Appearance settings</h2>
      <button type="button" data-close class="btn btn-ghost">Close</button>
    </header>

    <div class="appearance-body">
      <div class="appearance-preview" aria-label="Live theme preview">
        <div class="appearance-preview-top">
          <span class="appearance-preview-title">Live preview</span>
          <span id="appearance-contrast-badge" class="appearance-contrast-badge" aria-live="polite"></span>
        </div>
        <p class="appearance-preview-sub">Changes apply here and carry into downloaded offline quizzes &amp; lessons.</p>
        <div class="appearance-preview-actions">
          <span class="appearance-preview-btn is-primary">Primary button</span>
          <span class="appearance-preview-btn is-secondary">Secondary</span>
        </div>
      </div>

      <div class="appearance-section">
        <span class="appearance-section-label">Theme preset</span>
        <div class="preset-grid" role="group" aria-label="Theme presets">${presetButtons}</div>
      </div>

      <div class="appearance-section">
        <span class="appearance-section-label">Accent color</span>
        <div class="accent-row">
          <div class="color-picker-wrap">
            <input type="color" name="accent" aria-label="Pick accent color" />
            <input type="text" name="accentHex" class="accent-hex-input" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Accent hex color" placeholder="#6041aa" />
          </div>
          <div class="accent-presets" role="group" aria-label="Accent presets">${swatches}</div>
        </div>
      </div>

      <div class="appearance-grid">
        <label>Mode
          <select name="theme">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </label>
        <label>Background tint
          <select name="background">
            <option value="neutral">Neutral</option>
            <option value="warm">Warm</option>
            <option value="cool">Cool</option>
          </select>
        </label>
        <label>Text size
          <select name="size">
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="extra">Extra Large</option>
          </select>
        </label>
        <label>Font
          <select name="font">
            <option value="default">Default</option>
            <option value="system">System</option>
            <option value="serif">Serif</option>
            <option value="monospace">Monospace</option>
          </select>
        </label>
        <label>Density
          <select name="density">
            <option value="compact">Compact</option>
            <option value="comfortable">Comfortable</option>
            <option value="spacious">Spacious</option>
          </select>
        </label>
        <label>Contrast
          <select name="contrast">
            <option value="standard">Standard</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>Motion
          <select name="motion">
            <option value="normal">Normal</option>
            <option value="reduced">Reduced</option>
          </select>
        </label>
        <label>Folder layout
          <select name="view">
            <option value="list">List</option>
            <option value="grid">Grid</option>
          </select>
        </label>
      </div>

      <details class="custom-colors-panel">
        <summary>Custom surface &amp; text colors</summary>
        <div class="custom-colors-body">
          <label class="custom-colors-toggle">
            <input type="checkbox" name="customEnabled" />
            Enable custom color overrides
          </label>
          <div class="custom-color-grid">
            <div class="custom-color-field">
              <span>Background</span>
              <input type="color" name="customBg" aria-label="Custom background color" />
            </div>
            <div class="custom-color-field">
              <span>Card surface</span>
              <input type="color" name="customSurface" aria-label="Custom card surface color" />
            </div>
            <div class="custom-color-field">
              <span>Text</span>
              <input type="color" name="customText" aria-label="Custom text color" />
            </div>
          </div>
        </div>
      </details>
    </div>

    <footer class="appearance-footer">
      <p class="appearance-note">Saved automatically &amp; used in offline exports.</p>
      <button type="button" data-reset class="btn btn-secondary">Reset defaults</button>
    </footer>
  </form>`;

  return dialog;
}

export function initPreferences(onChange) {
  changed = typeof onChange === "function" ? onChange : () => {};
  prefs = readLocal();

  // Keep quick Light/Dark toggle & add Settings button right beside it.
  const quickToggle = document.getElementById("theme-toggle");
  if (quickToggle) {
    quickToggle.addEventListener("click", () => {
      const currentlyDark = document.documentElement.dataset.theme === "dark";
      setPreferences({ ...prefs, theme: currentlyDark ? "light" : "dark" });
    });
    if (!document.getElementById("appearance-open")) {
      const settingsBtn = document.createElement("button");
      settingsBtn.type = "button";
      settingsBtn.id = "appearance-open";
      settingsBtn.className = "btn btn-ghost";
      settingsBtn.textContent = "Settings";
      settingsBtn.setAttribute("aria-haspopup", "dialog");
      settingsBtn.setAttribute("aria-label", "Open appearance settings");
      quickToggle.after(settingsBtn);
      settingsBtn.addEventListener("click", () => {
        apply();
        dialogRef?.showModal();
      });
    }
  }

  dialogRef = buildDialog();
  document.body.append(dialogRef);
  const form = dialogRef.querySelector("#appearance-form");

  dialogRef.querySelector("[data-close]").addEventListener("click", () => dialogRef.close());
  dialogRef.querySelector("[data-reset]").addEventListener("click", () => setPreferences({ ...DEFAULT_PREFERENCES }));
  dialogRef.addEventListener("click", (event) => {
    if (event.target === dialogRef) dialogRef.close();
  });

  form.querySelectorAll("[data-preset-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const presetId = btn.dataset.presetChoice;
      const presetAccent = THEME_PRESETS[presetId]?.light?.accent || DEFAULT_PREFERENCES.accent;
      setPreferences({ ...prefs, preset: presetId, accent: presetAccent, customEnabled: false, customBg: "", customSurface: "", customText: "" });
    });
  });

  form.querySelectorAll("[data-accent-swatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setPreferences({ ...prefs, accent: btn.dataset.accentSwatch });
    });
  });

  form.elements.accent.addEventListener("input", (event) => {
    const val = event.target.value;
    if (isValidHex(val)) setPreferences({ ...prefs, accent: val });
  });

  form.elements.accentHex.addEventListener("input", (event) => {
    const val = event.target.value.trim();
    if (isValidHex(val)) setPreferences({ ...prefs, accent: val });
  });

  form.elements.customEnabled.addEventListener("change", (event) => {
    const enabled = event.target.checked;
    setPreferences({
      ...prefs,
      customEnabled: enabled,
      customBg: enabled ? form.elements.customBg.value : "",
      customSurface: enabled ? form.elements.customSurface.value : "",
      customText: enabled ? form.elements.customText.value : "",
    });
  });

  for (const field of ["customBg", "customSurface", "customText"]) {
    form.elements[field].addEventListener("input", (event) => {
      const val = event.target.value;
      if (isValidHex(val)) setPreferences({ ...prefs, customEnabled: true, [field]: val });
    });
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", (event) => {
    const target = event.target;
    if (!target?.name || ["accent", "accentHex", "customEnabled", "customBg", "customSurface", "customText"].includes(target.name)) return;
    setPreferences({ ...prefs, [target.name]: target.value });
  });

  document.querySelectorAll("[data-view-choice]").forEach((b) => {
    b.addEventListener("click", () => setPreferences({ ...prefs, view: b.dataset.viewChoice }));
  });

  media.addEventListener("change", apply);
  apply();
}
