/**
 * offline-export.js
 * Generates and downloads a self-contained, standalone offline HTML quiz.
 * Completely standalone: zero server, zero build step, zero external dependencies required.
 */

import {
  PRESET_IDS,
  THEME_PRESETS,
  getOfflineThemeRuntimeData,
  getOfflineThemeScriptSource,
  getSharedThemeCss,
  resolveThemeTokens,
  tokensToCssDeclarations,
} from "./theme-tokens.mjs";

// ─── Serialization & Escaping Helpers ────────────────────────────────────────

/**
 * Escapes characters for safe embedding in HTML text and attributes.
 * @param {*} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Safely serializes data for embedding inside a <script type="application/json"> tag.
 * Replaces closing script tags and Unicode line terminators to prevent XSS / syntax breaks.
 * @param {*} data
 * @returns {string}
 */
function serializeJsonForScript(data) {
  return JSON.stringify(data ?? { title: "Question Bank", questions: [] })
    .replace(/<\/script/gi, "<\\/script")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

// ─── Offline CSS Styles ──────────────────────────────────────────────────────

/**
 * Generates the full CSS stylesheet for the offline quiz.
 * Features dark mode, responsive layout with jump navigation sidebar,
 * smooth animations, accessibility outlines, and Arabic / RTL support.
 * @returns {string}
 */
function getOfflineStyles() {
  return `
    :root {
      --bg: #0e1117;
      --bg-elev: #161b24;
      --surface: #1c2330;
      --border: #2c3545;
      --text: #f2f5fa;
      --muted: #9aa6b8;
      --accent: #6ea8fe;
      --accent-strong: #4d8dff;
      --ok: #3dd68c;
      --ok-bg: rgba(61, 214, 140, 0.12);
      --err: #ff7b7b;
      --err-bg: rgba(255, 123, 123, 0.12);
      --warn: #f0c14a;
      --warn-bg: rgba(240, 193, 74, 0.12);
      --radius: 14px;
      --font: "IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
      --font-ar: "Noto Sans Arabic", "IBM Plex Sans", "Segoe UI", sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      --shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    [hidden] {
      display: none !important;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font);
      font-size: 17px;
      line-height: 1.6;
      min-height: 100vh;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .app {
      width: min(100% - 2rem, 1600px);
      max-width: none;
      margin: 0 auto;
      padding: 1.5rem 1.25rem 4rem;
    }

    /* Top bar */
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    .brand-mark {
      width: 0.8rem;
      height: 0.8rem;
      border-radius: 50%;
      background: var(--accent);
    }

    .tagline {
      margin: 0;
      color: var(--muted);
      font-size: 0.88rem;
    }

    /* Quiz Header */
    .quiz-header {
      margin-bottom: 1.5rem;
    }

    .quiz-title {
      font-size: 1.45rem;
      margin: 0 0 0.5rem;
      font-weight: 700;
      word-break: break-word;
    }

    .meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem 1.2rem;
      margin-bottom: 1rem;
    }

    .progress, .score-banner {
      margin: 0;
      font-size: 0.94rem;
    }

    .progress {
      color: var(--muted);
    }

    .score-banner {
      color: var(--ok);
      font-weight: 700;
      background: var(--ok-bg);
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      border: 1px solid var(--ok);
    }

    /* Controls Bar */
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1rem;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      padding: 0.75rem 1rem;
      border-radius: var(--radius);
    }

    .segmented {
      display: flex;
      margin: 0;
      padding: 0;
      border: 1px solid var(--border);
      border-radius: 999px;
      overflow: hidden;
      background: var(--bg-elev);
    }

    .segmented label {
      padding: 0.35rem 0.85rem;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.35rem;
      user-select: none;
    }

    .segmented label:has(input:checked) {
      background: var(--accent-strong);
      color: var(--accent-ink, #fff);
    }

    .segmented input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }

    .toggle {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      color: var(--muted);
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      user-select: none;
    }

    .toggle input {
      accent-color: var(--accent);
      width: 1rem;
      height: 1rem;
    }

    .controls-actions {
      margin-inline-start: auto;
    }

    .quiz-header-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.65rem;
      margin-bottom: 0.75rem;
    }

    .quiz-header-row .quiz-title {
      margin: 0;
    }

    .quiz-setup {
      margin-bottom: 1.5rem;
      padding: 1.25rem;
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
    }

    .quiz-setup[hidden] { display: none !important; }

    .setup-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem 1rem;
      margin-bottom: 1.1rem;
      padding-bottom: 0.9rem;
      border-bottom: 1px solid var(--border);
    }

    .setup-header h2 { margin: 0; font-size: 1.2rem; }
    .setup-desc { margin: 0.2rem 0 0; color: var(--muted); font-size: 0.9rem; }

    .setup-grid { display: grid; gap: 1.1rem; }
    .setup-block { display: grid; gap: 0.5rem; }
    .setup-block-header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.35rem 0.75rem; }
    .setup-block-label { font-size: 0.82rem; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
    .setup-hint { color: var(--muted); font-size: 0.84rem; }
    .quiz-setup .segmented { width: fit-content; }

    .quiz-filter-container {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      padding: 0.95rem 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }

    .quiz-filter-container[hidden] { display: none !important; }

    .filter-group {
      display: grid;
      gap: 0.55rem;
    }

    .filter-group[hidden] { display: none !important; }

    .filter-group-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem 0.75rem;
    }

    .filter-label {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .filter-bulk-actions {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .btn-link {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--accent);
      font: inherit;
      font-size: 0.84rem;
      font-weight: 600;
      padding: 0.15rem 0.35rem;
      border-radius: 6px;
      cursor: pointer;
    }

    .btn-link:hover, .btn-link:focus-visible {
      text-decoration: underline;
      background: var(--accent-soft);
      outline: none;
    }

    .bulk-sep { color: var(--muted); font-size: 0.8rem; }

    .filter-buttons {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem 0.55rem;
    }

    .filter-chip {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--bg-elev);
      color: var(--text);
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 500;
      padding: 0.38rem 0.75rem;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s ease-in-out;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      line-height: 1.2;
      user-select: none;
    }

    .filter-chip input[type="checkbox"] {
      accent-color: var(--accent-strong);
      width: 0.95rem;
      height: 0.95rem;
      margin: 0;
      cursor: pointer;
    }

    .filter-chip:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    .filter-chip.is-active {
      background: var(--accent-soft-strong);
      border-color: var(--accent);
      color: var(--text);
      font-weight: 600;
    }

    .filter-chip .chip-count {
      font-size: 0.76rem;
      font-weight: 600;
      opacity: 0.9;
      padding: 0.1rem 0.45rem;
      border-radius: 999px;
      background: var(--chip-count-bg, rgba(0, 0, 0, 0.15));
      color: var(--chip-count-text, var(--muted));
    }

    .filter-chip.is-active .chip-count {
      background: var(--accent-soft-strong);
      color: var(--accent);
    }

    .grouping-options {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.7rem;
    }

    .grouping-card {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.8rem 0.95rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      cursor: pointer;
    }

    .grouping-card:hover { border-color: var(--accent); }
    .grouping-card:has(input:checked) { border-color: var(--accent); background: var(--accent-soft); }
    .grouping-card:has(input:disabled) { opacity: 0.55; cursor: not-allowed; }
    .grouping-card input[type="radio"] { margin-top: 0.25rem; accent-color: var(--accent-strong); flex-shrink: 0; }
    .grouping-card-body { display: grid; gap: 0.18rem; }
    .grouping-card-body strong { font-size: 0.95rem; color: var(--text); }
    .grouping-card-body small { color: var(--muted); font-size: 0.83rem; line-height: 1.4; }

    .shuffle-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.7rem;
    }

    .shuffle-option {
      display: flex;
      align-items: flex-start;
      gap: 0.6rem;
      padding: 0.75rem 0.9rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      cursor: pointer;
    }

    .shuffle-option:hover:not(.is-disabled) { border-color: var(--accent); }
    .shuffle-option:has(input:checked):not(.is-disabled) { border-color: var(--accent-border); background: var(--accent-soft); }
    .shuffle-option.is-disabled { opacity: 0.5; cursor: not-allowed; }
    .shuffle-option input[type="checkbox"] { margin-top: 0.25rem; accent-color: var(--accent-strong); width: 1rem; height: 1rem; flex-shrink: 0; }
    .shuffle-option-body { display: grid; gap: 0.15rem; }
    .shuffle-option-body strong { font-size: 0.93rem; color: var(--text); }
    .shuffle-option-body small { color: var(--muted); font-size: 0.82rem; line-height: 1.38; }

    .setup-summary {
      padding: 0.9rem 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      display: grid;
      gap: 0.55rem;
    }

    .setup-summary-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }
    .setup-summary-title { font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
    .setup-match-count { font-size: 0.92rem; font-weight: 700; color: var(--ok); }
    .setup-match-count.is-empty { color: var(--err); }
    .setup-summary-details { display: flex; flex-wrap: wrap; gap: 0.45rem 0.65rem; font-size: 0.85rem; }
    .summary-pill, .config-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.22rem 0.6rem;
      border-radius: 999px;
      background: var(--bg-elev);
      border: 1px solid var(--border);
      color: var(--muted);
      font-size: 0.82rem;
    }
    .summary-pill strong, .config-pill strong { color: var(--text); font-weight: 600; }
    .setup-warning { margin: 0; color: var(--err); font-size: 0.88rem; font-weight: 600; }
    .setup-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
    .active-config-summary { display: flex; flex-wrap: wrap; gap: 0.4rem 0.5rem; margin-bottom: 1rem; }

    @media (max-width: 900px) {
      .shuffle-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 680px) {
      .grouping-options { grid-template-columns: 1fr; }
    }

    .question-section.is-hidden {
      display: none !important;
    }

    /* Two-column layout with sidebar */
    .quiz-layout {
      display: grid;
      grid-template-columns: 140px minmax(0, 1fr) minmax(260px, 360px);
      grid-template-areas: "jump content reference";
      gap: 1.25rem;
      align-items: start;
    }

    .jump-nav { grid-area: jump; }
    .quiz-content { grid-area: content; }

    .pinned-reference {
      grid-area: reference;
      position: sticky;
      top: 1rem;
      max-height: calc(100vh - 2rem);
      overflow: auto;
      padding: 0.85rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-elev);
      box-shadow: var(--shadow);
    }

    .pinned-reference[hidden] {
      display: none;
    }

    .pinned-reference-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.65rem;
    }

    .pinned-reference-header h2 {
      margin: 0;
      color: var(--accent);
      font-size: 1.05rem;
    }

    .pinned-reference-badge {
      color: var(--muted);
      font-size: 0.72rem;
      text-transform: uppercase;
    }

    .pinned-reference-content {
      display: grid;
      gap: 0.65rem;
    }

    .pinned-reference-text {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-size: 0.86rem;
      line-height: 1.45;
    }

    .pinned-reference-rich {
      white-space: normal;
      display: grid;
      gap: 0.5rem;
      min-width: 0;
    }

    .pinned-reference-rich p,
    .pinned-reference-rich ul,
    .pinned-reference-rich ol,
    .pinned-reference-rich blockquote,
    .pinned-reference-rich pre {
      margin: 0;
    }

    .pinned-reference-rich ul,
    .pinned-reference-rich ol {
      padding-inline-start: 1.25rem;
      display: grid;
      gap: 0.25rem;
    }

    .pinned-reference-rich code {
      padding: 0.1rem 0.3rem;
      border: 1px solid var(--border);
      border-radius: 5px;
      background: var(--surface);
      font-size: 0.85em;
    }

    .pinned-reference-rich pre {
      padding: 0.55rem 0.65rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--surface);
      overflow-x: auto;
    }

    .pinned-reference-rich pre code {
      padding: 0;
      border: 0;
      background: transparent;
    }

    .pinned-reference-rich .pinned-ref-h1,
    .pinned-reference-rich .pinned-ref-h2,
    .pinned-reference-rich .pinned-ref-h3,
    .pinned-reference-rich .pinned-ref-h4,
    .pinned-reference-rich .pinned-ref-h5,
    .pinned-reference-rich .pinned-ref-h6 {
      margin: 0.6rem 0 0.15rem;
      color: var(--accent);
      line-height: 1.3;
      text-wrap: balance;
    }

    .pinned-reference-rich .pinned-ref-h1 { font-size: 1.12rem; font-weight: 700; }
    .pinned-reference-rich .pinned-ref-h2 { font-size: 1.02rem; font-weight: 700; }
    .pinned-reference-rich .pinned-ref-h3 { font-size: 0.94rem; font-weight: 700; }
    .pinned-reference-rich .pinned-ref-h4 { font-size: 0.88rem; font-weight: 700; }
    .pinned-reference-rich .pinned-ref-h5 { font-size: 0.84rem; font-weight: 600; }
    .pinned-reference-rich .pinned-ref-h6 { font-size: 0.8rem; font-weight: 600; color: var(--muted); }

    .pinned-reference-rich blockquote {
      padding: 0.4rem 0.7rem;
      border-inline-start: 3px solid var(--accent);
      background: var(--surface);
      border-radius: 6px;
    }

    .pinned-reference-rich img {
      display: block;
      max-width: 100%;
      border-radius: 8px;
      border: 1px solid var(--border);
      margin: 0.25rem 0;
    }

    .pinned-reference-rich hr {
      border: 0;
      border-top: 1px solid var(--border);
      margin: 0.4rem 0;
    }

    .pinned-ref-table-wrap {
      overflow-x: auto;
      min-width: 0;
      border: 1px solid var(--border);
      border-radius: 8px;
    }

    .pinned-ref-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.82rem;
      font-variant-numeric: tabular-nums;
    }

    .pinned-ref-table th,
    .pinned-ref-table td {
      padding: 0.4rem 0.55rem;
      border-bottom: 1px solid var(--border);
      text-align: start;
      vertical-align: top;
      overflow-wrap: anywhere;
    }

    .pinned-ref-table th {
      background: var(--surface);
      color: var(--accent);
      font-weight: 700;
    }

    .pinned-ref-table tbody tr:nth-child(even) td {
      background: color-mix(in srgb, var(--surface) 45%, transparent);
    }

    .pinned-ref-table tr:last-child td {
      border-bottom: 0;
    }

    .pinned-reference-media {
      margin: 0;
    }

    .pinned-reference-media img,
    .pinned-reference-media video {
      display: block;
      width: 100%;
      max-height: 24rem;
      border: 1px solid var(--border);
      border-radius: 10px;
      object-fit: contain;
      background: var(--surface);
    }

    .math-block {
      display: block;
      text-align: center;
      margin: 0.45rem 0;
      font-family: "Times New Roman", Georgia, serif;
      font-size: 1.05em;
    }

    .math-inline {
      font-family: "Times New Roman", Georgia, serif;
    }

    .math-frac {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      vertical-align: middle;
      margin: 0 0.15em;
      font-size: 0.9em;
      line-height: 1.1;
    }

    .math-num {
      padding: 0 0.2em 0.08em;
      border-bottom: 1px solid currentColor;
    }

    .math-den {
      padding: 0.08em 0.2em 0;
    }

    @media (max-width: 1050px) {
      .quiz-layout {
        grid-template-columns: 140px minmax(0, 1fr);
        grid-template-areas:
          "jump content"
          "reference reference";
      }

      .pinned-reference {
        position: static;
        max-height: none;
      }
    }

    @media (max-width: 768px) {
      .quiz-layout {
        grid-template-columns: 1fr;
        grid-template-areas:
          "jump"
          "content"
          "reference";
      }
      .jump-nav {
        max-height: 220px;
      }
      .pinned-reference {
        position: static;
      }
    }

    /* Jump navigation */
    .jump-nav {
      position: sticky;
      top: 1rem;
      z-index: 10;
      margin: 0;
      padding: 0.75rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg-elev);
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      max-height: calc(100vh - 2rem);
    }

    .jump-toolbar {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .jump-label {
      margin: 0;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .jump-stepper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.35rem;
    }

    .jump-step-btn {
      height: 1.9rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font: inherit;
      font-size: 1.1rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.15s, background 0.15s;
    }

    .jump-step-btn:hover:not(:disabled) {
      border-color: var(--accent);
      background: var(--border);
    }

    .jump-step-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    .jump-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.35rem;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 0.2rem;
    }

    .jump-btn {
      position: relative;
      height: 2.2rem;
      min-width: 2rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font: inherit;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.15s, background 0.15s, transform 0.1s;
    }

    .jump-btn:hover, .jump-btn:focus-visible {
      border-color: var(--accent);
      outline: none;
    }

    .jump-btn.is-active {
      border-color: var(--accent-strong);
      box-shadow: var(--focus-shadow);
    }

    .jump-btn.is-answered {
      background: var(--answered-bg, var(--accent-soft));
      border-color: var(--accent-border, var(--border));
    }

    .jump-btn.is-bookmarked::after {
      content: "";
      position: absolute;
      top: 0.2rem;
      right: 0.2rem;
      width: 0.38rem;
      height: 0.38rem;
      border-radius: 50%;
      background: var(--warn);
    }

    .jump-btn.is-correct {
      border-color: var(--ok);
      background: var(--ok-bg);
      color: var(--ok);
    }

    .jump-btn.is-incorrect {
      border-color: var(--err);
      background: var(--err-bg);
      color: var(--err);
    }

    /* Question list */
    .quiz-content {
      min-width: 0;
    }

    .question-list {
      display: grid;
      gap: 1.25rem;
    }

    .question-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin: 0.85rem 0 0;
      padding: 0.55rem 0.9rem;
      border-left: 3px solid var(--accent);
      background: var(--accent-soft);
      border-radius: 0 10px 10px 0;
      color: var(--accent);
      font-size: 1.15rem;
      font-weight: 700;
    }

    .topic-section-count {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--muted);
      white-space: nowrap;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.35rem;
      box-shadow: var(--shadow);
      scroll-margin-top: 1.5rem;
      transition: border-color 0.2s;
    }

    .question-card.is-hidden {
      display: none !important;
    }

    .question-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.85rem;
    }

    .question-kicker {
      margin: 0;
      color: var(--muted);
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .question-topic-label {
      display: inline-block;
      margin: 0 0 0.75rem;
      padding: 0.25rem 0.65rem;
      border: 1px solid var(--accent);
      border-radius: 0.5rem;
      background: var(--accent-soft);
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 600;
      overflow-wrap: anywhere;
    }

    .bookmark-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.3rem 0.65rem;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .bookmark-btn:hover {
      border-color: var(--warn);
      color: var(--warn);
    }

    .bookmark-btn[aria-pressed="true"] {
      border-color: var(--warn);
      color: var(--warn);
      background: var(--warn-bg);
    }

    .prompt {
      margin: 0 0 1rem;
      font-size: 1.15rem;
      font-weight: 600;
      line-height: 1.55;
      white-space: pre-wrap;
    }

    /* Arabic / RTL Support */
    .dir-rtl, [dir="rtl"] {
      font-family: var(--font-ar);
      direction: rtl;
      text-align: right;
    }

    /* Images */
    .question-images, .answer-images, .choice-images {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin: 0.75rem 0;
    }

    .question-images img, .answer-images img {
      display: block;
      max-width: 100%;
      max-height: 22rem;
      height: auto;
      border: 1px solid var(--border);
      border-radius: 10px;
      object-fit: contain;
    }

    .choice-images {
      display: inline-flex;
      margin: 0;
      vertical-align: middle;
    }

    .choice-images img {
      max-width: 10rem;
      max-height: 6rem;
      height: auto;
      border-radius: 6px;
    }

    /* Choices List */
    .choices {
      display: grid;
      gap: 0.6rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .choice {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.75rem 0.9rem;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--bg-elev);
      cursor: pointer;
      user-select: none;
      transition: border-color 0.15s, background 0.15s;
    }

    .choice:hover {
      border-color: #445068;
    }

    .choice input {
      margin-top: 0.25rem;
      flex-shrink: 0;
      accent-color: var(--accent);
      width: 1.05rem;
      height: 1.05rem;
    }

    .choice span {
      flex: 1;
      line-height: 1.5;
    }

    .choice.correct {
      border-color: var(--ok);
      background: var(--ok-bg);
    }

    .choice.incorrect {
      border-color: var(--err);
      background: var(--err-bg);
    }

    /* Reading passage */
    .reading-text {
      margin: 0 0 1rem;
      padding: 1.1rem;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--bg-elev);
      white-space: pre-wrap;
      line-height: 1.7;
    }

    /* Matching pairs */
    .match-row {
      display: grid;
      grid-template-columns: 1fr minmax(10rem, 1.3fr);
      gap: 0.75rem;
      align-items: center;
      margin-bottom: 0.65rem;
    }

    @media (max-width: 540px) {
      .match-row {
        grid-template-columns: 1fr;
      }
    }

    .match-left {
      padding: 0.6rem 0.8rem;
      background: var(--bg-elev);
      border-radius: 10px;
      border: 1px solid var(--border);
    }

    select, textarea {
      width: 100%;
      font: inherit;
      color: var(--text);
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.6rem 0.8rem;
    }

    textarea {
      min-height: 7rem;
      resize: vertical;
      font-family: var(--font-mono);
      font-size: 0.92rem;
      line-height: 1.5;
      tab-size: 4;
    }

    select:disabled, textarea:disabled, .choice input:disabled {
      opacity: 0.85;
      cursor: not-allowed;
    }

    /* Explanations & Model answers */
    .model-answer, .explanation {
      margin: 1rem 0 0;
      padding: 0.85rem 1rem;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--bg-elev);
      white-space: pre-wrap;
      font-size: 0.95rem;
    }

    .model-answer {
      font-family: var(--font-mono);
      font-size: 0.92rem;
    }

    .model-answer strong, .explanation strong {
      display: block;
      margin-bottom: 0.4rem;
      color: var(--muted);
      font-family: var(--font);
      font-size: 0.8rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    /* Feedback & Actions */
    .card-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      margin-top: 1rem;
    }

    .feedback {
      margin: 0;
      font-weight: 600;
      font-size: 0.92rem;
    }

    .feedback.ok { color: var(--ok); }
    .feedback.err { color: var(--err); }
    .feedback.warn { color: var(--warn); }

    .quiz-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 0.75rem;
      margin-top: 1.5rem;
      position: sticky;
      bottom: 0;
      padding: 1rem 0 0.5rem;
      background: linear-gradient(to top, var(--bg) 80%, transparent);
      z-index: 5;
    }

    .quiz-search-panel, .attempt-history, .flashcard-settings {
      margin: 1rem 0;
      padding: 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }

    .quiz-search-panel label, .flashcard-limit {
      display: block;
      margin-bottom: 0.4rem;
      color: var(--muted);
      font-size: 0.9rem;
      font-weight: 600;
    }

    .quiz-search-panel input, .flashcard-limit input {
      width: 100%;
      padding: 0.65rem 0.8rem;
      color: var(--text);
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: 0.6rem;
      font: inherit;
    }

    .question-search-results {
      display: grid;
      gap: 0.45rem;
      max-height: 18rem;
      overflow: auto;
      margin-top: 0.6rem;
    }

    .question-search-result {
      padding: 0.65rem 0.8rem;
      text-align: left;
      color: var(--text);
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: 0.6rem;
      cursor: pointer;
    }

    .question-search-result-title, .question-search-result-match {
      display: block;
    }

    .question-search-result-match, .question-search-empty, .attempt-history-item p {
      color: var(--muted);
      font-size: 0.88rem;
    }

    .attempt-history-item {
      padding: 0.75rem 0;
      border-top: 1px solid var(--border);
    }

    .attempt-history-item:first-child { border-top: 0; }
    .attempt-history-item p { margin: 0.25rem 0 0; }
    .timer { font-weight: 700; color: var(--accent); }
    .timer-warning { color: var(--err); }
    .flashcards-header, .flashcard-settings, .flashcard-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .flashcards-header h2, .attempt-history h2 { margin: 0; }
    .flashcard-settings { justify-content: flex-start; }
    .flashcard-settings .segmented { margin: 0; }
    .flashcard-limit { margin: 0; }
    .flashcard-limit input { width: 6rem; margin-inline-start: 0.5rem; }
    .flashcard-card { min-height: 16rem; padding: 1.5rem; }
    .flashcard-question { font-size: 1.15rem; font-weight: 600; }
    .flashcard-answer { margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--border); white-space: pre-line; }
    .flashcard-actions { justify-content: center; margin-top: 1rem; }

    .empty-filter {
      color: var(--muted);
      text-align: center;
      padding: 2.5rem 1rem;
      border: 1px dashed var(--border);
      border-radius: var(--radius);
      margin: 1rem 0;
    }

    /* Buttons */
    .btn {
      font: inherit;
      font-weight: 600;
      font-size: 0.92rem;
      border-radius: 999px;
      padding: 0.5rem 1.15rem;
      border: 1px solid transparent;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      transition: background 0.15s, border-color 0.15s, opacity 0.15s;
    }

    .btn-primary {
      background: var(--accent-strong);
      color: #081018;
    }

    .btn-primary:hover:not(:disabled) {
      background: #397def;
    }

    .btn-secondary {
      background: transparent;
      color: var(--text);
      border-color: var(--border);
    }

    .btn-secondary:hover:not(:disabled) {
      border-color: var(--accent);
      color: var(--accent);
    }

    .btn-ghost {
      background: transparent;
      color: var(--muted);
      padding: 0.4rem 0.8rem;
    }

    .btn-ghost:hover:not(:disabled) {
      color: var(--text);
    }

    .btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .btn:focus-visible, .bookmark-btn:focus-visible, select:focus-visible, textarea:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      html {
        scroll-behavior: auto;
      }
    }

    /* Match the online study workspace while keeping the export self-contained. */
    :root, :root[data-theme="light"] {
      color-scheme: light;
      --bg: #f7f4fc;
      --bg-elev: #ffffff;
      --surface: #ffffff;
      --border: #dcd3eb;
      --text: #302442;
      --muted: #625773;
      --accent: #6041aa;
      --accent-strong: #6041aa;
      --accent-hover: #4e348d;
      --accent-ink: #ffffff;
      --accent-soft: #6041aa1c;
      --accent-soft-strong: #6041aa2e;
      --accent-border: #6041aa7a;
      --focus-shadow: 0 0 0 3px #6041aa55;
      --answered-bg: #ece7f8;
      --chip-count-bg: #eae4f6;
      --chip-count-text: #302442;
      --hero-bg: #e3d4fa;
      --hero-end: #efe6ff;
      --hero-border: #d4c5f2;
      --hero-text: #30254d;
      --hero-muted: #51466a;
      --hero-accent: #58458e;
      --ok: #187047;
      --ok-bg: rgba(24, 112, 71, .1);
      --err: #ad2844;
      --err-bg: rgba(173, 40, 68, .1);
      --warn: #805800;
      --warn-bg: rgba(128, 88, 0, .1);
      --radius: 15px;
      --shadow: 0 3px 14px rgba(70, 40, 110, .07);
    }
    :root[data-theme="dark"] {
      color-scheme: dark;
      --bg: #171521;
      --bg-elev: #211e30;
      --surface: #292539;
      --border: #40394f;
      --text: #f4f0ff;
      --muted: #b8b0ca;
      --accent: #c1afff;
      --accent-strong: #b9a4ff;
      --accent-hover: #d1c4ff;
      --accent-ink: #211637;
      --accent-soft: #c1afff2e;
      --accent-soft-strong: #c1afff47;
      --accent-border: #c1afff99;
      --focus-shadow: 0 0 0 3px #c1afff88;
      --answered-bg: #362e50;
      --chip-count-bg: #352d4e;
      --chip-count-text: #f4f0ff;
      --hero-bg: #2e2447;
      --hero-end: #362952;
      --hero-border: #51416e;
      --hero-text: #f4f0ff;
      --hero-muted: #d0c5e5;
      --hero-accent: #c8b6ff;
      --ok: #65d99e;
      --err: #ff8fa5;
      --warn: #f0c14a;
    }
    body { background-image: none; font-size: 16px; }
    .app { width: min(100% - 4rem, 1320px); padding: 0 0 4rem; }
    .topbar { min-height: 76px; margin-bottom: 2rem; padding: .8rem 0; justify-content: flex-start; gap: .75rem; }
    .brand { letter-spacing: -.035em; font-size: 1.18rem; }
    .brand-mark {
      display: grid; place-items: center; width: 40px; height: 40px;
      border-radius: 12px; background: var(--accent-strong); color: var(--accent-ink, #fff); box-shadow: none;
    }
    .brand-mark svg { width: 25px; height: 25px; }
    .tagline { border-left: 1px solid var(--border); padding-left: .9rem; }
    .offline-topbar-actions { margin-left: auto; display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
    .quiz-header {
      padding: 1.6rem 2rem; border: 1px solid var(--hero-border); border-radius: 20px;
      background: linear-gradient(115deg, var(--hero-bg), var(--hero-end)); color: var(--hero-text); margin-bottom: 1.5rem;
    }
    .quiz-title, .quiz-header-row .quiz-title {
      font-size: clamp(1.5rem, 3vw, 2.5rem); line-height: 1.15;
      letter-spacing: -.045em; overflow-wrap: anywhere;
    }
    .quiz-header-row { flex-wrap: wrap; }
    .offline-eyebrow {
      margin: 0 0 .45rem; color: var(--hero-accent, var(--accent)); font-size: .72rem;
      font-weight: 700; letter-spacing: .13em; text-transform: uppercase;
    }
    .btn { border-radius: 9px; min-height: 40px; }
    .btn-primary { background: var(--accent-strong); color: var(--accent-ink, #fff); border-color: transparent; }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover, var(--accent-strong)); color: var(--accent-ink, #fff); }
    .quiz-setup, .card, .jump-nav, .pinned-reference { box-shadow: var(--shadow); }
    .choice { border-radius: 10px; }
    :where(button, input, select, textarea, a):focus-visible {
      outline: 3px solid var(--accent) !important; outline-offset: 3px;
    }
    .offline-appearance-dialog {
      width: min(480px, calc(100% - 1.5rem)); max-height: min(88vh, 760px); padding: 0; overflow: hidden;
      border: 1px solid var(--border); border-radius: 16px; background: var(--bg-elev); color: var(--text);
      box-shadow: var(--shadow); overscroll-behavior: contain;
    }
    .offline-appearance-dialog::backdrop { background: rgba(8, 10, 18, 0.58); }
    .offline-appearance-form { display: flex; flex-direction: column; max-height: min(88vh, 760px); }
    .offline-appearance-header, .offline-appearance-footer {
      display: flex; align-items: center; justify-content: space-between; gap: .75rem;
      padding: .9rem 1.15rem; border-bottom: 1px solid var(--border); flex: none;
    }
    .offline-appearance-footer { border-bottom: 0; border-top: 1px solid var(--border); }
    .offline-appearance-header h2 { margin: 0; font-size: 1.08rem; }
    .offline-appearance-body {
      flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
      padding: 1rem 1.15rem; display: grid; gap: .8rem;
    }
    .offline-appearance-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .7rem; }
    .offline-appearance-dialog label { display: grid; gap: .3rem; font-size: .84rem; font-weight: 600; }
    .offline-appearance-dialog select { width: 100%; padding: .48rem .6rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text); font: inherit; }
    .offline-appearance-dialog input[type="color"] { width: 48px; height: 38px; padding: 2px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); cursor: pointer; }
    .offline-custom-toggle { display: flex !important; align-items: center; gap: .5rem; }
    .offline-custom-colors { display: flex; flex-wrap: wrap; gap: .85rem; align-items: center; }
    ${getSharedThemeCss()}
    @media (max-width: 680px) {
      .app { width: calc(100% - 2rem); padding: 0 0 3rem; }
      .topbar { min-height: 62px; margin-bottom: 1rem; }
      .tagline { display: none; }
      .offline-topbar-actions { margin-left: 0; width: 100%; }
      .quiz-header { padding: 1.2rem; }
      .offline-appearance-grid { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
    }
  `;
}

// ─── Offline Client Runtime Script ───────────────────────────────────────────

/**
 * Returns the JavaScript client application embedded directly inside the offline HTML.
 * The script reads the parsed question bank from the `#quiz-data` element,
 * handles Practice and Test modes, grading, shuffling, bookmarks, jump nav, and reactive UI updates.
 * @returns {string}
 */
function getOfflineClientScript() {
  return `(function() {
  "use strict";

  const ARABIC_RE = /[\\u0600-\\u06FF]/;
  const ALLOWED_TYPES = new Set(["mcq", "multi", "tf", "match", "writing", "reading", "code", "code-writing", "numeric"]);

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const hasArabic = (text) => ARABIC_RE.test(String(text ?? ""));

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function sameSet(a, b) {
    const arrA = Array.isArray(a) ? a : [a];
    const arrB = Array.isArray(b) ? b : [b];
    if (arrA.length !== arrB.length) return false;
    const sortedA = [...arrA].sort((x, y) => x - y);
    const sortedB = [...arrB].sort((x, y) => x - y);
    return sortedA.every((val, i) => val === sortedB[i]);
  }

  function normalizeCode(val) {
    return String(val ?? "").replace(/\\s+/g, "");
  }

  function acceptedCodeAnswers(question) {
    const answers = question.acceptedAnswers ?? question.answer ?? question.modelAnswer ?? "";
    return Array.isArray(answers) ? answers : [answers];
  }

  function expectedCode(question) {
    const answers = question.acceptedAnswers ?? question.answer ?? question.modelAnswer ?? "";
    return Array.isArray(answers) ? (answers[0] ?? "") : answers;
  }

  function isScoredQuestion(question) {
    return question.type !== "writing" && question.type !== "reading";
  }

  function safeImages(val) {
    const list = Array.isArray(val) ? val : val ? [val] : [];
    return list
      .map((item) => (typeof item === "string" ? { src: item, alt: "" } : item))
      .filter((item) => item && typeof item.src === "string" && /^(https?:\\/\\/|\\/|\\.\\/|\\.\\.\\/|data:image\\/)/i.test(item.src));
  }

  function appendContent(target, value, imageClass) {
    if (!value && value !== 0) return;
    if (typeof value === "object" && !Array.isArray(value)) {
      if (value.text) target.append(document.createTextNode(String(value.text)));
      appendImages(target, value.image ?? value.images, imageClass);
      return;
    }
    target.append(document.createTextNode(String(value)));
  }

  function appendImages(target, value, className) {
    const images = safeImages(value);
    if (!images.length) return;
    const wrap = document.createElement("div");
    wrap.className = className || "question-images";
    images.forEach((img) => {
      const el = document.createElement("img");
      el.src = img.src;
      el.alt = img.alt || "";
      el.loading = "lazy";
      wrap.append(el);
    });
    target.append(wrap);
  }

  function appendPinnedInline(parent, text) {
    const re = /(!\\[[^\\]]*\\]\\([^)]+\\)|\\[[^\\]]+\\]\\([^)]+\\)|\\*\\*[^*]+\\*\\*|__[^_]+__|~~[^~]+~~|\\*[^*]+\\*|\`[^\`]+\`)/g;
    let pos = 0;
    for (const m of text.matchAll(re)) {
      if (m.index > pos) parent.append(document.createTextNode(text.slice(pos, m.index)));
      const s = m[0];
      let node;
      if (s.startsWith("![")) {
        const a = s.match(/^!\\[([^\\]]*)\\]\\(([^)]+)\\)$/);
        const src = a ? a[2].trim() : "";
        if (src && /^(https?:\\/\\/|\\/|\.\\/|\.\.\\/|data:image\\/)/i.test(src)) {
          node = document.createElement("img");
          node.src = src;
          node.alt = a[1];
          node.loading = "lazy";
        } else {
          node = document.createTextNode(a ? a[1] : s);
        }
      } else if (s.startsWith("[")) {
        const a = s.match(/^\\[([^\\]]+)\\]\\(([^)]+)\\)$/);
        let href = "";
        if (a) {
          try {
            const u = new URL(a[2].trim(), window.location.href);
            if (u.protocol === "https:" || u.protocol === "http:") href = u.href;
          } catch {}
        }
        if (href) {
          node = document.createElement("a");
          node.href = href;
          node.textContent = a[1];
          node.target = "_blank";
          node.rel = "noopener noreferrer";
        } else {
          node = document.createTextNode(a ? a[1] : s);
        }
      } else if (s.startsWith("**") || s.startsWith("__")) {
        node = document.createElement("strong");
        appendPinnedInline(node, s.slice(2, -2));
      } else if (s.startsWith("~~")) {
        node = document.createElement("del");
        appendPinnedInline(node, s.slice(2, -2));
      } else if (s.startsWith("*")) {
        node = document.createElement("em");
        appendPinnedInline(node, s.slice(1, -1));
      } else {
        node = document.createElement("code");
        node.textContent = s.slice(1, -1);
      }
      parent.append(node);
      pos = m.index + s.length;
    }
    if (pos < text.length) parent.append(document.createTextNode(text.slice(pos)));
  }

  function renderPinnedMarkdown(rawText) {
    const root = document.createElement("div");
    root.className = "pinned-reference-text pinned-reference-rich";
    root.dir = "auto";
    const lines = String(rawText || "").replace(/\\r/g, "").split("\\n");
    const splitRow = (line) => {
      const trimmed = line.trim().replace(/^\\|/, "").replace(/(?<!\\\\)\\|$/, "");
      return trimmed.split(/(?<!\\\\)\\|/).map((c) => c.replace(/\\\\\\|/g, "|").trim());
    };
    const isTableSep = (line) => /^\\|?\\s*:?-{1,}:?\\s*(\\|\\s*:?-{1,}:?\\s*)+\\|?$/.test(line.trim());
    const parseAlign = (cell) => {
      const c = cell.trim();
      if (c.startsWith(":") && c.endsWith(":")) return "center";
      if (c.endsWith(":")) return "end";
      if (c.startsWith(":")) return "start";
      return "";
    };

    let i = 0;
    while (i < lines.length) {
      const raw = lines[i++];
      const line = raw.trim();
      if (!line) continue;

      if (line.startsWith("\`\`\`")) {
        const buf = [];
        while (i < lines.length && !lines[i].trim().startsWith("\`\`\`")) buf.push(lines[i++]);
        if (i < lines.length) i++;
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        code.textContent = buf.join("\\n");
        pre.append(code);
        root.append(pre);
        continue;
      }

      if (/^[-*_]{3,}$/.test(line)) {
        root.append(document.createElement("hr"));
        continue;
      }

      const h = line.match(/^(#{1,6})\\s+(.+?)\\s*#*$/);
      if (h) {
        const level = h[1].length;
        const heading = document.createElement("h" + Math.min(6, Math.max(3, level + 2)));
        heading.className = "pinned-ref-h" + level;
        heading.dir = "auto";
        appendPinnedInline(heading, h[2]);
        root.append(heading);
        continue;
      }

      if (line.includes("|") && i < lines.length && isTableSep(lines[i])) {
        const headers = splitRow(line);
        const alignments = splitRow(lines[i]).map(parseAlign);
        i++;
        const wrap = document.createElement("div");
        wrap.className = "pinned-ref-table-wrap";
        const table = document.createElement("table");
        table.className = "pinned-ref-table";
        table.dir = "auto";
        const thead = document.createElement("thead");
        const htr = document.createElement("tr");
        headers.forEach((cell, idx) => {
          const th = document.createElement("th");
          th.scope = "col";
          th.dir = "auto";
          if (alignments[idx]) th.style.textAlign = alignments[idx];
          appendPinnedInline(th, cell);
          htr.append(th);
        });
        thead.append(htr);
        table.append(thead);
        const tbody = document.createElement("tbody");
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
          const cols = splitRow(lines[i++]);
          const tr = document.createElement("tr");
          headers.forEach((_, idx) => {
            const td = document.createElement("td");
            td.dir = "auto";
            if (alignments[idx]) td.style.textAlign = alignments[idx];
            appendPinnedInline(td, cols[idx] ?? "");
            tr.append(td);
          });
          tbody.append(tr);
        }
        table.append(tbody);
        wrap.append(table);
        root.append(wrap);
        continue;
      }

      if (/^[-*+]\\s+/.test(line) || /^\\d+\\.\\s+/.test(line)) {
        const ordered = /^\\d+\\.\\s+/.test(line);
        const list = document.createElement(ordered ? "ol" : "ul");
        list.dir = "auto";
        const itemRe = ordered ? /^\\d+\\.\\s+/ : /^[-*+]\\s+/;
        const addItem = (s) => {
          const li = document.createElement("li");
          li.dir = "auto";
          appendPinnedInline(li, s.replace(itemRe, ""));
          list.append(li);
        };
        addItem(line);
        while (i < lines.length && itemRe.test(lines[i].trim())) addItem(lines[i++].trim());
        root.append(list);
        continue;
      }

      if (/^>\\s?/.test(line)) {
        const bq = document.createElement("blockquote");
        bq.dir = "auto";
        const quoteLines = [line.replace(/^>\\s?/, "")];
        while (i < lines.length && /^>\\s?/.test(lines[i].trim())) {
          quoteLines.push(lines[i++].trim().replace(/^>\\s?/, ""));
        }
        quoteLines.forEach((ql, idx) => {
          if (idx > 0) bq.append(document.createElement("br"));
          appendPinnedInline(bq, ql);
        });
        root.append(bq);
        continue;
      }

      const p = document.createElement("p");
      p.dir = "auto";
      appendPinnedInline(p, line);
      root.append(p);
    }
    return root;
  }

  function renderPinnedReference() {
    const panel = document.getElementById("pinned-reference");
    const content = document.getElementById("pinned-reference-content");
    const reference = state.bank?.pinnedReferences;
    if (!panel || !content || !reference) return;
    content.replaceChildren();

    if (reference.text) {
      content.append(renderPinnedMarkdown(reference.text));
    }

    safeImages(reference.images ?? reference.image).forEach((image) => {
      const figure = document.createElement("figure");
      figure.className = "pinned-reference-media";
      const element = document.createElement("img");
      element.src = image.src;
      element.alt = image.alt || "";
      element.loading = "lazy";
      figure.append(element);
      content.append(figure);
    });

    const videos = Array.isArray(reference.videos) ? reference.videos : reference.video ? [reference.video] : [];
    videos.forEach((item) => {
      const video = typeof item === "string" ? { src: item } : item;
      if (!video?.src || !/^(https?:\\/\\/|\\/|\.\\/|\.\.\\/|data:video\\/)/i.test(video.src)) return;
      const figure = document.createElement("figure");
      figure.className = "pinned-reference-media";
      const element = document.createElement("video");
      element.src = video.src;
      element.controls = true;
      element.preload = "metadata";
      element.title = String(video.title ?? "Pinned reference video");
      figure.append(element);
      content.append(figure);
    });

    panel.hidden = content.childElementCount === 0;
    renderOfflineMath(content);
  }

  let mathBatchToken = 0;

  function latexToHtml(expr) {
    let s = escapeHtml(String(expr ?? "").trim());
    const symbols = {
      "\\\\alpha": "α", "\\\\beta": "β", "\\\\gamma": "γ", "\\\\Delta": "Δ",
      "\\\\lambda": "λ", "\\\\tau": "τ", "\\\\hbar": "ℏ", "\\\\nu": "ν",
      "\\\\rightarrow": "→", "\\\\times": "×", "\\\\approx": "≈", "\\\\cdot": "·",
      "\\\\pm": "±", "\\\\leq": "≤", "\\\\geq": "≥", "\\\\neq": "≠",
      "\\\\infty": "∞", "\\\\degree": "°", "\\\\ln": "ln",
      "\\\\left\\(": "(", "\\\\right\\)": ")",
      "\\\\left\\[": "[", "\\\\right\\]": "]", "\\\\,": " ", "\\\\ ": " "
    };
    s = s.replace(/\\\\bar\\{\\\\nu\\}/g, "ν&#772;");
    for (const [pat, rep] of Object.entries(symbols)) {
      s = s.replace(new RegExp(pat, "g"), rep);
    }
    s = s.replace(/\\\\text\\{([^{}]*)\\}/g, "$1");
    s = s.replace(/\\{\\}/g, "");
    for (let i = 0; i < 3; i += 1) {
      s = s.replace(/\\\\frac\\{([^{}]+)\\}\\{([^{}]+)\\}/g, '<span class="math-frac"><span class="math-num">$1</span><span class="math-den">$2</span></span>');
    }
    s = s.replace(/\\^\\{([^}]+)\\}/g, "<sup>$1</sup>");
    s = s.replace(/_\\{([^}]+)\\}/g, "<sub>$1</sub>");
    s = s.replace(/\\^([A-Za-z0-9+\\-])/g, "<sup>$1</sup>");
    s = s.replace(/_([A-Za-z0-9+\\-])/g, "<sub>$1</sub>");
    return s;
  }

  function renderOfflineMathInTextNode(node) {
    const text = node.nodeValue;
    if (!text) return;
    const parent = node.parentElement;
    if (parent?.closest("code, pre, script, style, textarea, select, option, .katex")) return;
    const rawPattern = /(\\d+)\\^(\\d+)([A-Z][a-z]?)|(\\d+)\\^([A-Z][a-z]?)|(\\d+|[A-Za-z])\\^([+-]?\\d+)|([A-Z][a-z]?)_(\\d+)|([a-zA-Z])_(\\d+)/g;
    const rawMatches = [...text.matchAll(rawPattern)];
    const hasDelimiters = text.includes("$") || text.includes("\\\\(") || text.includes("\\\\[");
    if (!hasDelimiters && !rawMatches.length) return;
    const re = /(\\\\\\[[\\s\\S]+?\\\\\\]|\\$\\$[\\s\\S]+?\\$\\$|\\\\\\([\\s\\S]+?\\\\\\)|\\$[^$\\n]+?\\$)/g;
    const mathMatches = hasDelimiters ? [...text.matchAll(re)] : [];
    if (typeof window.renderMathInElement === "function" && hasDelimiters) {
      try {
        window.renderMathInElement(node.parentElement, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "\\\\[", right: "\\\\]", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\\\(", right: "\\\\)", display: false },
          ],
          throwOnError: false,
        });
        if (parent?.isConnected) renderPlainScientificNotation(parent);
        return;
      } catch (error) {
        console.warn("[offline-quiz] Math rendering failed; using plain-text fallback.", error);
      }
    }
    const frag = document.createDocumentFragment();
    let last = 0;
    const tokens = [...mathMatches.map((match) => ({ index: match.index, length: match[0].length, value: match[0], math: true })),
      ...rawMatches.map((match) => ({ index: match.index, length: match[0].length, value: match[0], match, math: false }))]
      .sort((a, b) => a.index - b.index);
    tokens.forEach((token) => {
      if (token.index < last) return;
      if (token.index > last) frag.append(document.createTextNode(text.slice(last, token.index)));
      if (!token.math) {
        const match = token.match;
        const span = document.createElement("span");
        span.className = "math-inline";
        if (match[1]) {
          span.innerHTML = "<sup>" + match[1] + "</sup><sub>" + match[2] + "</sub>" + match[3];
        } else if (match[4]) {
          span.innerHTML = "<sup>" + match[4] + "</sup>" + match[5];
        } else if (match[6]) {
          span.textContent = match[6];
          const exponent = document.createElement("sup");
          exponent.textContent = match[7].replace("-", "−");
          span.append(exponent);
        } else if (match[8]) {
          span.textContent = match[8];
          const subscript = document.createElement("sub");
          subscript.textContent = match[9];
          span.append(subscript);
        } else {
          span.textContent = match[10];
          const subscript = document.createElement("sub");
          subscript.textContent = match[11];
          span.append(subscript);
        }
        frag.append(span);
        last = token.index + token.length;
        return;
      }
      const match = token;
      const value = match.value;
      const isDisplay = value.startsWith("\\\\[") || value.startsWith("$$");
      const inner = value.slice(2, value.endsWith("$$") || value.endsWith("\\\\]") || value.endsWith("\\\\)") ? -2 : -1);
      const cleanInner = value.startsWith("$") && !value.startsWith("$$") ? value.slice(1, -1) : inner;
      const el = document.createElement("span");
      el.className = isDisplay ? "math-block" : "math-inline";
      el.innerHTML = latexToHtml(cleanInner);
      frag.append(el);
      last = token.index + token.length;
    });
    if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }

  function renderPlainScientificNotation(host) {
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach((textNode) => {
      if (textNode.parentElement?.closest("code, pre, script, style, textarea, select, option, .katex")) return;
      const value = textNode.nodeValue;
      const pattern = /(\\d+)\\^(\\d+)([A-Z][a-z]?)|(\\d+)\\^([A-Z][a-z]?)|(\\d+|[A-Za-z])\\^([+-]?\\d+)|([A-Z][a-z]?)_(\\d+)|([a-zA-Z])_(\\d+)/g;
      if (!pattern.test(value)) return;
      pattern.lastIndex = 0;
      const fragment = document.createDocumentFragment();
      let offset = 0;
      let match;
      while ((match = pattern.exec(value))) {
        fragment.append(document.createTextNode(value.slice(offset, match.index)));
        const span = document.createElement("span");
        span.className = "math-inline";
        if (match[1]) {
          span.innerHTML = "<sup>" + match[1] + "</sup><sub>" + match[2] + "</sub>" + match[3];
        } else if (match[4]) {
          span.innerHTML = "<sup>" + match[4] + "</sup>" + match[5];
        } else if (match[6]) {
          span.append(document.createTextNode(match[6]));
          const sup = document.createElement("sup");
          sup.textContent = match[7].replace("-", "−");
          span.append(sup);
        } else if (match[8] || match[10]) {
          span.append(document.createTextNode(match[8] || match[10]));
          const sub = document.createElement("sub");
          sub.textContent = match[9] || match[11];
          span.append(sub);
        }
        fragment.append(span);
        offset = pattern.lastIndex;
      }
      if (offset < value.length) fragment.append(document.createTextNode(value.slice(offset)));
      textNode.parentNode.replaceChild(fragment, textNode);
    });
  }

  function renderOfflineMath(host) {
    if (!host) return;
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(host, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "\\\\[", right: "\\\\]", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\\\(", right: "\\\\)", display: false },
          ],
          throwOnError: false,
        });
      } catch (error) {
        console.warn("[offline-quiz] Math rendering failed; using plain-text fallback.", error);
      }
    }
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let current;
    while ((current = walker.nextNode())) {
      const parent = current.parentNode;
      if (parent && parent.nodeName !== "SCRIPT" && parent.nodeName !== "STYLE" && parent.nodeName !== "TEXTAREA" && parent.nodeName !== "SELECT" && parent.nodeName !== "OPTION") {
        nodes.push(current);
      }
    }
    nodes.forEach((textNode) => {
      const text = textNode.nodeValue;
      if (text && /(\\d+\\^\\d+[A-Z][a-z]?|\\d+\\^[A-Z][a-z]?|\\d+\\^[+-]?\\d+|[A-Za-z]\\^[+-]?\\d+|[A-Z][a-z]?_\\d+|[a-zA-Z]_\\d+)/.test(text)) {
        renderOfflineMathInTextNode(textNode);
      }
    });
    renderPlainScientificNotation(host);
  }

  function scheduleOfflineMathBatch(elements) {
    mathBatchToken += 1;
    const token = mathBatchToken;
    if (!elements.length) return;
    let cursor = 0;
    const CHUNK_SIZE = 10;
    function step() {
      if (token !== mathBatchToken) return;
      const end = Math.min(cursor + CHUNK_SIZE, elements.length);
      for (let i = cursor; i < end; i += 1) {
        if (elements[i].isConnected) renderOfflineMath(elements[i]);
      }
      cursor = end;
      if (cursor < elements.length) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function parseBankData() {
    const dataEl = document.getElementById("quiz-data");
    if (!dataEl) throw new Error("Missing #quiz-data element.");
    const parsed = JSON.parse(dataEl.textContent);
    if (!parsed || !Array.isArray(parsed.questions)) {
      throw new Error("Invalid question bank payload.");
    }

    const seenIds = new Set();
    const validQuestions = [];

    parsed.questions.forEach((q, index) => {
      if (!q || typeof q !== "object") return;
      const id = q.id || ("q" + (index + 1));
      if (seenIds.has(id)) return;
      if (!ALLOWED_TYPES.has(q.type)) return;
      if (q.prompt === undefined && q.text === undefined && q.type !== "reading") return;
      seenIds.add(id);
      validQuestions.push({ ...q, id });
    });

    if (!validQuestions.length) throw new Error("The bank has no valid questions.");
    return {
      id: parsed.id || "quiz",
      title: parsed.title || "Question Bank",
      questions: validQuestions,
      pinnedReferences: parsed.pinnedReferences,
    };
  }

  const TYPE_LABELS = {
    coding: "Coding",
    mcq: "Multiple Choice (MCQ)",
    tf: "True / False",
    match: "Matching",
    numeric: "Numeric",
    writing: "Short Answer / Essay",
    reading: "Reading",
    multi: "Multi-Select",
    fill: "Fill in the Blanks",
    essay: "Essay",
  };
  const TYPE_ORDER = ["mcq", "coding", "tf", "multi", "numeric", "match", "fill", "writing", "essay", "reading"];

  // State Management
  const state = {
    bank: null,
    bankMeta: null,
    questions: [],
    mode: "practice",
    shuffleQuestions: true,
    shuffleChoices: true,
    shuffleTopics: true,
    topicGrouping: "grouped",
    bookmarksOnly: false,
    selectedTypes: new Set(),
    selectedTopics: new Set(),
    quizStarted: false,
    hasActiveAttempt: false,
    bookmarks: new Set(),
    answers: new Map(),
    revealed: new Set(),
    submitted: false,
    score: null,
    activeId: null,
    retryingQuestionId: null,
    timedIndex: 0,
    timedSeconds: 20,
    timerId: null,
    attemptStartedAt: null,
    flashcardMode: "untimed",
    flashcardLimit: 15,
    flashcards: [],
    flashcardIndex: 0,
    flashcardRevealed: false,
    flashcardTimerId: null,
    flashcardSeconds: 15,
    questionSearch: "",
  };

  const els = {};
  let observer = null;

  function isCodeQuestion(q) {
    return q.type === "code" || q.type === "code-writing";
  }

  function questionTypeKey(q) {
    return isCodeQuestion(q) ? "coding" : q.type;
  }

  function rawQuestionTopic(q) {
    return String(q.topic || q.section || "").trim();
  }

  function getBankMetadata(bank) {
    const questions = bank.questions || [];
    const typeCounts = new Map();
    const rawTopics = questions.map((q) => rawQuestionTopic(q));
    const hasAnyTopic = rawTopics.some(Boolean);
    const hasPartialTopics = hasAnyTopic && rawTopics.some((t) => !t);
    const topicCounts = new Map();

    questions.forEach((q, idx) => {
      const t = questionTypeKey(q);
      typeCounts.set(t, (typeCounts.get(t) || 0) + 1);
      if (hasAnyTopic) {
        const topic = rawTopics[idx] || (hasPartialTopics ? "General" : "");
        if (topic) topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
      }
    });

    const sortedTypes = [...typeCounts.keys()].sort((a, b) => {
      const ia = TYPE_ORDER.indexOf(a);
      const ib = TYPE_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    return {
      uniqueQuestions: questions,
      typeCounts,
      topicCounts,
      sortedTypes,
      hasTopics: topicCounts.size > 0,
      hasPartialTopics,
    };
  }

  function questionTopicForMeta(q, meta) {
    if (!meta || !meta.hasTopics) return "";
    const raw = rawQuestionTopic(q);
    return raw || (meta.hasPartialTopics ? "General" : "");
  }

  function matchesSetupFilters(q, meta) {
    if (!state.selectedTypes.has(questionTypeKey(q))) return false;
    if (meta.hasTopics && !state.selectedTopics.has(questionTopicForMeta(q, meta))) return false;
    return true;
  }

  function getFilteredQuestions() {
    if (!state.bank || !state.bankMeta) return [];
    return state.bankMeta.uniqueQuestions.filter((q) => matchesSetupFilters(q, state.bankMeta));
  }

  function matchesQuestionFilter(q) {
    if (state.bookmarksOnly && !state.bookmarks.has(q.id)) return false;
    return true;
  }

  function shufflePreservingGroups(list) {
    const groups = new Map();
    list.forEach((q) => {
      const key = q.group ? ("group:" + q.group) : ("item:" + q.id);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    });
    return shuffle([...groups.values()]).flat();
  }

  function prepareQuestions() {
    const meta = state.bankMeta || getBankMetadata(state.bank);
    const filtered = getFilteredQuestions();

    let ordered;
    if (meta.hasTopics && state.topicGrouping === "grouped") {
      const buckets = new Map();
      filtered.forEach((q) => {
        const topic = questionTopicForMeta(q, meta);
        if (!buckets.has(topic)) buckets.set(topic, []);
        buckets.get(topic).push({ ...q, _displayTopic: topic });
      });
      let entries = [...buckets.entries()];
      if (state.shuffleTopics && entries.length > 1) {
        entries = shuffle(entries);
      }
      ordered = entries.flatMap(([, tQuestions]) => (
        state.shuffleQuestions ? shufflePreservingGroups(tQuestions) : tQuestions
      ));
    } else {
      const mixed = filtered.map((q) => ({ ...q, _displayTopic: null }));
      ordered = state.shuffleQuestions ? shufflePreservingGroups(mixed) : mixed;
    }

    const seen = new Set();
    const prepared = [];
    ordered.forEach((q) => {
      if (seen.has(q.id)) return;
      seen.add(q.id);
      const item = { ...q };
      if (item.type === "mcq" || item.type === "multi") {
        const indices = (item.choices || []).map((_, i) => i);
        item.choiceOrder = state.shuffleChoices ? shuffle(indices) : indices;
      } else if (item.type === "tf") {
        item.tfOptions = state.shuffleChoices ? shuffle([true, false]) : [true, false];
      } else if (item.type === "match") {
        const basePairs = (item.pairs || []).map((p) => ({ ...p }));
        let rights;
        if (Array.isArray(item.options)) {
          rights = item.options.map((opt, i) => ({ index: i, text: opt }));
        } else {
          rights = basePairs.map((p, idx) => ({ index: idx, text: p.right }));
          if (Array.isArray(item.distractors)) {
            item.distractors.forEach((d, di) => {
              rights.push({ index: basePairs.length + di, text: d });
            });
          }
        }
        if (state.shuffleChoices) {
          item.pairs = shuffle(basePairs);
          let shuffledRights = shuffle(rights);
          if (item.pairs.length > 1 && shuffledRights.length > 1) {
            for (let attempt = 0; attempt < 10; attempt += 1) {
              const hasSamePosition = item.pairs.some((p, i) => {
                const r = shuffledRights[i];
                const valA = r ? (typeof r.text === "object" ? r.text.text : r.text) : undefined;
                const valB = typeof p.right === "object" ? p.right.text : p.right;
                return valA !== undefined && valA === valB;
              });
              if (!hasSamePosition) break;
              shuffledRights = shuffle(rights);
            }
          }
          item.shuffledRights = shuffledRights;
        } else {
          item.pairs = basePairs;
          item.shuffledRights = rights;
        }
      }
      prepared.push(item);
    });
    return prepared;
  }

  const SUPERSCRIPT_DIGITS = {
    "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
    "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
    "⁺": "+", "⁻": "-"
  };

  function parseNumericAnswer(value) {
    let s = String(value ?? "").trim();
    if (!s) return NaN;
    s = s.replace(/[\\u2212\\u2013\\u2014]/g, "-");
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, (run) => "^" + [...run].map((ch) => SUPERSCRIPT_DIGITS[ch] ?? "").join(""));
    s = s.replace(/(\\d),(?=\\d{3}(?:\\D|$))/g, "$1");

    const sciMatch = s.match(/^([+-]?(?:\\d+\\.?\\d*|\\.\\d+))\\s*(?:[×x*]|\\u00d7)\\s*10\\s*\\^\\s*([+-]?\\d+)(?:\\s|$|[a-zA-Z%°])/i);
    if (sciMatch) {
      const val = Number(sciMatch[1] + "e" + sciMatch[2]);
      return Number.isFinite(val) ? val : NaN;
    }

    const powMatch = s.match(/^([+-]?)10\\s*\\^\\s*([+-]?\\d+)(?:\\s|$|[a-zA-Z%°])/i);
    if (powMatch) {
      const val = Number((powMatch[1] === "-" ? "-1" : "1") + "e" + powMatch[2]);
      return Number.isFinite(val) ? val : NaN;
    }

    const numMatch = s.match(/^([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?)(?:\\s|$|[a-zA-Z%°])/i);
    if (numMatch) {
      const val = Number(numMatch[1]);
      return Number.isFinite(val) ? val : NaN;
    }

    const fallback = Number(s);
    return Number.isFinite(fallback) ? fallback : NaN;
  }

  function numericValuesMatch(num, target) {
    if (!Number.isFinite(num) || !Number.isFinite(target)) return false;
    if (target === 0) return Math.abs(num) < 1e-9;
    const absTarget = Math.abs(target);
    if (absTarget < 0.01 || absTarget >= 1000) {
      return Math.abs(num - target) / absTarget <= 1e-3 + 1e-12;
    }
    return Math.abs(num - target) <= 1e-3 + 1e-9;
  }

  function gradeQuestion(q) {
    const ans = state.answers.get(q.id);
    if (q.type === "reading") return { answered: false, correct: null };
    if (q.type === "writing") return { answered: Boolean(ans && String(ans).trim()), correct: null };
    if (q.type === "numeric") {
      const raw = typeof ans === "string" ? ans.trim() : (ans !== undefined && ans !== null ? String(ans).trim() : "");
      const answered = raw.length > 0;
      if (!answered) return { answered: false, correct: false };
      const accepted = (q.acceptedAnswers ?? [q.answer]).map(String);
      const textMatch = accepted.some((a) => a.trim().toLowerCase() === raw.toLowerCase());
      if (textMatch) return { answered: true, correct: true };
      const num = parseNumericAnswer(raw);
      const numMatch = Number.isFinite(num) && accepted.some((a) => numericValuesMatch(num, parseNumericAnswer(a)));
      return { answered: true, correct: numMatch };
    }
    if (q.type === "code" || q.type === "code-writing") {
      const answered = typeof ans === "string" && ans.trim().length > 0;
      const correct = answered && acceptedCodeAnswers(q).some((exp) => normalizeCode(ans) === normalizeCode(exp));
      return { answered, correct };
    }
    if (ans === undefined || ans === null || (Array.isArray(ans) && ans.some((v) => v === "" || v === undefined))) {
      return { answered: false, correct: false };
    }
    if (q.type === "mcq") {
      const isCorrect = Array.isArray(q.answer)
        ? q.answer.includes(ans)
        : (q.acceptedAnswers ? q.acceptedAnswers.includes(ans) : ans === q.answer);
      return { answered: true, correct: isCorrect };
    }
    if (q.type === "tf") {
      return { answered: true, correct: ans === q.answer };
    }
    if (q.type === "multi") {
      const expected = Array.isArray(q.answer) ? q.answer : [q.answer];
      return { answered: true, correct: sameSet(ans, expected) };
    }
    if (q.type === "match") {
      const pairs = q.pairs || [];
      const ok = pairs.every((p, idx) => {
        const selectedIdx = Number(ans[idx]);
        if (!Number.isInteger(selectedIdx) || selectedIdx < 0) return false;
        const opt = (q.shuffledRights || []).find((o) => o.index === selectedIdx);
        const selRight = opt ? opt.text : (pairs[selectedIdx] ? pairs[selectedIdx].right : undefined);
        const expectedRight = p.right;
        const valA = typeof selRight === "object" ? selRight.text : selRight;
        const valB = typeof expectedRight === "object" ? expectedRight.text : expectedRight;
        if (valA !== undefined && valA === valB) return true;
        if (Array.isArray(p.acceptedMatches) && p.acceptedMatches.includes(valA)) return true;
        return false;
      });
      return { answered: true, correct: ok };
    }
    return { answered: false, correct: false };
  }

  function isQuestionLocked(q) {
    return (state.submitted && state.retryingQuestionId !== q.id)
      || (state.mode === "practice" && state.revealed.has(q.id) && state.retryingQuestionId !== q.id);
  }

  function safeStorageGet(key, fallback = null) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  }

  function safeStorageSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage may be unavailable for file URLs. */ }
  }

  function bankStorageKey(suffix) {
    return "offline-quiz:" + encodeURIComponent(state.bank?.id || state.bank?.title || "quiz") + ":" + suffix;
  }

  function persistBookmarks() {
    safeStorageSet(bankStorageKey("bookmarks"), JSON.stringify([...state.bookmarks]));
  }

  function stopQuizTimer() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateQuizTimer() {
    if (!els.timer) return;
    els.timer.textContent = "Time left: " + state.timedSeconds + "s";
    els.timer.classList.toggle("timer-warning", state.timedSeconds <= 5);
  }

  function startQuizTimer() {
    stopQuizTimer();
    state.timedSeconds = 20;
    updateQuizTimer();
    state.timerId = window.setInterval(() => {
      state.timedSeconds -= 1;
      updateQuizTimer();
      if (state.timedSeconds <= 0) nextTimedQuestion();
    }, 1000);
  }

  function stopFlashcardTimer() {
    if (state.flashcardTimerId !== null) {
      window.clearInterval(state.flashcardTimerId);
      state.flashcardTimerId = null;
    }
  }

  function flashcardAnswer(q) {
    if (q.type === "mcq" || q.type === "multi") {
      const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
      return answers.map((index) => String(q.choices?.[Number(index)] ?? "")).filter(Boolean).join("\\n");
    }
    if (q.type === "tf") return q.answer ? "True" : "False";
    if (q.type === "match") return (q.pairs || []).map((pair) => String(pair.left?.text ?? pair.left) + " → " + String(pair.right?.text ?? pair.right)).join("\\n");
    return String(q.answerText ?? q.modelAnswer ?? q.answer ?? q.explanation ?? "No correct answer available.");
  }

  function startFlashcardTimer() {
    stopFlashcardTimer();
    state.flashcardSeconds = state.flashcardLimit;
    els.flashcardTimer.textContent = "Time left: " + state.flashcardSeconds + "s";
    els.flashcardTimer.classList.toggle("timer-warning", state.flashcardSeconds <= 5);
    state.flashcardTimerId = window.setInterval(() => {
      state.flashcardSeconds -= 1;
      els.flashcardTimer.textContent = "Time left: " + state.flashcardSeconds + "s";
      els.flashcardTimer.classList.toggle("timer-warning", state.flashcardSeconds <= 5);
      if (state.flashcardSeconds <= 0) {
        state.flashcardRevealed = true;
        renderFlashcard();
      }
    }, 1000);
  }

  function renderFlashcard() {
    const q = state.flashcards[state.flashcardIndex];
    els.flashcardQuestion.replaceChildren();
    els.flashcardAnswer.replaceChildren();
    els.flashcardAnswer.hidden = true;
    els.flashcardProgress.textContent = q ? "Card " + (state.flashcardIndex + 1) + " of " + state.flashcards.length : "No questions in this quiz.";
    els.btnFlashcardShowAnswer.disabled = !q || state.flashcardRevealed;
    els.btnFlashcardPrevious.disabled = !q || state.flashcardIndex === 0;
    els.btnFlashcardNext.disabled = !q || state.flashcardIndex >= state.flashcards.length - 1;
    if (!q) {
      stopFlashcardTimer();
      return;
    }
    const prompt = document.createElement("div");
    prompt.className = "flashcard-prompt";
    appendContent(prompt, q.prompt ?? q.text ?? "Question");
    els.flashcardQuestion.append(prompt);
    appendImages(els.flashcardQuestion, q.image ?? q.images);
    if (state.flashcardRevealed) {
      els.flashcardAnswer.textContent = flashcardAnswer(q);
      els.flashcardAnswer.hidden = false;
      renderOfflineMath(els.flashcardAnswer);
    }
    const timed = state.flashcardMode === "timed";
    els.flashcardLimitControl.hidden = !timed;
    els.flashcardTimer.hidden = !timed || state.flashcardRevealed;
    if (timed && !state.flashcardRevealed) startFlashcardTimer();
    else stopFlashcardTimer();
    renderOfflineMath(els.flashcardQuestion);
  }

  function startFlashcards() {
    stopQuizTimer();
    state.flashcards = state.bankMeta.uniqueQuestions;
    state.flashcardIndex = 0;
    state.flashcardRevealed = false;
    els.quizSetup.hidden = true;
    els.quizActive.hidden = true;
    els.flashcardsView.hidden = false;
    els.btnConfigure.hidden = true;
    els.btnRestart.hidden = true;
    document.querySelectorAll('input[name="flashcard-mode"]').forEach((input) => {
      input.checked = input.value === state.flashcardMode;
    });
    els.flashcardLimit.value = String(state.flashcardLimit);
    renderFlashcard();
  }

  function returnFromFlashcards() {
    stopFlashcardTimer();
    els.flashcardsView.hidden = true;
    if (state.quizStarted) {
      els.quizActive.hidden = false;
      els.btnConfigure.hidden = false;
      els.btnRestart.hidden = false;
      if (state.mode === "timed" && !state.submitted) startQuizTimer();
    } else {
      els.quizSetup.hidden = false;
    }
  }

  function saveAttempt() {
    const attempts = readAttempts();
    const record = {
      date: new Date().toISOString(),
      mode: state.mode,
      correct: state.score.correct,
      total: state.score.total,
      totalQuestions: state.questions.length,
      percent: state.score.percent,
      timeTakenSeconds: Math.max(0, Math.floor((Date.now() - state.attemptStartedAt) / 1000)),
    };
    attempts.push(record);
    safeStorageSet(bankStorageKey("attempts"), JSON.stringify(attempts));
    renderAttemptHistory();
  }

  function readAttempts() {
    try {
      const attempts = JSON.parse(safeStorageGet(bankStorageKey("attempts"), "[]"));
      return Array.isArray(attempts) ? attempts : [];
    } catch {
      return [];
    }
  }

  function updateLatestAttempt() {
    const attempts = readAttempts();
    const latest = attempts.at(-1);
    if (!latest) return;
    latest.correct = state.score.correct;
    latest.total = state.score.total;
    latest.percent = state.score.percent;
    safeStorageSet(bankStorageKey("attempts"), JSON.stringify(attempts));
    renderAttemptHistory();
  }

  function renderAttemptHistory() {
    const attempts = readAttempts();
    els.attemptHistory.hidden = !attempts.length;
    els.attemptHistoryList.replaceChildren();
    [...attempts].reverse().forEach((attempt, index) => {
      const item = document.createElement("article");
      item.className = "attempt-history-item";
      const title = document.createElement("strong");
      title.textContent = "Attempt " + (attempts.length - index) + " · " + state.bank.title;
      const details = document.createElement("p");
      const date = new Date(attempt.date);
      details.textContent = (Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString()) +
        " · " + attempt.totalQuestions + " questions · " + attempt.correct + "/" + attempt.total +
        " correct (" + attempt.percent + "%) · " + (attempt.mode || "quiz");
      item.append(title, details);
      els.attemptHistoryList.append(item);
    });
  }

  function retryQuestion(q) {
    state.answers.delete(q.id);
    state.revealed.delete(q.id);
    state.retryingQuestionId = q.id;
    if (q.type === "match" && state.shuffleChoices && Array.isArray(q.pairs)) {
      q.shuffledRights = shuffle(q.pairs.map((pair, index) => ({ index, text: pair.right })));
    }
    render();
    requestAnimationFrame(() => document.getElementById("question-" + q.id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function nextTimedQuestion() {
    if (state.mode !== "timed" || state.submitted) return;
    const visible = state.questions.filter(matchesQuestionFilter);
    if (state.timedIndex >= visible.length - 1) {
      submitTest();
      return;
    }
    state.timedIndex += 1;
    state.activeId = visible[state.timedIndex]?.id ?? null;
    render();
    document.getElementById("question-" + state.activeId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  let jumpButtons = new Map();
  let lastActiveId = null;

  function jumpButtonClass(q) {
    const classes = ["jump-btn"];
    if (state.activeId === q.id) classes.push("is-active");
    if (gradeQuestion(q).answered) classes.push("is-answered");
    if (state.bookmarks.has(q.id)) classes.push("is-bookmarked");
    if (isQuestionLocked(q) || state.submitted) {
      const result = gradeQuestion(q);
      if (isScoredQuestion(q)) {
        if (result.correct) classes.push("is-correct");
        else if (result.answered || state.submitted) classes.push("is-incorrect");
      }
    }
    return classes.join(" ");
  }

  function updateJumpButton(q) {
    const btn = jumpButtons.get(q.id);
    if (btn) btn.className = jumpButtonClass(q);
  }

  function refreshActiveJumpButtons() {
    [lastActiveId, state.activeId].forEach((id) => {
      if (!id) return;
      const q = state.questions.find((item) => item.id === id);
      if (q) updateJumpButton(q);
    });
    const visibleQuestions = state.questions.filter(matchesQuestionFilter);
    const activeVisibleIdx = visibleQuestions.findIndex((q) => q.id === state.activeId);
    if (els.jumpPrev) els.jumpPrev.disabled = activeVisibleIdx <= 0;
    if (els.jumpNext) els.jumpNext.disabled = activeVisibleIdx === -1 || activeVisibleIdx >= visibleQuestions.length - 1;
    lastActiveId = state.activeId;
  }

  function renderJumpNav() {
    els.jumpGrid.innerHTML = "";
    jumpButtons = new Map();
    const visibleQuestions = state.questions.filter(matchesQuestionFilter);
    const frag = document.createDocumentFragment();

    visibleQuestions.forEach((q) => {
      const originalIdx = state.questions.indexOf(q);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = jumpButtonClass(q);
      btn.textContent = String(originalIdx + 1);
      btn.title = "Question " + (originalIdx + 1);
      btn.addEventListener("click", () => jumpToQuestion(q.id));
      jumpButtons.set(q.id, btn);
      frag.append(btn);
    });
    els.jumpGrid.append(frag);

    const activeVisibleIdx = visibleQuestions.findIndex((q) => q.id === state.activeId);
    if (els.jumpPrev) els.jumpPrev.disabled = activeVisibleIdx <= 0;
    if (els.jumpNext) els.jumpNext.disabled = activeVisibleIdx === -1 || activeVisibleIdx >= visibleQuestions.length - 1;
    lastActiveId = state.activeId;
  }

  function jumpToQuestion(id) {
    const card = document.getElementById("question-" + id);
    if (!card) return;
    state.activeId = id;
    refreshActiveJumpButtons();
    card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function moveStepper(delta) {
    const visible = state.questions.filter(matchesQuestionFilter);
    if (!visible.length) return;
    const curIdx = visible.findIndex((q) => q.id === state.activeId);
    const nextIdx = Math.max(0, Math.min(visible.length - 1, (curIdx === -1 ? 0 : curIdx) + delta));
    jumpToQuestion(visible[nextIdx].id);
  }

  function renderQuestionCard(q, idx) {
    const card = document.createElement("article");
    card.className = "card question-card";
    card.id = "question-" + q.id;
    card.dataset.id = q.id;

    if (!matchesQuestionFilter(q)) {
      card.classList.add("is-hidden");
    }

    const locked = isQuestionLocked(q);
    const submitted = state.submitted && state.retryingQuestionId !== q.id;
    const result = (locked || submitted) ? gradeQuestion(q) : null;

    // Header
    const top = document.createElement("div");
    top.className = "question-top";

    const kicker = document.createElement("p");
    kicker.className = "question-kicker";
    kicker.textContent = "Question " + (idx + 1);

    const bookmark = document.createElement("button");
    bookmark.type = "button";
    bookmark.className = "bookmark-btn";
    const isMarked = state.bookmarks.has(q.id);
    bookmark.setAttribute("aria-pressed", isMarked ? "true" : "false");
    bookmark.textContent = isMarked ? "★ Bookmarked" : "☆ Bookmark";
    bookmark.addEventListener("click", () => {
      const nextMarked = !state.bookmarks.has(q.id);
      if (nextMarked) state.bookmarks.add(q.id);
      else state.bookmarks.delete(q.id);
      persistBookmarks();
      bookmark.setAttribute("aria-pressed", nextMarked ? "true" : "false");
      bookmark.textContent = nextMarked ? "★ Bookmarked" : "☆ Bookmark";
      updateJumpButton(q);
      if (state.bookmarksOnly) applyVisibility();
      updateProgress();
    });

    top.append(kicker, bookmark);
    card.append(top);

    if (state.topicGrouping === "mixed") {
      const topic = rawQuestionTopic(q) || (state.bankMeta && state.bankMeta.hasPartialTopics ? "General" : "");
      if (topic) {
        const label = document.createElement("p");
        label.className = "question-topic-label";
        label.textContent = "Topic: " + topic;
        card.append(label);
      }
    }

    // Reading passage
    if (q.type === "reading") {
      const reading = document.createElement("div");
      reading.className = "reading-text";
      const text = q.text || q.prompt || "";
      reading.textContent = text;
      if (hasArabic(text)) {
        reading.dir = "rtl";
        reading.classList.add("dir-rtl");
      }
      card.append(reading);
    } else {
      const prompt = document.createElement("p");
      prompt.className = "prompt";
      appendContent(prompt, q.prompt);
      if (hasArabic(q.prompt)) {
        prompt.dir = "rtl";
        prompt.classList.add("dir-rtl");
      }
      card.append(prompt);
    }

    appendImages(card, q.image ?? q.images);

    // Options / Answers Body
    const currentAns = state.answers.get(q.id);

    if (q.type === "mcq") {
      const list = document.createElement("ul");
      list.className = "choices";
      (q.choiceOrder || []).forEach((origIdx) => {
        const label = q.choices[origIdx];
        const item = document.createElement("li");
        const lbl = document.createElement("label");
        lbl.className = "choice";

        if (locked || submitted) {
          const isExpected = Array.isArray(q.answer)
            ? q.answer.includes(origIdx)
            : (q.acceptedAnswers ? q.acceptedAnswers.includes(origIdx) : origIdx === q.answer);
          if (isExpected) lbl.classList.add("correct");
          else if (currentAns === origIdx && result && !result.correct) lbl.classList.add("incorrect");
        }

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "answer-" + q.id;
        input.value = String(origIdx);
        input.checked = currentAns === origIdx;
        input.disabled = locked || submitted;
        input.addEventListener("change", () => {
          state.answers.set(q.id, origIdx);
          updateJumpButton(q);
          updateProgress();
        });

        const span = document.createElement("span");
        appendContent(span, label, "choice-images");
        if (hasArabic(label)) {
          lbl.dir = "rtl";
          lbl.classList.add("dir-rtl");
        }

        lbl.append(input, span);
        item.append(lbl);
        list.append(item);
      });
      card.append(list);
    } else if (q.type === "tf") {
      const list = document.createElement("ul");
      list.className = "choices";
      (q.tfOptions || [true, false]).forEach((val) => {
        const item = document.createElement("li");
        const lbl = document.createElement("label");
        lbl.className = "choice";

        if (locked || submitted) {
          if (val === q.answer) lbl.classList.add("correct");
          else if (currentAns === val && result && !result.correct) lbl.classList.add("incorrect");
        }

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "answer-" + q.id;
        input.value = String(val);
        input.checked = currentAns === val;
        input.disabled = locked || submitted;
        input.addEventListener("change", () => {
          state.answers.set(q.id, val);
          updateJumpButton(q);
          updateProgress();
        });

        const span = document.createElement("span");
        span.textContent = q.choices?.[val ? 0 : 1] ?? (val ? "True" : "False");

        lbl.append(input, span);
        item.append(lbl);
        list.append(item);
      });
      card.append(list);
    } else if (q.type === "multi") {
      const list = document.createElement("ul");
      list.className = "choices";
      const selSet = new Set(Array.isArray(currentAns) ? currentAns : []);
      const expSet = new Set(Array.isArray(q.answer) ? q.answer : [q.answer]);

      (q.choiceOrder || []).forEach((origIdx) => {
        const label = q.choices[origIdx];
        const item = document.createElement("li");
        const lbl = document.createElement("label");
        lbl.className = "choice";

        if (locked || submitted) {
          if (expSet.has(origIdx)) lbl.classList.add("correct");
          else if (selSet.has(origIdx)) lbl.classList.add("incorrect");
        }

        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = selSet.has(origIdx);
        input.disabled = locked || submitted;
        input.addEventListener("change", () => {
          const next = new Set(Array.isArray(state.answers.get(q.id)) ? state.answers.get(q.id) : []);
          if (input.checked) next.add(origIdx);
          else next.delete(origIdx);
          state.answers.set(q.id, [...next]);
          updateJumpButton(q);
          updateProgress();
        });

        const span = document.createElement("span");
        appendContent(span, label, "choice-images");
        if (hasArabic(label)) {
          lbl.dir = "rtl";
          lbl.classList.add("dir-rtl");
        }

        lbl.append(input, span);
        item.append(lbl);
        list.append(item);
      });
      card.append(list);
    } else if (q.type === "match") {
      const wrap = document.createElement("div");
      const pairs = q.pairs || [];
      const userMatches = Array.isArray(currentAns) ? currentAns : pairs.map(() => "");

      pairs.forEach((pair, pairIdx) => {
        const row = document.createElement("div");
        row.className = "match-row";

        const left = document.createElement("div");
        left.className = "match-left";
        appendContent(left, pair.left, "choice-images");
        if (hasArabic(pair.left)) {
          left.dir = "rtl";
          left.classList.add("dir-rtl");
        }

        const select = document.createElement("select");
        select.disabled = locked || submitted;
        select.innerHTML = '<option value="">Select a match</option>';

        (q.shuffledRights || []).forEach((r) => {
          const opt = document.createElement("option");
          opt.value = String(r.index);
          opt.textContent = typeof r.text === "object" ? (r.text.text || "") : String(r.text);
          select.append(opt);
        });

        select.value = userMatches[pairIdx] !== undefined ? String(userMatches[pairIdx]) : "";

        let feedbackEl = null;
        if (locked || submitted) {
          const hasAnswer = userMatches[pairIdx] !== "" && userMatches[pairIdx] !== undefined;
          const valB = typeof pair.right === "object" ? pair.right.text : pair.right;
          let isOk = false;
          if (hasAnswer) {
            const selIdx = Number(userMatches[pairIdx]);
            const opt = (q.shuffledRights || []).find((o) => o.index === selIdx);
            const selRight = opt ? opt.text : (pairs[selIdx] ? pairs[selIdx].right : undefined);
            const valA = typeof selRight === "object" ? selRight.text : selRight;
            isOk = (valA !== undefined && valA === valB)
              || (Array.isArray(pair.acceptedMatches) && pair.acceptedMatches.includes(valA));
          }
          select.style.borderColor = isOk ? "var(--ok)" : "var(--err)";
          feedbackEl = document.createElement("div");
          feedbackEl.style.gridColumn = "1 / -1";
          feedbackEl.style.fontSize = "0.9rem";
          feedbackEl.style.padding = "0.25rem 0.5rem";
          feedbackEl.style.borderRadius = "6px";
          feedbackEl.style.color = isOk ? "var(--ok)" : "var(--err)";
          if (!isOk) feedbackEl.style.background = "var(--err-bg, rgba(220, 38, 38, 0.08))";
          const expectedLabel = valB !== undefined ? String(valB) : "";
          feedbackEl.textContent = isOk
            ? "✓ Correct: " + expectedLabel
            : (hasAnswer ? "✗ Incorrect" : "✗ Not answered") + " — Correct match: " + expectedLabel;
        }

        select.addEventListener("change", () => {
          const next = [...(state.answers.get(q.id) || pairs.map(() => ""))];
          next[pairIdx] = select.value === "" ? "" : Number(select.value);
          state.answers.set(q.id, next);
          updateJumpButton(q);
          updateProgress();
        });

        row.append(left, select);
        if (feedbackEl) row.append(feedbackEl);
        wrap.append(row);
      });
      card.append(wrap);
    } else if (q.type === "numeric") {
      const hint = document.createElement("p");
      hint.className = "writing-hint";
      hint.textContent = q.hint || "Enter a numeric value.";
      const input = document.createElement("input");
      input.type = "text";
      input.className = "numeric-answer";
      input.value = currentAns || "";
      input.placeholder = "Enter your answer";
      input.disabled = locked || submitted;
      if (locked || submitted) {
        input.classList.add(result && result.correct ? "correct" : "incorrect");
      }
      input.addEventListener("input", () => {
        state.answers.set(q.id, input.value);
        updateJumpButton(q);
        updateProgress();
      });
      card.append(hint, input);

      if (locked || submitted) {
        const model = document.createElement("div");
        model.className = "model-answer";
        const heading = document.createElement("strong");
        heading.textContent = "Correct answer:";
        const ansDisplay = q.answerText ?? (Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers[0] : q.answer);
        model.append(heading, document.createTextNode(" " + String(ansDisplay ?? "")));
        card.append(model);
      }
    } else if (q.type === "writing" || q.type === "code" || q.type === "code-writing") {
      const isCode = q.type !== "writing";
      const area = document.createElement("textarea");
      area.placeholder = isCode ? "Write your code here..." : "Write your answer here...";
      area.value = currentAns || "";
      if (isCode) {
        area.setAttribute("autocapitalize", "off");
        area.setAttribute("autocorrect", "off");
        area.spellcheck = false;
      }
      area.disabled = locked || submitted;
      area.addEventListener("input", () => {
        state.answers.set(q.id, area.value);
        updateJumpButton(q);
        updateProgress();
      });
      card.append(area);
    }

    // Explanations & Model Answers
    if (locked || submitted) {
      if (q.explanation) {
        const exp = document.createElement("div");
        exp.className = "explanation";
        exp.innerHTML = "<strong>Explanation</strong>";
        appendContent(exp, q.explanation);
        appendImages(exp, q.explanationImages, "answer-images");
        if (hasArabic(q.explanation)) {
          exp.dir = "rtl";
          exp.classList.add("dir-rtl");
        }
        card.append(exp);
      }

      if (q.type === "writing" && q.modelAnswer) {
        const model = document.createElement("div");
        model.className = "model-answer";
        model.innerHTML = "<strong>Model Answer</strong>";
        appendContent(model, q.modelAnswer);
        appendImages(model, q.modelAnswerImages ?? q.answerImages, "answer-images");
        if (hasArabic(q.modelAnswer)) {
          model.dir = "rtl";
          model.classList.add("dir-rtl");
        }
        card.append(model);
      }

      if ((q.type === "code" || q.type === "code-writing") && (q.answer || q.modelAnswer || q.acceptedAnswers)) {
        const model = document.createElement("div");
        model.className = "model-answer";
        const heading = document.createElement("strong");
        heading.textContent = "Expected Code";
        model.append(heading, document.createTextNode(expectedCode(q)));
        card.append(model);
      }
    }

    // Bottom Card Actions & Feedback
    const actions = document.createElement("div");
    actions.className = "card-actions";

    if (((state.mode === "practice" && !state.submitted && !locked) || state.retryingQuestionId === q.id) && q.type !== "reading") {
      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "btn btn-secondary";
      checkBtn.textContent = state.retryingQuestionId === q.id ? "Submit retry" : "Check";
      checkBtn.disabled = locked;
      checkBtn.addEventListener("click", () => {
        const g = gradeQuestion(q);
        if (!g.answered && q.type !== "writing") {
          fb.textContent = "Choose an answer first.";
          fb.className = "feedback warn";
          return;
        }
        state.revealed.add(q.id);
        const isRetry = state.retryingQuestionId === q.id;
        state.retryingQuestionId = null;
        if (isRetry && state.submitted) {
          const visible = state.questions.filter(matchesQuestionFilter);
          const scored = (visible.length ? visible : state.questions).filter(isScoredQuestion);
          const correct = scored.filter((question) => gradeQuestion(question).correct).length;
          const total = scored.length;
          state.score = { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
          updateLatestAttempt();
        }
        const newCard = renderQuestionCard(q, idx);
        card.replaceWith(newCard);
        renderOfflineMath(newCard);
        updateJumpButton(q);
        updateProgress();
      });
      actions.append(checkBtn);
    }

    if (result && result.answered && !result.correct && (state.revealed.has(q.id) || state.submitted) && state.retryingQuestionId !== q.id) {
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn-ghost";
      retryBtn.textContent = "Retry Question";
      retryBtn.addEventListener("click", () => retryQuestion(q));
      actions.append(retryBtn);
    }

    const fb = document.createElement("p");
    fb.className = "feedback";
    if (locked || submitted) {
      if (q.type === "writing") {
        fb.textContent = submitted ? "Writing is self-graded." : "Model answer shown — grade this one yourself.";
        fb.classList.add("warn");
      } else if (result) {
        fb.textContent = result.correct ? "Correct." : (state.submitted ? "Incorrect." : "Not quite — see correct answer above.");
        fb.classList.add(result.correct ? "ok" : "err");
      }
    } else {
      fb.hidden = true;
    }
    actions.append(fb);

    card.append(actions);
    return card;
  }

  function updateProgress() {
    const visible = state.questions.filter(matchesQuestionFilter);
    const total = state.questions.length;
    const isFiltered = visible.length !== total;
    const answered = visible.filter((q) => gradeQuestion(q).answered).length;
    const countStr = state.mode === "timed"
      ? "Question " + Math.min(state.timedIndex + 1, visible.length) + " of " + visible.length
      : (isFiltered ? (visible.length + " of " + total + " questions shown") : (total + " questions"));
    els.progress.textContent = countStr + " · " + answered + " answered · " + state.bookmarks.size + " bookmarked";

    if (state.submitted && state.score) {
      els.score.hidden = false;
      els.score.textContent = state.score.total === 0
        ? "Submitted — no auto-scored items."
        : "Score: " + state.score.correct + " / " + state.score.total + " (" + state.score.percent + "%)";
    } else {
      els.score.hidden = true;
    }
  }

  function contentText(value) {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value)) return value.map(contentText).filter(Boolean).join(" ");
    if (typeof value === "object") return contentText(value.text ?? value.value ?? "");
    return String(value);
  }

  function searchableFields(q) {
    const fields = [
      contentText(q.prompt ?? q.text ?? q.passage),
      ...(q.choices || []).map(contentText),
      ...(q.options || []).map(contentText),
      ...(q.pairs || []).flatMap((pair) => [contentText(pair.left), contentText(pair.right)]),
      contentText(q.answerText),
      contentText(q.modelAnswer),
      contentText(q.explanation),
    ];
    if ((q.type === "mcq" || q.type === "multi") && Array.isArray(q.choices)) {
      const indexes = Array.isArray(q.answer) ? q.answer : [q.answer];
      indexes.forEach((index) => {
        if (Number.isInteger(Number(index))) fields.push(contentText(q.choices[Number(index)]));
      });
    } else if (q.answer !== undefined && typeof q.answer !== "number") {
      fields.push(contentText(q.answer));
    }
    return fields.filter(Boolean);
  }

  function renderQuestionSearchResults() {
    const term = els.questionSearch.value.trim().toLocaleLowerCase();
    const results = els.questionSearchResults;
    results.replaceChildren();
    results.hidden = !term;
    if (!term) return;
    const matches = state.questions.filter((q) => searchableFields(q).some((field) => field.toLocaleLowerCase().includes(term)));
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "question-search-empty";
      empty.textContent = "No questions found.";
      results.append(empty);
      return;
    }
    matches.forEach((q) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "question-search-result";
      button.setAttribute("role", "option");
      const title = document.createElement("span");
      title.className = "question-search-result-title";
      title.textContent = "Question " + (state.questions.indexOf(q) + 1) + (rawQuestionTopic(q) ? " · " + rawQuestionTopic(q) : "");
      const match = document.createElement("span");
      match.className = "question-search-result-match";
      match.textContent = searchableFields(q).find((field) => field.toLocaleLowerCase().includes(term));
      button.append(title, match);
      button.addEventListener("click", () => {
        state.bookmarksOnly = false;
        els.bookmarksOnly.checked = false;
        if (state.mode === "timed") {
          const visible = state.questions.filter(matchesQuestionFilter);
          state.timedIndex = visible.findIndex((item) => item.id === q.id);
          state.activeId = q.id;
          render();
        } else {
          jumpToQuestion(q.id);
        }
        document.getElementById("question-" + q.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      results.append(button);
    });
  }

  function applyVisibility() {
    state.questions.forEach((q) => {
      const card = document.getElementById("question-" + q.id);
      if (!card) return;
      card.classList.toggle("is-hidden", !matchesQuestionFilter(q));
    });
    const visible = state.questions.filter(matchesQuestionFilter);
    const visibleTopicCounts = new Map();
    visible.forEach((q) => {
      if (q._displayTopic) {
        visibleTopicCounts.set(q._displayTopic, (visibleTopicCounts.get(q._displayTopic) || 0) + 1);
      }
    });
    if (els.questionList) {
      els.questionList.querySelectorAll(".question-section").forEach((h) => {
        const topic = h.dataset.topic;
        const count = visibleTopicCounts.get(topic) || 0;
        h.classList.toggle("is-hidden", count === 0);
        const countEl = h.querySelector(".topic-section-count");
        if (countEl && count > 0) {
          countEl.textContent = count + " " + (count === 1 ? "question" : "questions");
        }
      });
    }
    const visibleIds = visible.map((q) => q.id);
    if (visibleIds.length && !visibleIds.includes(state.activeId)) {
      state.activeId = visibleIds[0];
    }
    renderJumpNav();
    updateProgress();
    els.emptyFilter.hidden = visible.length > 0;
    if (visible.length === 0) {
      els.emptyFilter.textContent = state.bookmarksOnly
        ? "No bookmarked questions yet. Star a question to save it here."
        : "No questions match the selected filter.";
    }
  }

  function renderCheckboxChip(labelText, count, checked, onToggle) {
    const chip = document.createElement("label");
    chip.className = "filter-chip " + (checked ? "is-active" : "");

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", () => {
      onToggle(input.checked);
      chip.classList.toggle("is-active", input.checked);
    });

    const span = document.createElement("span");
    span.textContent = labelText;

    const badge = document.createElement("span");
    badge.className = "chip-count";
    badge.textContent = String(count);

    chip.append(input, span, badge);
    return chip;
  }

  function renderQuizFilters() {
    const meta = state.bankMeta;
    if (!state.bank || !meta || !meta.uniqueQuestions.length) {
      if (els.quizFilterContainer) els.quizFilterContainer.hidden = true;
      return;
    }

    els.quizFilterContainer.hidden = false;

    if (els.quizTypeFilters && els.quizTypeButtons) {
      if (meta.typeCounts.size) {
        els.quizTypeFilters.hidden = false;
        els.quizTypeButtons.innerHTML = "";
        meta.sortedTypes.forEach((typeKey) => {
          const count = meta.typeCounts.get(typeKey);
          const label = TYPE_LABELS[typeKey] || typeKey;
          els.quizTypeButtons.append(renderCheckboxChip(
            label,
            count,
            state.selectedTypes.has(typeKey),
            (isChecked) => {
              if (isChecked) state.selectedTypes.add(typeKey);
              else state.selectedTypes.delete(typeKey);
              updateSetupSummary();
            }
          ));
        });
      } else {
        els.quizTypeFilters.hidden = true;
      }
    }

    if (els.quizTopicFilters && els.quizTopicButtons) {
      if (meta.hasTopics) {
        els.quizTopicFilters.hidden = false;
        els.quizTopicButtons.innerHTML = "";
        meta.topicCounts.forEach((count, topicName) => {
          els.quizTopicButtons.append(renderCheckboxChip(
            topicName,
            count,
            state.selectedTopics.has(topicName),
            (isChecked) => {
              if (isChecked) state.selectedTopics.add(topicName);
              else state.selectedTopics.delete(topicName);
              updateSetupSummary();
            }
          ));
        });
      } else {
        els.quizTopicFilters.hidden = true;
      }
    }
  }

  function syncTopicGroupingControls() {
    const meta = state.bankMeta;
    const hasMultipleTopics = meta.topicCounts.size > 1;
    document.querySelectorAll('input[name="topic-grouping"]').forEach((input) => {
      input.checked = input.value === state.topicGrouping;
      input.disabled = !meta.hasTopics;
    });
    if (els.topicGroupingNote) {
      if (!meta.hasTopics) {
        els.topicGroupingNote.textContent = "This bank has no topic sections — questions appear in one continuous list.";
        els.topicGroupingNote.hidden = false;
      } else if (!hasMultipleTopics) {
        els.topicGroupingNote.textContent = "This bank has a single topic section.";
        els.topicGroupingNote.hidden = false;
      } else {
        els.topicGroupingNote.hidden = true;
      }
    }
  }

  function syncShuffleControls() {
    const meta = state.bankMeta;
    if (els.shuffleQ) els.shuffleQ.checked = state.shuffleQuestions;
    if (els.shuffleC) els.shuffleC.checked = state.shuffleChoices;

    const canShuffleTopics = meta.topicCounts.size > 1 && state.topicGrouping === "grouped";
    if (els.shuffleT) {
      els.shuffleT.checked = state.shuffleTopics;
      els.shuffleT.disabled = !canShuffleTopics;
    }
    if (els.shuffleTOption) {
      els.shuffleTOption.classList.toggle("is-disabled", !canShuffleTopics);
    }
    if (els.shuffleTHint) {
      if (!meta.hasTopics || meta.topicCounts.size <= 1) {
        els.shuffleTHint.textContent = "Requires multiple topics in this bank.";
      } else if (state.topicGrouping !== "grouped") {
        els.shuffleTHint.textContent = "Applies only when Group by Topic is selected.";
      } else {
        els.shuffleTHint.textContent = "Randomize the order of topic sections when Group by Topic is enabled.";
      }
    }
  }

  function formatSelectedTypesText(meta) {
    if (!state.selectedTypes.size) return "None";
    if (state.selectedTypes.size === meta.sortedTypes.length) return "All (" + meta.sortedTypes.length + ")";
    return meta.sortedTypes.filter((t) => state.selectedTypes.has(t)).map((t) => TYPE_LABELS[t] || t).join(", ");
  }

  function formatSelectedTopicsText(meta) {
    if (!meta.hasTopics) return "No topic sections";
    const allTopics = [...meta.topicCounts.keys()];
    if (!state.selectedTopics.size) return "None";
    if (state.selectedTopics.size === allTopics.length) return "All (" + allTopics.length + ")";
    const selected = allTopics.filter((t) => state.selectedTopics.has(t));
    if (selected.length <= 3) return selected.join(", ");
    return selected.slice(0, 2).join(", ") + " +" + (selected.length - 2) + " more";
  }

  function updateSetupSummary() {
    const meta = state.bankMeta;
    if (!meta) return;
    const total = meta.uniqueQuestions.length;
    const matchCount = getFilteredQuestions().length;

    if (els.setupMatchCount) {
      els.setupMatchCount.textContent = matchCount + " of " + total + " questions selected";
      els.setupMatchCount.classList.toggle("is-empty", matchCount === 0);
    }

    if (els.setupSummaryDetails) {
      els.setupSummaryDetails.innerHTML = "";
      const pills = [
        ["Types", formatSelectedTypesText(meta)],
        ...(meta.hasTopics ? [["Topics", formatSelectedTopicsText(meta)]] : []),
        ["Organization", meta.hasTopics ? (state.topicGrouping === "grouped" ? "Group by Topic" : "Mixed Topics") : "Single list"],
        ["Shuffle Questions", state.shuffleQuestions ? "On" : "Off"],
        ["Shuffle Choices", state.shuffleChoices ? "On" : "Off"],
        ...(meta.topicCounts.size > 1 && state.topicGrouping === "grouped"
          ? [["Shuffle Topics", state.shuffleTopics ? "On" : "Off"]]
          : []),
      ];
      pills.forEach(([label, value]) => {
        const pill = document.createElement("span");
        pill.className = "summary-pill";
        const strong = document.createElement("strong");
        strong.textContent = label + ":";
        pill.append(strong, document.createTextNode(" " + value));
        els.setupSummaryDetails.append(pill);
      });
    }

    if (els.setupWarning) {
      if (matchCount === 0) {
        els.setupWarning.hidden = false;
        if (!state.selectedTypes.size && meta.hasTopics && !state.selectedTopics.size) {
          els.setupWarning.textContent = "Select at least one question type and one topic to start the quiz.";
        } else if (!state.selectedTypes.size) {
          els.setupWarning.textContent = "Select at least one question type to start the quiz.";
        } else if (meta.hasTopics && !state.selectedTopics.size) {
          els.setupWarning.textContent = "Select at least one topic to start the quiz.";
        } else {
          els.setupWarning.textContent = "No questions match the combined type and topic filters.";
        }
      } else {
        els.setupWarning.hidden = true;
      }
    }

    if (els.btnStartQuiz) {
      els.btnStartQuiz.disabled = matchCount === 0;
    }
  }

  function renderActiveConfigSummary() {
    if (!els.activeConfigSummary || !state.bankMeta) return;
    const meta = state.bankMeta;
    els.activeConfigSummary.innerHTML = "";
    const modeLabel = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
    const shuffles = [];
    if (state.shuffleQuestions) shuffles.push("Questions");
    if (state.shuffleChoices) shuffles.push("Choices");
    if (meta.topicCounts.size > 1 && state.topicGrouping === "grouped" && state.shuffleTopics) shuffles.push("Topics");

    const pills = [
      ["Mode", modeLabel],
      ["Types", formatSelectedTypesText(meta)],
      ...(meta.hasTopics ? [["Topics", formatSelectedTopicsText(meta)]] : []),
      ...(meta.hasTopics ? [["Organization", state.topicGrouping === "grouped" ? "Group by Topic" : "Mixed Topics"]] : []),
      ["Shuffle", shuffles.length ? shuffles.join(", ") : "Off"],
    ];

    pills.forEach(([label, value]) => {
      const pill = document.createElement("span");
      pill.className = "config-pill";
      const strong = document.createElement("strong");
      strong.textContent = label + ":";
      pill.append(strong, document.createTextNode(" " + value));
      els.activeConfigSummary.append(pill);
    });
  }

  function showSetupView(show) {
    if (els.quizSetup) els.quizSetup.hidden = !show;
    if (els.quizActive) els.quizActive.hidden = show;
    if (els.btnConfigure) els.btnConfigure.hidden = show;
    if (els.btnRestart) els.btnRestart.hidden = show;
    if (els.btnResume) els.btnResume.hidden = !(show && state.hasActiveAttempt);
    if (els.btnStartQuiz) {
      els.btnStartQuiz.textContent = state.hasActiveAttempt ? "Apply & Start Quiz" : "Start Quiz";
    }
  }

  function observeQuestions() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.dataset.id;
      if (id && id !== state.activeId) {
        state.activeId = id;
        refreshActiveJumpButtons();
      }
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] });

    document.querySelectorAll(".question-card").forEach((c) => observer.observe(c));
  }

  function render() {
    renderPinnedReference();
    renderActiveConfigSummary();
    updateProgress();
    els.btnSubmit.hidden = state.mode !== "test" || state.submitted;
    els.btnNextTimed.hidden = state.mode !== "timed" || state.submitted;
    els.btnFinishPractice.hidden = state.mode !== "practice" || state.submitted;
    els.timer.hidden = state.mode !== "timed" || state.submitted;
    document.getElementById("jump-nav").hidden = state.mode === "timed";
    renderQuestionSearchResults();

    const topicTotals = new Map();
    if (state.topicGrouping === "grouped") {
      state.questions.forEach((q) => {
        if (q._displayTopic) {
          topicTotals.set(q._displayTopic, (topicTotals.get(q._displayTopic) || 0) + 1);
        }
      });
    }

    const frag = document.createDocumentFragment();
    const mathTargets = [];
    let prevTopic = null;

    const renderQuestions = state.mode === "timed"
      ? [state.questions.filter(matchesQuestionFilter)[state.timedIndex]].filter(Boolean)
      : state.questions;
    renderQuestions.forEach((q) => {
      const idx = state.questions.indexOf(q);
      if (state.topicGrouping === "grouped" && q._displayTopic && q._displayTopic !== prevTopic) {
        const secHeading = document.createElement("h2");
        secHeading.className = "question-section";
        secHeading.dataset.topic = q._displayTopic;
        const titleSpan = document.createElement("span");
        titleSpan.textContent = q._displayTopic;
        const countSpan = document.createElement("span");
        countSpan.className = "topic-section-count";
        const count = topicTotals.get(q._displayTopic) || 0;
        countSpan.textContent = count + " " + (count === 1 ? "question" : "questions");
        secHeading.append(titleSpan, countSpan);
        frag.append(secHeading);
        prevTopic = q._displayTopic;
      }
      const card = renderQuestionCard(q, idx);
      frag.append(card);
      if (!card.classList.contains("is-hidden")) mathTargets.push(card);
    });

    els.questionList.replaceChildren(frag);
    applyVisibility();
    observeQuestions();
    scheduleOfflineMathBatch(mathTargets);
    renderAttemptHistory();
    if (state.mode === "timed" && !state.submitted) {
      els.btnNextTimed.textContent = state.timedIndex >= state.questions.filter(matchesQuestionFilter).length - 1 ? "Finish" : "Next question";
      startQuizTimer();
    }
  }

  function startQuizAttempt() {
    if (!getFilteredQuestions().length) {
      showSetupView(true);
      updateSetupSummary();
      return;
    }
    state.questions = prepareQuestions();
    state.answers.clear();
    state.revealed.clear();
    state.retryingQuestionId = null;
    state.submitted = false;
    state.score = null;
    state.quizStarted = true;
    state.hasActiveAttempt = true;
    state.timedIndex = 0;
    state.attemptStartedAt = Date.now();
    els.flashcardsView.hidden = true;
    state.activeId = state.questions[0]?.id || null;
    showSetupView(false);
    render();
  }

  function submitTest() {
    if (state.submitted) return;
    stopQuizTimer();
    state.submitted = true;
    const visible = state.questions.filter(matchesQuestionFilter);
    const target = visible.length ? visible : state.questions;
    const scored = target.filter(isScoredQuestion);
    const correct = scored.filter((q) => gradeQuestion(q).correct).length;
    const total = scored.length;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    state.score = { correct, total, percent };
    saveAttempt();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finishPractice() {
    if (state.mode !== "practice" || state.submitted) return;
    submitTest();
  }

  function init() {
    try {
      state.bank = parseBankData();
      state.bankMeta = getBankMetadata(state.bank);
      state.selectedTypes = new Set(state.bankMeta.sortedTypes);
      state.selectedTopics = new Set(state.bankMeta.topicCounts.keys());
      const savedMode = safeStorageGet(bankStorageKey("mode"), "practice");
      state.mode = ["practice", "test", "timed"].includes(savedMode) ? savedMode : "practice";
      state.shuffleQuestions = safeStorageGet(bankStorageKey("shuffle-questions"), "1") !== "0";
      state.shuffleChoices = safeStorageGet(bankStorageKey("shuffle-choices"), "1") !== "0";
      state.shuffleTopics = safeStorageGet(bankStorageKey("shuffle-topics"), "1") !== "0";
      state.topicGrouping = safeStorageGet(bankStorageKey("topic-grouping"), "grouped") === "mixed" ? "mixed" : "grouped";
      state.bookmarksOnly = safeStorageGet(bankStorageKey("bookmarks-only"), "0") === "1";
      try {
        const savedBookmarks = JSON.parse(safeStorageGet(bankStorageKey("bookmarks"), "[]"));
        state.bookmarks = new Set(Array.isArray(savedBookmarks) ? savedBookmarks : []);
      } catch {
        state.bookmarks = new Set();
      }
      state.flashcardLimit = Math.min(300, Math.max(5, Number(safeStorageGet(bankStorageKey("flashcard-limit"), "15")) || 15));

      els.questionList = document.getElementById("questions");
      els.jumpGrid = document.getElementById("jump-grid");
      els.progress = document.getElementById("progress");
      els.score = document.getElementById("score");
      els.btnSubmit = document.getElementById("btn-submit");
      els.btnRestart = document.getElementById("btn-restart");
      els.btnConfigure = document.getElementById("btn-configure-quiz");
      els.btnResume = document.getElementById("btn-resume-quiz");
      els.btnStartQuiz = document.getElementById("btn-start-quiz");
      els.quizSetup = document.getElementById("quiz-setup");
      els.quizActive = document.getElementById("quiz-active");
      els.activeConfigSummary = document.getElementById("active-config-summary");
      els.emptyFilter = document.getElementById("empty");
      els.jumpPrev = document.getElementById("jump-prev");
      els.jumpNext = document.getElementById("jump-next");
      els.shuffleQ = document.getElementById("shuffle-questions");
      els.shuffleC = document.getElementById("shuffle-choices");
      els.shuffleT = document.getElementById("shuffle-topics");
      els.shuffleTOption = document.getElementById("shuffle-topics-option");
      els.shuffleTHint = document.getElementById("shuffle-topics-hint");
      els.topicGroupingNote = document.getElementById("topic-grouping-note");
      els.setupMatchCount = document.getElementById("setup-match-count");
      els.setupSummaryDetails = document.getElementById("setup-summary-details");
      els.setupWarning = document.getElementById("setup-warning");
      els.bookmarksOnly = document.getElementById("bookmarks-only");
      els.timer = document.getElementById("timer");
      els.btnNextTimed = document.getElementById("btn-next-timed");
      els.btnFinishPractice = document.getElementById("btn-finish-practice");
      els.questionSearch = document.getElementById("question-search");
      els.questionSearchResults = document.getElementById("question-search-results");
      els.attemptHistory = document.getElementById("attempt-history");
      els.attemptHistoryList = document.getElementById("attempt-history-list");
      els.flashcardsView = document.getElementById("flashcards-view");
      els.flashcardProgress = document.getElementById("flashcard-progress");
      els.flashcardQuestion = document.getElementById("flashcard-question");
      els.flashcardAnswer = document.getElementById("flashcard-answer");
      els.flashcardTimer = document.getElementById("flashcard-timer");
      els.flashcardLimit = document.getElementById("flashcard-limit");
      els.flashcardLimitControl = document.getElementById("flashcard-limit-control");
      els.btnStartFlashcards = document.getElementById("btn-start-flashcards");
      els.btnBackToQuiz = document.getElementById("btn-back-to-quiz");
      els.btnFlashcardPrevious = document.getElementById("btn-flashcard-previous");
      els.btnFlashcardShowAnswer = document.getElementById("btn-flashcard-show-answer");
      els.btnFlashcardNext = document.getElementById("btn-flashcard-next");
      els.btnFlashcardShuffle = document.getElementById("btn-flashcard-shuffle");
      els.btnFlashcardRestart = document.getElementById("btn-flashcard-restart");
      els.quizFilterContainer = document.getElementById("quiz-filter-container");
      els.quizTypeFilters = document.getElementById("quiz-type-filters");
      els.quizTypeButtons = document.getElementById("quiz-type-buttons");
      els.quizTopicFilters = document.getElementById("quiz-topic-filters");
      els.quizTopicButtons = document.getElementById("quiz-topic-buttons");

      const btnTypesAll = document.getElementById("btn-types-all");
      const btnTypesClear = document.getElementById("btn-types-clear");
      const btnTopicsAll = document.getElementById("btn-topics-all");
      const btnTopicsClear = document.getElementById("btn-topics-clear");

      if (btnTypesAll) btnTypesAll.addEventListener("click", () => {
        state.selectedTypes = new Set(state.bankMeta.sortedTypes);
        renderQuizFilters();
        updateSetupSummary();
      });
      if (btnTypesClear) btnTypesClear.addEventListener("click", () => {
        state.selectedTypes.clear();
        renderQuizFilters();
        updateSetupSummary();
      });
      if (btnTopicsAll) btnTopicsAll.addEventListener("click", () => {
        state.selectedTopics = new Set(state.bankMeta.topicCounts.keys());
        renderQuizFilters();
        updateSetupSummary();
      });
      if (btnTopicsClear) btnTopicsClear.addEventListener("click", () => {
        state.selectedTopics.clear();
        renderQuizFilters();
        updateSetupSummary();
      });

      document.querySelectorAll('input[name="mode"]').forEach((input) => {
        input.checked = input.value === state.mode;
        input.addEventListener("change", () => {
          state.mode = input.value;
          safeStorageSet(bankStorageKey("mode"), state.mode);
        });
      });

      document.querySelectorAll('input[name="topic-grouping"]').forEach((input) => {
        input.checked = input.value === state.topicGrouping;
        input.addEventListener("change", () => {
          state.topicGrouping = input.value === "mixed" ? "mixed" : "grouped";
          safeStorageSet(bankStorageKey("topic-grouping"), state.topicGrouping);
          syncShuffleControls();
          updateSetupSummary();
        });
      });

      els.shuffleQ.addEventListener("change", (e) => {
        state.shuffleQuestions = e.target.checked;
        safeStorageSet(bankStorageKey("shuffle-questions"), state.shuffleQuestions ? "1" : "0");
        updateSetupSummary();
      });

      els.shuffleC.addEventListener("change", (e) => {
        state.shuffleChoices = e.target.checked;
        safeStorageSet(bankStorageKey("shuffle-choices"), state.shuffleChoices ? "1" : "0");
        updateSetupSummary();
      });

      if (els.shuffleT) {
        els.shuffleT.addEventListener("change", (e) => {
          state.shuffleTopics = e.target.checked;
          safeStorageSet(bankStorageKey("shuffle-topics"), state.shuffleTopics ? "1" : "0");
          updateSetupSummary();
        });
      }

      els.bookmarksOnly.checked = state.bookmarksOnly;
      els.bookmarksOnly.addEventListener("change", (e) => {
        state.bookmarksOnly = e.target.checked;
        safeStorageSet(bankStorageKey("bookmarks-only"), state.bookmarksOnly ? "1" : "0");
        applyVisibility();
      });

      if (els.jumpPrev) els.jumpPrev.addEventListener("click", () => moveStepper(-1));
      if (els.jumpNext) els.jumpNext.addEventListener("click", () => moveStepper(1));
      els.btnSubmit.addEventListener("click", submitTest);
      els.btnNextTimed.addEventListener("click", nextTimedQuestion);
      els.btnFinishPractice.addEventListener("click", finishPractice);
      if (els.btnStartQuiz) els.btnStartQuiz.addEventListener("click", startQuizAttempt);
      if (els.btnRestart) els.btnRestart.addEventListener("click", startQuizAttempt);
      if (els.btnConfigure) els.btnConfigure.addEventListener("click", () => {
        stopQuizTimer();
        showSetupView(true);
      });
      if (els.btnResume) els.btnResume.addEventListener("click", () => {
        showSetupView(false);
        if (state.mode === "timed" && !state.submitted) startQuizTimer();
      });
      els.btnStartFlashcards.addEventListener("click", startFlashcards);
      els.btnBackToQuiz.addEventListener("click", returnFromFlashcards);
      els.btnFlashcardShowAnswer.addEventListener("click", () => {
        state.flashcardRevealed = true;
        stopFlashcardTimer();
        renderFlashcard();
      });
      els.btnFlashcardPrevious.addEventListener("click", () => {
        if (state.flashcardIndex <= 0) return;
        state.flashcardIndex -= 1;
        state.flashcardRevealed = false;
        renderFlashcard();
      });
      els.btnFlashcardNext.addEventListener("click", () => {
        if (state.flashcardIndex >= state.flashcards.length - 1) return;
        state.flashcardIndex += 1;
        state.flashcardRevealed = false;
        renderFlashcard();
      });
      els.btnFlashcardShuffle.addEventListener("click", () => {
        state.flashcards = shuffle(state.flashcards);
        state.flashcardIndex = 0;
        state.flashcardRevealed = false;
        renderFlashcard();
      });
      els.btnFlashcardRestart.addEventListener("click", () => {
        state.flashcardIndex = 0;
        state.flashcardRevealed = false;
        renderFlashcard();
      });
      els.flashcardLimit.value = String(state.flashcardLimit);
      els.flashcardLimit.addEventListener("change", () => {
        state.flashcardLimit = Math.min(300, Math.max(5, Number(els.flashcardLimit.value) || 15));
        els.flashcardLimit.value = String(state.flashcardLimit);
        safeStorageSet(bankStorageKey("flashcard-limit"), String(state.flashcardLimit));
        if (state.flashcardMode === "timed" && !state.flashcardRevealed) renderFlashcard();
      });
      document.querySelectorAll('input[name="flashcard-mode"]').forEach((input) => {
        input.addEventListener("change", () => {
          if (!input.checked) return;
          state.flashcardMode = input.value === "timed" ? "timed" : "untimed";
          state.flashcardRevealed = false;
          renderFlashcard();
        });
      });
      els.questionSearch.addEventListener("input", renderQuestionSearchResults);

      window.getProcessedQuestionData = () => state.questions.map((q, idx) => ({
        number: idx + 1,
        id: q.id,
        type: q.type,
        prompt: typeof q.prompt === "object" ? String(q.prompt?.text ?? "") : String(q.prompt ?? q.text ?? ""),
        question: q,
      }));

      renderQuizFilters();
      syncTopicGroupingControls();
      syncShuffleControls();
      updateSetupSummary();
      showSetupView(true);
    } catch (err) {
      console.error("[offline-quiz] Init failed:", err);
      const app = document.querySelector(".app");
      if (app) {
        app.innerHTML = '<div class="card" style="margin-top:2rem;text-align:center;"><h2>Could not load questions</h2><p>' + escapeHtml(err.message) + '</p></div>';
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();`;
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Builds a fully self-contained offline quiz HTML document string from a question bank.
 * @param {object} bank - Question bank containing `title` and `questions`
 * @returns {string} Standalone HTML document string
 */
export function buildOfflineQuizHtml(bank, mathAssets = {}, initialPreferences = null) {
  const title = escapeHtml(bank?.title || "Question Bank");
  const jsonPayload = serializeJsonForScript(bank);
  const styles = getOfflineStyles();
  const clientScript = getOfflineClientScript();
  const mathScripts = [mathAssets.katex, mathAssets.autoRender].filter(Boolean).join("\n");
  const resolved = resolveThemeTokens(initialPreferences || undefined, false);
  const { mode, prefs, tokens, metaThemeColor } = resolved;
  const themeConfigJson = serializeJsonForScript(getOfflineThemeRuntimeData(prefs));
  const themeScript = getOfflineThemeScriptSource("qb-offline-appearance-v1");
  const presetOptions = PRESET_IDS.map((id) => `<option value="${id}">${escapeHtml(THEME_PRESETS[id].label)}</option>`).join("");
  const isDark = mode === "dark";

  return `<!DOCTYPE html>
<html lang="en" data-theme="${mode}" data-preset="${prefs.preset}" data-text-size="${prefs.size}" data-background="${prefs.background}" data-font="${prefs.font}" data-density="${prefs.density}" data-contrast="${prefs.contrast}" data-motion="${prefs.motion}" style="color-scheme: ${mode}; ${escapeHtml(tokensToCssDeclarations(tokens))}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="${escapeHtml(metaThemeColor)}" />
    <title>${title}</title>
    <script id="offline-theme-config" type="application/json">${themeConfigJson}</script>
    <style>${styles}\n${mathAssets.css || ""}</style>
    <script>${themeScript}</script>
  </head>
  <body>
    <div class="app">
      <header class="topbar">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 5.5c3-1 5.8-.5 8 1.5 2.2-2 5-2.5 8-1.5v13c-3-1-5.8-.5-8 1.5-2.2-2-5-2.5-8-1.5zM12 7v13" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span>
          <span>Question Bank</span>
        </div>
        <p class="tagline">Offline study workspace</p>
        <div class="offline-topbar-actions">
          <button type="button" id="offline-theme-toggle" class="btn btn-ghost" aria-pressed="${String(isDark)}">${isDark ? "Light mode" : "Dark mode"}</button>
          <button type="button" id="offline-settings-toggle" class="btn btn-ghost" aria-haspopup="dialog">Settings</button>
        </div>
      </header>
      <dialog id="offline-appearance-dialog" class="offline-appearance-dialog" aria-labelledby="offline-appearance-title">
        <form id="offline-appearance-form" class="offline-appearance-form">
          <header class="offline-appearance-header">
            <h2 id="offline-appearance-title">Appearance settings</h2>
            <button type="button" data-close class="btn btn-ghost">Close</button>
          </header>
          <div class="offline-appearance-body">
            <div class="offline-appearance-grid">
              <label>Mode<select name="theme"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
              <label>Preset<select name="preset">${presetOptions}</select></label>
              <label>Background tint<select name="background"><option value="neutral">Neutral</option><option value="warm">Warm</option><option value="cool">Cool</option></select></label>
              <label>Text size<select name="size"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option><option value="extra">Extra Large</option></select></label>
              <label>Font<select name="font"><option value="default">Default</option><option value="system">System</option><option value="serif">Serif</option><option value="monospace">Monospace</option></select></label>
              <label>Density<select name="density"><option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="spacious">Spacious</option></select></label>
              <label>Contrast<select name="contrast"><option value="standard">Standard</option><option value="high">High</option></select></label>
              <label>Motion<select name="motion"><option value="normal">Normal</option><option value="reduced">Reduced</option></select></label>
            </div>
            <label>Accent color<input type="color" name="accent" /></label>
            <label class="offline-custom-toggle"><input type="checkbox" name="customEnabled" /> Override surface &amp; text colors</label>
            <div class="offline-custom-colors">
              <label>Background<input type="color" name="customBg" /></label>
              <label>Surface<input type="color" name="customSurface" /></label>
              <label>Text<input type="color" name="customText" /></label>
            </div>
          </div>
          <footer class="offline-appearance-footer">
            <button type="button" data-reset class="btn btn-secondary">Reset to exported theme</button>
          </footer>
        </form>
      </dialog>

      <main class="view" aria-labelledby="quiz-title">
        <header class="quiz-header">
          <p class="offline-eyebrow">Study Quiz</p>
          <div class="quiz-header-row">
            <h1 id="quiz-title" class="quiz-title">${title}</h1>
            <button type="button" id="btn-configure-quiz" class="btn btn-secondary" hidden>Filters &amp; Settings</button>
            <button type="button" id="btn-restart" class="btn btn-ghost" hidden title="Reset all answers and re-shuffle">↺ Restart</button>
          </div>
        </header>

        <section id="quiz-setup" class="quiz-setup" aria-labelledby="quiz-setup-heading">
          <div class="setup-header">
            <div>
              <h2 id="quiz-setup-heading">Quiz Setup</h2>
              <p class="setup-desc">Choose question types, topics, organization, and shuffle options before starting.</p>
            </div>
            <button type="button" id="btn-resume-quiz" class="btn btn-ghost" hidden>Back to current quiz</button>
          </div>

          <div class="setup-grid">
            <div class="setup-block">
              <span class="setup-block-label">Mode</span>
              <fieldset class="segmented">
                <legend class="sr-only">Quiz mode</legend>
                <label>
                  <input type="radio" name="mode" value="practice" checked />
                  Practice
                </label>
                <label>
                  <input type="radio" name="mode" value="test" />
                  Test
                </label>
                <label>
                  <input type="radio" name="mode" value="timed" />
                  Timed
                </label>
              </fieldset>
            </div>

            <div id="quiz-filter-container" class="quiz-filter-container" hidden>
              <div id="quiz-type-filters" class="filter-group" hidden>
                <div class="filter-group-header">
                  <span class="filter-label">Question Types</span>
                  <div class="filter-bulk-actions">
                    <button type="button" id="btn-types-all" class="btn-link">Select All</button>
                    <span class="bulk-sep" aria-hidden="true">·</span>
                    <button type="button" id="btn-types-clear" class="btn-link">Clear All</button>
                  </div>
                </div>
                <div id="quiz-type-buttons" class="filter-buttons" role="group" aria-label="Filter by question type"></div>
              </div>
              <div id="quiz-topic-filters" class="filter-group" hidden>
                <div class="filter-group-header">
                  <span class="filter-label">Topics</span>
                  <div class="filter-bulk-actions">
                    <button type="button" id="btn-topics-all" class="btn-link">Select All</button>
                    <span class="bulk-sep" aria-hidden="true">·</span>
                    <button type="button" id="btn-topics-clear" class="btn-link">Clear All</button>
                  </div>
                </div>
                <div id="quiz-topic-buttons" class="filter-buttons" role="group" aria-label="Filter by topic"></div>
              </div>
            </div>

            <div class="setup-block">
              <div class="setup-block-header">
                <span class="setup-block-label">Topic Organization</span>
                <span id="topic-grouping-note" class="setup-hint" hidden></span>
              </div>
              <div class="grouping-options" role="radiogroup" aria-label="Topic organization">
                <label class="grouping-card">
                  <input type="radio" name="topic-grouping" value="grouped" checked />
                  <span class="grouping-card-body">
                    <strong>Group by Topic</strong>
                    <small>Organize questions into separate topic sections and keep same-topic questions together.</small>
                  </span>
                </label>
                <label class="grouping-card">
                  <input type="radio" name="topic-grouping" value="mixed" />
                  <span class="grouping-card-body">
                    <strong>Mixed Topics</strong>
                    <small>Display questions from all selected topics in one continuous quiz without section headers.</small>
                  </span>
                </label>
              </div>
            </div>

            <div class="setup-block">
              <span class="setup-block-label">Shuffle Settings</span>
              <div class="shuffle-grid">
                <label class="shuffle-option">
                  <input type="checkbox" id="shuffle-questions" checked />
                  <span class="shuffle-option-body">
                    <strong>Shuffle Questions</strong>
                    <small>Randomize question order (kept within each topic when Group by Topic is enabled).</small>
                  </span>
                </label>
                <label class="shuffle-option">
                  <input type="checkbox" id="shuffle-choices" checked />
                  <span class="shuffle-option-body">
                    <strong>Shuffle Choices</strong>
                    <small>Randomize answer choices within each question while preserving correct answers.</small>
                  </span>
                </label>
                <label class="shuffle-option" id="shuffle-topics-option">
                  <input type="checkbox" id="shuffle-topics" checked />
                  <span class="shuffle-option-body">
                    <strong>Shuffle Topics</strong>
                    <small id="shuffle-topics-hint">Randomize the order of topic sections when Group by Topic is enabled.</small>
                  </span>
                </label>
              </div>
            </div>

            <div id="setup-summary" class="setup-summary" aria-live="polite">
              <div class="setup-summary-top">
                <span class="setup-summary-title">Selected Filters &amp; Settings</span>
                <span id="setup-match-count" class="setup-match-count"></span>
              </div>
              <div id="setup-summary-details" class="setup-summary-details"></div>
              <p id="setup-warning" class="setup-warning" hidden></p>
            </div>

            <div class="setup-actions">
              <button type="button" id="btn-start-quiz" class="btn btn-primary">Start Quiz</button>
              <button type="button" id="btn-start-flashcards" class="btn btn-secondary">Flashcard Practice</button>
            </div>
          </div>
        </section>

        <div id="quiz-active" hidden>
          <div class="meta-row">
            <p id="progress" class="progress" role="status" aria-live="polite"></p>
            <p id="score" class="score-banner" role="status" aria-live="polite" hidden></p>
            <p id="timer" class="timer" role="timer" hidden></p>
          </div>
          <div id="active-config-summary" class="active-config-summary"></div>
          <section class="quiz-search-panel" aria-labelledby="question-search-label">
            <label id="question-search-label" for="question-search">Search questions in this quiz</label>
            <input id="question-search" type="search" placeholder="Search questions, choices, or correct answers" autocomplete="off" />
            <div id="question-search-results" class="question-search-results" role="listbox" aria-label="Matching questions" aria-live="polite" hidden></div>
          </section>

          <div class="quiz-layout">
            <nav id="jump-nav" class="jump-nav" aria-label="Jump to question">
              <div class="jump-toolbar">
                <p class="jump-label">Questions</p>
                <label class="toggle">
                  <input type="checkbox" id="bookmarks-only" />
                  Bookmarks
                </label>
                <div class="jump-stepper" aria-label="Move between questions">
                  <button type="button" id="jump-prev" class="jump-step-btn" aria-label="Previous question">‹</button>
                  <button type="button" id="jump-next" class="jump-step-btn" aria-label="Next question">›</button>
                </div>
              </div>
              <div id="jump-grid" class="jump-grid"></div>
            </nav>

            <aside id="pinned-reference" class="pinned-reference" aria-labelledby="pinned-reference-title" hidden>
              <div class="pinned-reference-header">
                <h2 id="pinned-reference-title">Pinned reference</h2>
                <span class="pinned-reference-badge">Reference</span>
              </div>
              <div id="pinned-reference-content" class="pinned-reference-content"></div>
            </aside>

            <section class="quiz-content" aria-labelledby="quiz-title">
              <div id="questions" class="question-list"></div>
              <p id="empty" class="empty-filter" role="status" hidden>No bookmarked questions match your filter.</p>
              <div class="quiz-actions">
                <button type="button" id="btn-next-timed" class="btn btn-primary" hidden>Next question</button>
                <button type="button" id="btn-finish-practice" class="btn btn-primary" hidden>Finish Practice</button>
                <button type="button" id="btn-submit" class="btn btn-primary" hidden>Submit test</button>
              </div>
              <section id="attempt-history" class="attempt-history" aria-labelledby="attempt-history-title" hidden>
                <h2 id="attempt-history-title">Attempt History</h2>
                <div id="attempt-history-list" class="attempt-history-list"></div>
              </section>
            </section>
          </div>
        </div>

        <section id="flashcards-view" class="flashcards-view" hidden aria-labelledby="flashcards-title">
          <div class="flashcards-header">
            <div><h2 id="flashcards-title">Flashcard Practice</h2><p id="flashcard-progress" class="manager-note"></p></div>
            <button type="button" id="btn-back-to-quiz" class="btn btn-ghost">Back to quiz</button>
          </div>
          <div class="flashcard-settings">
            <fieldset class="segmented">
              <legend class="sr-only">Flashcard timing</legend>
              <label><input type="radio" name="flashcard-mode" value="untimed" checked /> Untimed</label>
              <label><input type="radio" name="flashcard-mode" value="timed" /> Timed</label>
            </fieldset>
            <label id="flashcard-limit-control" class="flashcard-limit">Seconds per card
              <input id="flashcard-limit" type="number" min="5" max="300" step="1" value="15" />
            </label>
            <p id="flashcard-timer" class="timer" role="timer" hidden></p>
          </div>
          <article class="card flashcard-card">
            <div id="flashcard-question" class="flashcard-question"></div>
            <div id="flashcard-answer" class="flashcard-answer" hidden></div>
          </article>
          <div class="flashcard-actions">
            <button type="button" id="btn-flashcard-previous" class="btn btn-ghost">Previous</button>
            <button type="button" id="btn-flashcard-show-answer" class="btn btn-secondary">Show Answer</button>
            <button type="button" id="btn-flashcard-next" class="btn btn-primary">Next</button>
            <button type="button" id="btn-flashcard-shuffle" class="btn btn-secondary">Shuffle Cards</button>
            <button type="button" id="btn-flashcard-restart" class="btn btn-ghost">Restart Session</button>
          </div>
        </section>
      </main>
    </div>

    <!-- Embedded Question Bank Data -->
    <script id="quiz-data" type="application/json">${jsonPayload}</script>

    <!-- Embedded math renderer and font assets -->
    ${mathScripts ? `<script>${mathScripts}</script>` : ""}

    <!-- Quiz Engine Runtime -->
    <script>${clientScript}</script>
  </body>
</html>`;
}

async function resolveImageAsDataUrl(src, cache) {
  if (!src || typeof src !== "string") return src;
  const trimmed = src.trim();
  if (!trimmed || /^data:image\//i.test(trimmed)) return trimmed;
  if (cache.has(trimmed)) return cache.get(trimmed);
  try {
    const response = await fetch(trimmed);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) throw new Error("The resource is not an image.");
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : trimmed);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    cache.set(trimmed, dataUrl);
    return dataUrl;
  } catch (error) {
    throw new Error(`Could not embed image "${trimmed}" for offline use: ${error.message}`);
  }
}

async function inlineImageField(value, cache) {
  if (!value) return value;
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => inlineImageField(item, cache)));
  }
  if (typeof value === "string") {
    return resolveImageAsDataUrl(value, cache);
  }
  if (typeof value === "object" && value.src) {
    return { ...value, src: await resolveImageAsDataUrl(value.src, cache) };
  }
  return value;
}

async function inlineBankImages(bank) {
  if (!bank || typeof bank !== "object") return bank;
  const clone = JSON.parse(JSON.stringify(bank));
  const cache = new Map();

  async function inlineNestedImages(value) {
    if (Array.isArray(value)) return Promise.all(value.map(inlineNestedImages));
    if (!value || typeof value !== "object") return value;
    const output = {};
    for (const [key, nested] of Object.entries(value)) {
      output[key] = /^(image|images|.*Images)$/.test(key)
        ? await inlineImageField(nested, cache)
        : await inlineNestedImages(nested);
    }
    return output;
  }
  return inlineNestedImages(clone);
}

async function loadOfflineMathAssets() {
  async function fetchText(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load required offline dependency "${path}" (${response.status}).`);
    return response.text();
  }

  const [katex, autoRender, originalCss] = await Promise.all([
    fetchText("./vendor/katex/katex.min.js"),
    fetchText("./vendor/katex/auto-render.min.js"),
    fetchText("./vendor/katex/katex.min.css"),
  ]);
  const fontNames = [...new Set([...originalCss.matchAll(/url\(fonts\/([^)]+\.woff2)\)/g)].map((match) => match[1]))];
  const fontData = await Promise.all(fontNames.map(async (name) => {
    const response = await fetch(`./vendor/katex/fonts/${name}`);
    if (!response.ok) throw new Error(`Could not load required math font "${name}" (${response.status}).`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return [name, `data:font/woff2;base64,${btoa(binary)}`];
  }));
  let css = originalCss.replace(/,url\(fonts\/[^)]+\) format\("(?:woff|truetype)"\)/g, "");
  for (const [name, dataUrl] of fontData) {
    css = css.replaceAll(`url(fonts/${name})`, `url(${dataUrl})`);
  }
  return { katex, autoRender, css };
}

/**
 * Builds the offline quiz HTML and triggers a browser download.
 * @param {object} bank - Question bank object
 */
export async function downloadOfflineQuizHtml(bank, initialPreferences = null) {
  const preparedBank = await inlineBankImages(bank);
  const mathAssets = await loadOfflineMathAssets();
  const html = buildOfflineQuizHtml(preparedBank, mathAssets, initialPreferences);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safeTitle = (bank?.title || "question-bank")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "question-bank";

  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeTitle}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
