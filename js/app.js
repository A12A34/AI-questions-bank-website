import { downloadOfflineQuizHtml } from "./offline-export.js";

const STORAGE_KEYS = {
  shuffleQuestions: "qb-shuffle-questions",
  shuffleChoices: "qb-shuffle-choices",
  shuffleTopics: "qb-shuffle-topics",
  topicGrouping: "qb-topic-grouping",
  mode: "qb-mode",
  bookmarksOnly: "qb-bookmarks-only",
  folderConfig: "qb-folder-config",
  progress: "qb-progress",
  feedback: "qb-feedback",
  users: "qb-users",
  session: "qb-session",
  authoredQuizzes: "qb-authored-quizzes",
  activity: "qb-activity",
  flashcardLimit: "qb-flashcard-limit",
  theme: "qb-theme",
};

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

const ARABIC_RE = /[\u0600-\u06FF]/;
const SUBJECT_FOLDERS = ["Machine Learning", "Deep Learning", "Internet of Things", "Arabic", "Islamic Studies", "Mathematics", "Biology", "Graduation project", "Physics", "Chemistry", "History"];
const DEFAULT_FOLDER_PERMISSION = "public";
const FEEDBACK_CATEGORIES = {
  bug: "Bug or error",
  content: "Question/content issue",
  feature: "Feature request",
  usability: "Usability",
  other: "Other",
};
const FEEDBACK_PRIORITIES = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
};
const FEEDBACK_PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

const els = {
  home: document.getElementById("view-home"),
  quiz: document.getElementById("view-quiz"),
  bankList: document.getElementById("bank-list"),
  manageFolders: document.getElementById("btn-manage-folders"),
  closeFolderManager: document.getElementById("btn-close-folder-manager"),
  folderManager: document.getElementById("folder-manager"),
  folderManagerList: document.getElementById("folder-manager-list"),
  addFolder: document.getElementById("btn-add-folder"),
  feedback: document.getElementById("feedback-panel"),
  feedbackForm: document.getElementById("feedback-form"),
  feedbackMessage: document.getElementById("feedback-message"),
  feedbackCategory: document.getElementById("feedback-category"),
  feedbackPriority: document.getElementById("feedback-priority"),
  feedbackStatus: document.getElementById("feedback-status"),
  feedbackFilter: document.getElementById("feedback-filter"),
  feedbackList: document.getElementById("feedback-list"),
  feedbackButton: document.getElementById("btn-feedback"),
  closeFeedback: document.getElementById("btn-close-feedback"),
  exportFeedback: document.getElementById("btn-export-feedback"),
  accountBar: document.getElementById("account-bar"),
  themeToggle: document.getElementById("theme-toggle"),
  themeToggleIcon: document.getElementById("theme-toggle-icon"),
  themeToggleLabel: document.getElementById("theme-toggle-label"),
  createQuiz: document.getElementById("btn-create-quiz"),
  creator: document.getElementById("quiz-creator"),
  closeCreator: document.getElementById("btn-close-creator"),
  quizForm: document.getElementById("quiz-form"),
  quizFormTitle: document.getElementById("quiz-form-title"),
  quizFormSubject: document.getElementById("quiz-form-subject"),
  quizFormGrade: document.getElementById("quiz-form-grade"),
  quizFormDifficulty: document.getElementById("quiz-form-difficulty"),
  quizFormDescription: document.getElementById("quiz-form-description"),
  quizFormPinnedText: document.getElementById("quiz-form-pinned-text"),
  quizFormPinnedImages: document.getElementById("quiz-form-pinned-images"),
  quizFormPinnedVideos: document.getElementById("quiz-form-pinned-videos"),
  quizFormQuestions: document.getElementById("quiz-form-questions"),
  quizFormStatus: document.getElementById("quiz-form-status"),
  search: document.getElementById("quiz-search"),
  searchStatus: document.getElementById("quiz-search-status"),
  adminButton: document.getElementById("btn-admin"),
  admin: document.getElementById("admin-dashboard"),
  closeAdmin: document.getElementById("btn-close-admin"),
  adminQuizList: document.getElementById("admin-quiz-list"),
  activityList: document.getElementById("activity-list"),
  authDialog: document.getElementById("auth-dialog"),
  authForm: document.getElementById("auth-form"),
  authTitle: document.getElementById("auth-title"),
  authDescription: document.getElementById("auth-description"),
  authClose: document.getElementById("auth-close"),
  authNameLabel: document.getElementById("auth-name-label"),
  authName: document.getElementById("auth-name"),
  authUsername: document.getElementById("auth-username"),
  authPassword: document.getElementById("auth-password"),
  authStatus: document.getElementById("auth-status"),
  authSubmit: document.getElementById("auth-submit"),
  authSwitch: document.getElementById("auth-switch"),
  homeStatus: document.getElementById("home-status"),
  title: document.getElementById("quiz-title"),
  progress: document.getElementById("progress"),
  scoreBanner: document.getElementById("score-banner"),
  timer: document.getElementById("timer"),
  list: document.getElementById("question-list"),
  jumpNav: document.getElementById("jump-nav"),
  jumpGrid: document.getElementById("jump-grid"),
  jumpPrev: document.getElementById("jump-prev"),
  jumpNext: document.getElementById("jump-next"),
  pinnedReference: document.getElementById("pinned-reference"),
  pinnedReferenceContent: document.getElementById("pinned-reference-content"),
  emptyFilter: document.getElementById("empty-filter"),
  btnBack: document.getElementById("btn-back"),
  btnSubmit: document.getElementById("btn-submit"),
  btnNextTimed: document.getElementById("btn-next-timed"),
  btnExport: document.getElementById("btn-export-html"),
  btnConfigureQuiz: document.getElementById("btn-configure-quiz"),
  btnRestartQuiz: document.getElementById("btn-restart-quiz"),
  btnOpenFlashcards: document.getElementById("btn-open-flashcards"),
  btnStartFlashcards: document.getElementById("btn-start-flashcards"),
  flashcardsView: document.getElementById("flashcards-view"),
  btnBackToQuiz: document.getElementById("btn-back-to-quiz"),
  flashcardProgress: document.getElementById("flashcard-progress"),
  flashcardQuestion: document.getElementById("flashcard-question"),
  flashcardAnswer: document.getElementById("flashcard-answer"),
  flashcardTimer: document.getElementById("flashcard-timer"),
  flashcardLimit: document.getElementById("flashcard-limit"),
  flashcardLimitControl: document.getElementById("flashcard-limit-control"),
  btnFlashcardPrevious: document.getElementById("btn-flashcard-previous"),
  btnFlashcardShowAnswer: document.getElementById("btn-flashcard-show-answer"),
  btnFlashcardNext: document.getElementById("btn-flashcard-next"),
  btnFlashcardShuffle: document.getElementById("btn-flashcard-shuffle"),
  btnFlashcardRestart: document.getElementById("btn-flashcard-restart"),
  questionSearch: document.getElementById("question-search"),
  questionSearchResults: document.getElementById("question-search-results"),
  btnFinishPractice: document.getElementById("btn-finish-practice"),
  attemptHistory: document.getElementById("attempt-history"),
  attemptHistoryList: document.getElementById("attempt-history-list"),
  quizSetup: document.getElementById("quiz-setup"),
  setupBankDesc: document.getElementById("setup-bank-desc"),
  btnResumeQuiz: document.getElementById("btn-resume-quiz"),
  btnTypesAll: document.getElementById("btn-types-all"),
  btnTypesClear: document.getElementById("btn-types-clear"),
  btnTopicsAll: document.getElementById("btn-topics-all"),
  btnTopicsClear: document.getElementById("btn-topics-clear"),
  topicGroupingSection: document.getElementById("topic-grouping-section"),
  topicGroupingNote: document.getElementById("topic-grouping-note"),
  shuffleQuestions: document.getElementById("shuffle-questions"),
  shuffleChoices: document.getElementById("shuffle-choices"),
  shuffleTopics: document.getElementById("shuffle-topics"),
  shuffleTopicsOption: document.getElementById("shuffle-topics-option"),
  shuffleTopicsHint: document.getElementById("shuffle-topics-hint"),
  setupMatchCount: document.getElementById("setup-match-count"),
  setupSummaryDetails: document.getElementById("setup-summary-details"),
  setupWarning: document.getElementById("setup-warning"),
  btnStartQuiz: document.getElementById("btn-start-quiz"),
  quizActive: document.getElementById("quiz-active"),
  activeConfigSummary: document.getElementById("active-config-summary"),
  bookmarksOnly: document.getElementById("bookmarks-only"),
  quizFilterContainer: document.getElementById("quiz-filter-container"),
  quizTypeFilters: document.getElementById("quiz-type-filters"),
  quizTypeButtons: document.getElementById("quiz-type-buttons"),
  quizTopicFilters: document.getElementById("quiz-topic-filters"),
  quizTopicButtons: document.getElementById("quiz-topic-buttons"),
};

const state = {
  banks: [],
  bank: null,
  bankMeta: null,
  questions: [],
  mode: readStored(STORAGE_KEYS.mode, "practice"),
  shuffleQuestions: readStoredBool(STORAGE_KEYS.shuffleQuestions, true),
  shuffleChoices: readStoredBool(STORAGE_KEYS.shuffleChoices, true),
  shuffleTopics: readStoredBool(STORAGE_KEYS.shuffleTopics, true),
  topicGrouping: readStored(STORAGE_KEYS.topicGrouping, "grouped") === "mixed" ? "mixed" : "grouped",
  bookmarksOnly: readStoredBool(STORAGE_KEYS.bookmarksOnly, false),
  selectedTypes: new Set(),
  selectedTopics: new Set(),
  quizStarted: false,
  hasActiveAttempt: false,
  bookmarks: new Set(),
  answers: {},
  revealed: {},
  submitted: false,
  score: null,
  activeId: null,
  folders: [],
  folderAssignments: {},
  timedIndex: 0,
  timedSeconds: 20,
  timerId: null,
  attemptStartedAt: null,
  currentAttemptId: null,
  questionAttempts: {},
  retryingQuestionId: null,
  searchTargetId: null,
  flashcardMode: "untimed",
  flashcardLimit: Math.min(300, Math.max(5, Number(readStored(STORAGE_KEYS.flashcardLimit, "15")) || 15)),
  flashcards: [],
  flashcardIndex: 0,
  flashcardRevealed: false,
  flashcardTimerId: null,
  flashcardSeconds: 15,
  flashcardActive: false,
  user: null,
  authMode: "login",
  authoredQuizzes: [],
  searchTerm: "",
};

let observer = null;
let jumpButtons = new Map();
let visibleJumpIds = [];
let lastActiveId = null;

function readStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

const SUBJECT_ALIASES = {
  ML: "Machine Learning",
  DL: "Deep Learning",
  IoT: "Internet of Things",
  Math: "Mathematics",
  GRD: "Graduation project",
  "Software Engineering": "Graduation project",
  Islamic: "Islamic Studies",
  islamic: "Islamic Studies",
  phyisics: "Physics",
  physics: "Physics",
  chemistry: "Chemistry",
  history: "History",
};

function normalizeSubjectName(name) {
  const trimmed = String(name || "").trim();
  return SUBJECT_ALIASES[trimmed] || trimmed;
}

function loadFolderConfig() {
  const defaults = SUBJECT_FOLDERS.map((name) => ({ name, permission: DEFAULT_FOLDER_PERMISSION }));
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.folderConfig);
    if (!raw) return defaults;
    const saved = JSON.parse(raw);
    const folders = Array.isArray(saved) ? saved : saved.folders;
    if (!Array.isArray(folders)) return defaults;
    const seen = new Set();
    const valid = [];
    for (const folder of folders) {
      if (!folder || typeof folder.name !== "string" || !folder.name.trim()) continue;
      const name = normalizeSubjectName(folder.name);
      if (seen.has(name)) continue;
      seen.add(name);
      valid.push({ ...folder, name });
    }
    for (const name of SUBJECT_FOLDERS) {
      if (!seen.has(name)) {
        seen.add(name);
        valid.push({ name, permission: DEFAULT_FOLDER_PERMISSION });
      }
    }
    const rawAssignments = saved.assignments && typeof saved.assignments === "object" ? saved.assignments : {};
    state.folderAssignments = Object.fromEntries(
      Object.entries(rawAssignments).map(([id, name]) => [id, normalizeSubjectName(name)])
    );
    return valid.length ? valid : defaults;
  } catch {
    return defaults;
  }
}

function saveFolderConfig() {
  persist(STORAGE_KEYS.folderConfig, JSON.stringify({
    folders: state.folders,
    assignments: state.folderAssignments,
  }));
}

function visibleFolders() {
  return state.folders.filter((folder) => folder.permission !== "private");
}

function folderForBank(bank) {
  const assignedName = normalizeSubjectName(state.folderAssignments[bank.id] || bank.subject);
  const configured = state.folders.find((folder) => folder.name === assignedName);
  return configured ? configured.name : (assignedName || "Graduation project");
}

function folderNames() {
  return state.folders.map((folder) => folder.name);
}

function readStoredBool(key, fallback) {
  const value = readStored(key, null);
  if (value === null) return fallback;
  return value === "1";
}

function persist(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore quota / private mode */
  }
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

async function hashPassword(password) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  let hash = 2166136261;
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

async function loadAccountState() {
  const users = readJson(STORAGE_KEYS.users, []);
  if (!users.some((user) => user.role === "admin")) {
    users.push({
      email: "admin@quiz.local",
      username: "admin",
      name: "Quiz Administrator",
      passwordHash: await hashPassword("admin123"),
      role: "admin",
      createdAt: new Date().toISOString(),
    });
  }
  const orderedUsers = [
    ...users.filter((user) => user.role === "admin"),
    ...users.filter((user) => user.role !== "admin"),
  ];
  const usernames = new Set();
  orderedUsers.forEach((user, index) => {
    const original = user.role === "admin" && !usernames.has("admin")
      ? "admin"
      : user.username || user.email?.split("@")[0] || `user${index + 1}`;
    let username = original.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^[-_]+|[-_]+$/g, "").slice(0, 30);
    if (username.length < 3) username = `user${index + 1}`;
    if (user.role === "admin" && !usernames.has("admin")) username = "admin";
    const base = username;
    let suffix = 2;
    while (usernames.has(username)) {
      const ending = `-${suffix++}`;
      username = `${base.slice(0, 30 - ending.length)}${ending}`;
    }
    usernames.add(username);
    user.username = username;
  });
  saveJson(STORAGE_KEYS.users, orderedUsers);
  state.authoredQuizzes = readJson(STORAGE_KEYS.authoredQuizzes, []);
  const savedSession = readStored(STORAGE_KEYS.session, "");
  state.user = orderedUsers.find((user) => user.username === savedSession || user.email === savedSession) ?? null;
  if (state.user) persist(STORAGE_KEYS.session, state.user.username);
}

function logActivity(type, detail) {
  const activity = readJson(STORAGE_KEYS.activity, []);
  activity.unshift({
    type,
    detail,
    username: state.user?.username ?? "visitor",
    at: new Date().toISOString(),
  });
  saveJson(STORAGE_KEYS.activity, activity.slice(0, 100));
}

function isAdmin() {
  return state.user?.role === "admin";
}

function renderAccountBar() {
  els.accountBar.innerHTML = "";
  if (!state.user) {
    const login = document.createElement("button");
    login.type = "button";
    login.className = "btn btn-secondary btn-small";
    login.textContent = "Log in";
    login.addEventListener("click", () => openAuth("login"));
    const register = document.createElement("button");
    register.type = "button";
    register.className = "btn btn-ghost btn-small";
    register.textContent = "Register";
    register.addEventListener("click", () => openAuth("register"));
    els.accountBar.append(login, register);
  } else {
    const name = document.createElement("span");
    name.textContent = `Signed in as ${state.user.name || state.user.username}`;
    const logout = document.createElement("button");
    logout.type = "button";
    logout.className = "btn btn-ghost btn-small";
    logout.textContent = "Log out";
    logout.addEventListener("click", logoutUser);
    els.accountBar.append(name, logout);
  }
  els.createQuiz.hidden = !state.user;
  els.adminButton.hidden = !isAdmin();
}

function openAuth(mode) {
  state.authMode = mode;
  els.authTitle.textContent = mode === "login" ? "Log in" : "Create your account";
  els.authDescription.textContent = mode === "login"
    ? "Sign in to create quizzes and save your work."
    : "Choose a username and password to get started.";
  els.authNameLabel.hidden = mode === "login";
  els.authSubmit.textContent = mode === "login" ? "Log in" : "Register";
  els.authSwitch.textContent = mode === "login" ? "Create an account" : "I already have an account";
  els.authStatus.textContent = "";
  els.authStatus.classList.remove("error");
  els.authForm.reset();
  els.authPassword.autocomplete = mode === "login" ? "current-password" : "new-password";
  els.authDialog.showModal();
  els.authUsername.focus();
}

async function submitAuth() {
  const username = els.authUsername.value.trim().toLowerCase();
  const password = els.authPassword.value;
  const name = els.authName.value.trim();
  els.authStatus.textContent = "";
  els.authStatus.classList.remove("error");
  if (!/^[a-z0-9_-]{3,30}$/.test(username) || password.length < 6 || (state.authMode === "register" && !name)) {
    els.authStatus.textContent = state.authMode === "login"
      ? "Enter a username (3–30 letters, numbers, underscores, or hyphens) and a password of at least 6 characters."
      : "Enter your display name, a username (3–30 letters, numbers, underscores, or hyphens), and a password of at least 6 characters.";
    els.authStatus.classList.add("error");
    return;
  }
  const users = readJson(STORAGE_KEYS.users, []);
  if (state.authMode === "register") {
    if (users.some((user) => user.username === username)) {
      els.authStatus.textContent = "That username is already taken.";
      els.authStatus.classList.add("error");
      return;
    }
    const user = { username, name, passwordHash: await hashPassword(password), role: "user", createdAt: new Date().toISOString() };
    users.push(user);
    if (!saveJson(STORAGE_KEYS.users, users)) {
      els.authStatus.textContent = "Could not save your account in this browser. Check available storage and try again.";
      els.authStatus.classList.add("error");
      return;
    }
    state.user = user;
    persist(STORAGE_KEYS.session, username);
    logActivity("registered", "Created an account");
  } else {
    const user = users.find((candidate) => candidate.username === username);
    if (!user || user.passwordHash !== await hashPassword(password)) {
      els.authStatus.textContent = "Username or password is incorrect.";
      els.authStatus.classList.add("error");
      return;
    }
    state.user = user;
    persist(STORAGE_KEYS.session, username);
    logActivity("logged-in", "Logged in");
  }
  els.authDialog.close();
  renderAccountBar();
  renderHome();
}

function logoutUser() {
  if (state.user) logActivity("logged-out", "Logged out");
  localStorage.removeItem(STORAGE_KEYS.session);
  state.user = null;
  els.creator.hidden = true;
  els.admin.hidden = true;
  renderAccountBar();
  renderHome();
}

function allQuizMetadata() {
  const approved = state.authoredQuizzes
    .filter((quiz) => quiz.status === "approved")
    .map((quiz) => ({ ...quiz, authored: true, file: null }));
  return [...state.banks.filter((bank) => !bank.authored), ...approved];
}

function loadFeedback() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.feedback);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items)
      ? items.filter((item) => item && typeof item.message === "string" && FEEDBACK_CATEGORIES[item.category])
      : [];
  } catch {
    return [];
  }
}

function saveFeedback(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function showFeedbackStatus(message, isError = false) {
  els.feedbackStatus.hidden = false;
  els.feedbackStatus.textContent = message;
  els.feedbackStatus.classList.toggle("error", isError);
}

function renderFeedbackReview() {
  const filter = els.feedbackFilter.value;
  const feedback = loadFeedback()
    .filter((item) => filter === "all" || item.category === filter)
    .sort((left, right) => {
      const priorityDifference = (FEEDBACK_PRIORITY_ORDER[left.priority] ?? 3) - (FEEDBACK_PRIORITY_ORDER[right.priority] ?? 3);
      return priorityDifference || String(right.createdAt).localeCompare(String(left.createdAt));
    });
  els.feedbackList.innerHTML = "";
  if (!feedback.length) {
    const empty = document.createElement("p");
    empty.className = "feedback-empty";
    empty.textContent = "No saved feedback matches this filter.";
    els.feedbackList.append(empty);
    return;
  }
  feedback.forEach((item) => {
    const article = document.createElement("article");
    article.className = "feedback-item";
    const header = document.createElement("div");
    header.className = "feedback-item-header";
    const badges = document.createElement("div");
    const category = document.createElement("span");
    category.className = "feedback-badge";
    category.textContent = FEEDBACK_CATEGORIES[item.category];
    const priority = document.createElement("span");
    priority.className = `feedback-badge priority-${item.priority}`;
    priority.textContent = FEEDBACK_PRIORITIES[item.priority] ?? "Medium";
    badges.append(category, priority);
    const meta = document.createElement("span");
    meta.className = "feedback-item-meta";
    const date = new Date(item.createdAt);
    meta.textContent = `${item.rating}/5 · ${Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString()}`;
    header.append(badges, meta);
    const message = document.createElement("p");
    message.className = "feedback-item-message";
    message.textContent = item.message;
    article.append(header, message);
    els.feedbackList.append(article);
  });
}

function submitFeedback(event) {
  event.preventDefault();
  const message = els.feedbackMessage.value.trim();
  if (!message) {
    showFeedbackStatus("Please enter your feedback.", true);
    return;
  }
  const rating = Number(new FormData(els.feedbackForm).get("feedback-rating"));
  const item = {
    id: `feedback-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    message,
    category: els.feedbackCategory.value,
    priority: els.feedbackPriority.value,
    rating: rating >= 1 && rating <= 5 ? rating : 3,
    createdAt: new Date().toISOString(),
  };
  const feedback = loadFeedback();
  feedback.push(item);
  if (!saveFeedback(feedback)) {
    showFeedbackStatus("Could not save feedback in this browser. Please try again.", true);
    return;
  }
  els.feedbackForm.reset();
  els.feedbackPriority.value = "medium";
  document.querySelector('input[name="feedback-rating"][value="3"]').checked = true;
  showFeedbackStatus("Thanks — your feedback was saved.");
  renderFeedbackReview();
}

function exportFeedback() {
  const feedback = loadFeedback();
  if (!feedback.length) {
    showFeedbackStatus("There is no saved feedback to download.", true);
    return;
  }
  const blob = new Blob([JSON.stringify(feedback, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `question-bank-feedback-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function bookmarkStorageKey(bankId) {
  return `qb-bookmarks:${bankId}`;
}

function loadBookmarks(bankId) {
  try {
    const raw = localStorage.getItem(bookmarkStorageKey(bankId));
    const ids = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

function saveBookmarks() {
  if (!state.bank) return;
  persist(bookmarkStorageKey(state.bank.id), JSON.stringify([...state.bookmarks]));
}

function hasArabic(text) {
  return ARABIC_RE.test(String(text ?? ""));
}

function imageSources(value) {
  const values = Array.isArray(value) ? value : value ? [value] : [];
  return values
    .map((item) => typeof item === "string" ? { src: item, alt: "" } : item)
    .filter((item) => item && typeof item.src === "string" && item.src.trim())
    .map((item) => ({ src: item.src.trim(), alt: String(item.alt ?? "") }));
}

function isSafeImageSource(src) {
  return /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(src);
}

function isSafeMediaSource(src) {
  return /^(https?:\/\/|\/|\.\/|\.\.\/|data:video\/)/i.test(String(src ?? ""));
}

function appendImages(host, value, className = "question-images") {
  const images = imageSources(value).filter((image) => isSafeImageSource(image.src));
  if (!images.length) return;
  const wrap = document.createElement("div");
  wrap.className = className;
  images.forEach((image) => {
    const element = document.createElement("img");
    element.src = image.src;
    element.alt = image.alt;
    element.loading = "lazy";
    wrap.append(element);
  });
  host.append(wrap);
}

let mathBatchToken = 0;

function renderMath(host) {
  if (!host) return;
  if (typeof window.renderMathInElement === "function") {
    try {
      window.renderMathInElement(host, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
      });
    } catch (error) {
      console.warn("[quiz] Math rendering failed; plain scientific notation will still be formatted.", error);
    }
  }
  renderPlainScientificNotation(host);
}

function renderPlainScientificNotation(host) {
  const pattern = /(\d+)\^(\d+)([A-Z][a-z]?)|(\d+)\^([A-Z][a-z]?)|(\d+|[A-Za-z])\^([+-]?\d+)|([A-Z][a-z]?)_(\d+)|([a-zA-Z])_(\d+)/g;
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);

  nodes.forEach((textNode) => {
    if (textNode.parentElement?.closest("code, pre, script, style, textarea, select, option, .katex")) return;
    const text = textNode.nodeValue;
    if (!text || !pattern.test(text)) return;
    pattern.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let offset = 0;
    let match;
    while ((match = pattern.exec(text))) {
      fragment.append(document.createTextNode(text.slice(offset, match.index)));
      const notation = document.createElement("span");
      if (match[1]) {
        const mass = document.createElement("sup");
        mass.textContent = match[1];
        const atomicNumber = document.createElement("sub");
        atomicNumber.textContent = match[2];
        notation.append(mass, atomicNumber, document.createTextNode(match[3]));
      } else if (match[4]) {
        const mass = document.createElement("sup");
        mass.textContent = match[4];
        notation.append(mass, document.createTextNode(match[5]));
      } else if (match[6]) {
        notation.append(document.createTextNode(match[6]));
        const exponent = document.createElement("sup");
        exponent.textContent = match[7].replace("-", "−");
        notation.append(exponent);
      } else {
        notation.append(document.createTextNode(match[8] || match[10]));
        const subscript = document.createElement("sub");
        subscript.textContent = match[9] || match[11];
        notation.append(subscript);
      }
      fragment.append(notation);
      offset = pattern.lastIndex;
    }
    if (offset < text.length) fragment.append(document.createTextNode(text.slice(offset)));
    textNode.parentNode.replaceChild(fragment, textNode);
  });
}

function scheduleMathBatch(elements) {
  mathBatchToken += 1;
  const token = mathBatchToken;
  if (!elements.length || typeof window.renderMathInElement !== "function") return;
  let cursor = 0;
  const CHUNK_SIZE = 8;
  function step() {
    if (token !== mathBatchToken) return;
    const end = Math.min(cursor + CHUNK_SIZE, elements.length);
    for (let i = cursor; i < end; i += 1) {
      if (elements[i].isConnected) renderMath(elements[i]);
    }
    cursor = end;
    if (cursor < elements.length) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}

function renderPinnedReference(bank) {
  const reference = bank?.pinnedReferences;
  if (!els.pinnedReference || !els.pinnedReferenceContent) return;
  els.pinnedReferenceContent.innerHTML = "";
  els.pinnedReference.hidden = true;
  if (!reference) return;

  if (reference.text) {
    const text = document.createElement("div");
    text.className = "pinned-reference-text";
    text.textContent = String(reference.text);
    els.pinnedReferenceContent.append(text);
  }

  imageSources(reference.images ?? reference.image)
    .filter((image) => isSafeImageSource(image.src))
    .forEach((image) => {
      const figure = document.createElement("figure");
      figure.className = "pinned-reference-media";
      const imageElement = document.createElement("img");
      imageElement.src = image.src;
      imageElement.alt = image.alt;
      imageElement.loading = "lazy";
      figure.append(imageElement);
      els.pinnedReferenceContent.append(figure);
    });

  const videos = Array.isArray(reference.videos) ? reference.videos : reference.video ? [reference.video] : [];
  videos.forEach((item) => {
    const video = typeof item === "string" ? { src: item } : item;
    if (!video || !isSafeMediaSource(video.src)) return;
    const wrapper = document.createElement("figure");
    wrapper.className = "pinned-reference-media";
    const videoElement = document.createElement("video");
    videoElement.src = video.src;
    videoElement.controls = true;
    videoElement.preload = "metadata";
    videoElement.title = String(video.title ?? "Pinned reference video");
    wrapper.append(videoElement);
    els.pinnedReferenceContent.append(wrapper);
  });

  els.pinnedReference.hidden = !els.pinnedReferenceContent.childElementCount;
  renderMath(els.pinnedReferenceContent);
}

function appendContent(host, value, imageClass = "question-images") {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (value.text) {
      const text = document.createElement("span");
      text.textContent = String(value.text);
      host.append(text);
    }
    appendImages(host, value.image ?? value.images, imageClass);
    return;
  }
  const text = document.createElement("span");
  text.textContent = String(value ?? "");
  host.append(text);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function range(n) {
  return Array.from({ length: n }, (_, i) => i);
}

function sameSet(a, b) {
  if (a.length !== b.length) return false;
  const left = [...a].sort((x, y) => x - y);
  const right = [...b].sort((x, y) => x - y);
  return left.every((value, i) => value === right[i]);
}

function isScoredType(type) {
  return type !== "writing" && type !== "reading";
}

function isCodeQuestion(question) {
  return question.type === "code" || question.type === "code-writing";
}

function expectedCode(question) {
  const answers = question.acceptedAnswers ?? question.answer ?? question.modelAnswer ?? "";
  return Array.isArray(answers) ? answers[0] ?? "" : answers;
}

function acceptedCodeAnswers(question) {
  const answers = question.acceptedAnswers ?? question.answer ?? question.modelAnswer ?? "";
  return Array.isArray(answers) ? answers : [answers];
}

function normalizeCode(value) {
  return String(value ?? "").replace(/\s+/g, "");
}

function matchValue(value) {
  return typeof value === "object" && value !== null ? value.text ?? "" : value;
}

function contentText(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(contentText).filter(Boolean).join(" ");
  if (typeof value === "object") return contentText(value.text ?? value.value ?? "");
  return String(value);
}

function answerIndexes(value) {
  const values = Array.isArray(value) ? value : [value];
  return values
    .filter((item) => typeof item === "number" || (typeof item === "string" && /^\d+$/.test(item)))
    .map(Number)
    .filter(Number.isInteger);
}

function questionAnswerTexts(question) {
  if (question.type === "mcq" || question.type === "multi") {
    const raw = question.acceptedAnswers ?? question.answer;
    if (Array.isArray(raw) && !raw.every((item) => typeof item === "number" || (typeof item === "string" && /^\d+$/.test(item)))) {
      return raw.map(contentText).filter(Boolean);
    }
    if (typeof raw === "string" && !/^\d+$/.test(raw)) return [raw];
    return answerIndexes(raw).map((index) => contentText(question.choices?.[index])).filter(Boolean);
  }
  if (question.type === "tf") return [question.answer === true ? "True" : question.answer === false ? "False" : contentText(question.answer)];
  if (question.type === "match" && Array.isArray(question.pairs)) {
    return question.pairs.map((pair) => `${contentText(pair.left)} → ${contentText(pair.right)}`);
  }
  if (isCodeQuestion(question)) return acceptedCodeAnswers(question).map(contentText).filter(Boolean);
  if (question.type === "writing") return [contentText(question.modelAnswer ?? question.answer)].filter(Boolean);
  if (question.type === "numeric") {
    return [question.answerText, ...(question.acceptedAnswers ?? []), question.answer].map(contentText).filter(Boolean);
  }
  return [question.answerText, question.modelAnswer, question.answer].map(contentText).filter(Boolean);
}

function questionSearchFields(question) {
  const fields = [
    ...[question.prompt, question.text, question.passage]
      .map((content) => ({ label: "Question", text: contentText(content) }))
      .filter((field) => field.text),
    ...((question.choices ?? []).map((choice) => ({ label: "Choice", text: contentText(choice) }))),
    ...((question.options ?? []).map((choice) => ({ label: "Choice", text: contentText(choice) }))),
    ...((question.pairs ?? []).flatMap((pair) => [
      { label: "Choice", text: contentText(pair.left) },
      { label: "Choice", text: contentText(pair.right) },
    ])),
    ...questionAnswerTexts(question).map((text) => ({ label: "Correct answer", text })),
  ];
  return fields.filter((field) => field.text);
}

function highlightSearchMatch(text, term) {
  const escaped = escapeHtml(text);
  const expression = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
  return escaped.replace(expression, (match) => `<mark>${match}</mark>`);
}

function renderQuestionSearchResults() {
  const results = els.questionSearchResults;
  if (!results) return;
  const term = els.questionSearch?.value.trim() || "";
  results.innerHTML = "";
  results.hidden = !term || !state.bankMeta;
  if (!term || !state.bankMeta) return;

  const normalizedTerm = term.toLocaleLowerCase();
  const matches = state.bankMeta.uniqueQuestions
    .map((question) => ({ question, field: questionSearchFields(question).find((item) => item.text.toLocaleLowerCase().includes(normalizedTerm)) }))
    .filter(({ field }) => field);
  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "question-search-empty";
    empty.textContent = "No questions found.";
    results.append(empty);
    return;
  }

  matches.forEach(({ question, field }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "question-search-result";
    button.setAttribute("role", "option");
    const topic = rawQuestionTopic(question);
    const number = state.bankMeta.uniqueQuestions.findIndex((item) => item.id === question.id) + 1;
    button.innerHTML = `<span class="question-search-result-title">Question ${number}${topic ? ` · ${escapeHtml(topic)}` : ""}</span><span class="question-search-result-match">${escapeHtml(field.label)}: ${highlightSearchMatch(field.text, term)}</span>`;
    button.addEventListener("click", () => navigateToSearchedQuestion(question.id));
    results.append(button);
  });
}

function navigateToSearchedQuestion(id) {
  if (state.bookmarksOnly) {
    state.bookmarksOnly = false;
    els.bookmarksOnly.checked = false;
    persist(STORAGE_KEYS.bookmarksOnly, "0");
  }
  state.searchTargetId = id;
  const activeIndex = state.questions.findIndex((question) => question.id === id);
  if (activeIndex >= 0) {
    if (state.mode === "timed") state.timedIndex = visibleQuestions().findIndex(({ question }) => question.id === id);
    state.activeId = id;
  }
  renderQuiz();
  requestAnimationFrame(() => document.getElementById(`question-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

function flashcardAnswer(question) {
  if (question.type === "mcq" || question.type === "multi") {
    const answers = questionAnswerTexts(question);
    return answers.join("\n") || "No correct answer available.";
  }
  if (question.type === "tf") return questionAnswerTexts(question)[0] || "No correct answer available.";
  if (question.type === "match") return questionAnswerTexts(question).join("\n") || "No correct answer available.";
  return questionAnswerTexts(question).join("\n") || contentText(question.explanation) || "No correct answer available.";
}

function stopFlashcardTimer() {
  if (state.flashcardTimerId !== null) {
    window.clearInterval(state.flashcardTimerId);
    state.flashcardTimerId = null;
  }
}

function startFlashcardTimer() {
  stopFlashcardTimer();
  state.flashcardSeconds = state.flashcardLimit;
  if (els.flashcardTimer) {
    els.flashcardTimer.textContent = `Time left: ${state.flashcardSeconds}s`;
    els.flashcardTimer.classList.toggle("timer-warning", state.flashcardSeconds <= 5);
  }
  state.flashcardTimerId = window.setInterval(() => {
    state.flashcardSeconds -= 1;
    els.flashcardTimer.textContent = `Time left: ${state.flashcardSeconds}s`;
    els.flashcardTimer.classList.toggle("timer-warning", state.flashcardSeconds <= 5);
    if (state.flashcardSeconds <= 0) {
      state.flashcardRevealed = true;
      stopFlashcardTimer();
      renderFlashcard();
    }
  }, 1000);
}

function renderFlashcard() {
  const question = state.flashcards[state.flashcardIndex];
  const total = state.flashcards.length;
  els.flashcardProgress.textContent = total ? `Card ${state.flashcardIndex + 1} of ${total}` : "No questions in this quiz.";
  els.flashcardQuestion.innerHTML = "";
  els.flashcardAnswer.innerHTML = "";
  els.flashcardAnswer.hidden = true;
  els.btnFlashcardShowAnswer.disabled = !question || state.flashcardRevealed;
  els.btnFlashcardPrevious.disabled = !question || state.flashcardIndex === 0;
  els.btnFlashcardNext.disabled = !question || state.flashcardIndex >= total - 1;
  if (!question) {
    stopFlashcardTimer();
    return;
  }

  const prompt = document.createElement("div");
  prompt.className = "flashcard-prompt";
  appendContent(prompt, question.prompt ?? question.text ?? "Question");
  if (hasArabic(contentText(question.prompt ?? question.text))) {
    prompt.dir = "rtl";
    prompt.classList.add("dir-rtl");
  }
  els.flashcardQuestion.append(prompt);
  appendImages(els.flashcardQuestion, question.image ?? question.images);
  if (state.flashcardRevealed) {
    els.flashcardAnswer.textContent = flashcardAnswer(question);
    els.flashcardAnswer.hidden = false;
  }

  const timed = state.flashcardMode === "timed";
  els.flashcardLimitControl.hidden = !timed;
  els.flashcardTimer.hidden = !timed || state.flashcardRevealed;
  if (timed && !state.flashcardRevealed) startFlashcardTimer();
  else stopFlashcardTimer();
  renderMath(els.flashcardQuestion);
  if (!els.flashcardAnswer.hidden) renderMath(els.flashcardAnswer);
}

function startFlashcards() {
  if (!state.bank || !state.bankMeta) return;
  stopTimedTimer();
  stopFlashcardTimer();
  state.flashcards = state.bankMeta.uniqueQuestions;
  state.flashcardIndex = 0;
  state.flashcardRevealed = false;
  state.flashcardActive = true;
  els.quizSetup.hidden = true;
  els.quizActive.hidden = true;
  els.flashcardsView.hidden = false;
  els.btnConfigureQuiz.hidden = true;
  els.btnRestartQuiz.hidden = true;
  els.btnOpenFlashcards.hidden = true;
  els.flashcardLimit.value = String(state.flashcardLimit);
  document.querySelectorAll('input[name="flashcard-mode"]').forEach((input) => {
    input.checked = input.value === state.flashcardMode;
  });
  renderFlashcard();
}

function returnToQuiz() {
  if (!state.bank) return;
  state.flashcardActive = false;
  stopFlashcardTimer();
  if (state.quizStarted) {
    showSetupView(false);
    if (state.mode === "timed" && !state.submitted) startTimedTimer();
  } else {
    showSetupView(true);
  }
}

function questionTypeKey(question) {
  return isCodeQuestion(question) ? "coding" : question.type;
}

function rawQuestionTopic(question) {
  return String(question.topic || question.section || "").trim();
}

function deduplicateQuestions(rawQuestions) {
  const seenIds = new Set();
  const unique = [];
  (rawQuestions || []).forEach((question, index) => {
    if (!question || typeof question !== "object") return;
    const id = question.id || `q${index + 1}`;
    if (seenIds.has(id)) return;
    seenIds.add(id);
    unique.push({ ...question, id });
  });
  return unique;
}

function getBankMetadata(bank) {
  const uniqueQuestions = deduplicateQuestions(bank?.questions);
  const typeCounts = new Map();
  const rawTopics = uniqueQuestions.map((q) => rawQuestionTopic(q));
  const hasAnyTopic = rawTopics.some(Boolean);
  const hasPartialTopics = hasAnyTopic && rawTopics.some((t) => !t);
  const topicCounts = new Map();

  uniqueQuestions.forEach((question, idx) => {
    const typeKey = questionTypeKey(question);
    typeCounts.set(typeKey, (typeCounts.get(typeKey) || 0) + 1);
    if (hasAnyTopic) {
      const topic = rawTopics[idx] || (hasPartialTopics ? "General" : "");
      if (topic) {
        topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
      }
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
    uniqueQuestions,
    typeCounts,
    topicCounts,
    sortedTypes,
    hasTopics: topicCounts.size > 0,
    hasPartialTopics,
  };
}

function questionTopicForMeta(question, meta) {
  if (!meta?.hasTopics) return "";
  const raw = rawQuestionTopic(question);
  return raw || (meta.hasPartialTopics ? "General" : "");
}

function matchesSetupFilters(question, meta) {
  if (!state.selectedTypes.has(questionTypeKey(question))) return false;
  if (meta.hasTopics) {
    const topic = questionTopicForMeta(question, meta);
    if (!state.selectedTopics.has(topic)) return false;
  }
  return true;
}

function getFilteredQuestions(bank) {
  const meta = state.bankMeta || getBankMetadata(bank);
  return meta.uniqueQuestions.filter((question) => matchesSetupFilters(question, meta));
}

function shufflePreservingQuestionGroups(questions) {
  const groups = [];
  const groupIndexes = new Map();
  questions.forEach((question) => {
    const group = question.group;
    const key = group ? `group:${group}` : `question:${question.id}`;
    if (!groupIndexes.has(key)) {
      groupIndexes.set(key, groups.length);
      groups.push([]);
    }
    groups[groupIndexes.get(key)].push(question);
  });
  return shuffle(groups).flat();
}

function shuffleMatchColumns(pairs, rights) {
  const shuffledPairs = shuffle(pairs);
  let shuffledRights = shuffle(rights);
  if (shuffledPairs.length > 1 && shuffledRights.length > 1) {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const hasSamePosition = shuffledPairs.some((pair, i) => {
        const rightOpt = shuffledRights[i];
        return rightOpt && matchValue(rightOpt.text) === matchValue(pair.right);
      });
      if (!hasSamePosition) break;
      shuffledRights = shuffle(rights);
    }
  }
  return { pairs: shuffledPairs, rightOptions: shuffledRights };
}

function prepareQuestion(question, shuffleChoices) {
  const prepared = {
    ...question,
    choices: question.choices ? [...question.choices] : undefined,
    pairs: question.pairs ? question.pairs.map((pair) => ({ ...pair })) : undefined,
  };

  if (prepared.type === "mcq" || prepared.type === "multi") {
    const choicesLen = (prepared.choices || []).length;
    const order = shuffleChoices ? shuffle(range(choicesLen)) : range(choicesLen);
    prepared.choiceOrder = order;
    prepared.displayChoices = order.map((i) => prepared.choices[i]);
  }

  if (prepared.type === "tf") {
    const labels = Array.isArray(prepared.choices) ? prepared.choices : ["True", "False"];
    const options = [
      { value: true, label: labels[0] ?? "True" },
      { value: false, label: labels[1] ?? "False" },
    ];
    prepared.displayChoices = shuffleChoices ? shuffle(options) : options;
  }

  if (prepared.type === "match") {
    const basePairs = (prepared.pairs || []).map((pair) => ({ ...pair }));
    let rights;
    if (Array.isArray(prepared.options)) {
      rights = prepared.options.map((opt, i) => ({ originalIndex: i, text: opt }));
    } else {
      rights = basePairs.map((pair, i) => ({ originalIndex: i, text: pair.right }));
      if (Array.isArray(prepared.distractors)) {
        prepared.distractors.forEach((d, di) => {
          rights.push({ originalIndex: basePairs.length + di, text: d });
        });
      }
    }
    if (shuffleChoices) {
      const shuffled = shuffleMatchColumns(basePairs, rights);
      prepared.pairs = shuffled.pairs;
      prepared.rightOptions = shuffled.rightOptions;
    } else {
      prepared.pairs = basePairs;
      prepared.rightOptions = rights;
    }
  }

  return prepared;
}

function prepareAttempt(bank) {
  const meta = state.bankMeta || getBankMetadata(bank);
  // 1. Apply filters BEFORE shuffling (and deduplicate)
  const filtered = getFilteredQuestions(bank);

  let ordered;
  if (meta.hasTopics && state.topicGrouping === "grouped") {
    // 2A. Group by Topic: keep same-topic questions together
    const topicBuckets = new Map();
    filtered.forEach((question) => {
      const topic = questionTopicForMeta(question, meta);
      if (!topicBuckets.has(topic)) topicBuckets.set(topic, []);
      topicBuckets.get(topic).push({ ...question, _displayTopic: topic });
    });
    let entries = [...topicBuckets.entries()];
    // Shuffle Topics independently (does not alter question order inside topics)
    if (state.shuffleTopics && entries.length > 1) {
      entries = shuffle(entries);
    }
    // Shuffle Questions within each topic independently
    ordered = entries.flatMap(([, topicQuestions]) => (
      state.shuffleQuestions ? shufflePreservingQuestionGroups(topicQuestions) : topicQuestions
    ));
  } else {
    // 2B. Mixed Topics (or bank without topics): one continuous list without topic sections
    const mixed = filtered.map((question) => ({ ...question, _displayTopic: null }));
    ordered = state.shuffleQuestions ? shufflePreservingQuestionGroups(mixed) : mixed;
  }

  // Deduplicate safety guard + 3. Shuffle Choices independently
  const seen = new Set();
  const result = [];
  ordered.forEach((question) => {
    if (seen.has(question.id)) return;
    seen.add(question.id);
    result.push(prepareQuestion(question, state.shuffleChoices));
  });
  return result;
}

function setView(name) {
  const home = name === "home";
  els.home.hidden = !home;
  els.quiz.hidden = home;
}

function showHomeError(message) {
  els.homeStatus.hidden = false;
  els.homeStatus.textContent = message;
}

async function loadBanks() {
  const response = await fetch(`./data/banks.json?ts=${Date.now()}`);
  if (!response.ok) throw new Error("Could not load the bank list.");
  const data = await response.json();
  state.banks = data.banks ?? data;
}

function renderHome() {
  setView("home");
  els.bankList.innerHTML = "";
  const search = state.searchTerm.trim().toLocaleLowerCase();
  const banks = allQuizMetadata().filter((bank) => {
    if (!search) return true;
    return [bank.title, bank.description, bank.subject, bank.gradeLevel, bank.difficulty, bank.authorName]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase()
      .includes(search);
  });
  els.searchStatus.textContent = search ? `${banks.length} matching quiz${banks.length === 1 ? "" : "zes"} found.` : `${banks.length} quizzes available.`;
  const folders = new Map(visibleFolders().map((folder) => [folder.name, []]));
  banks.forEach((bank) => {
    const subject = folderForBank(bank);
    if (!folders.has(subject)) folders.set(subject, []);
    folders.get(subject).push(bank);
  });

  [...folders.entries()].filter(([, folderBanks]) => folderBanks.length).forEach(([subject, banks]) => {
      const folder = document.createElement("details");
      folder.className = "bank-folder";
      folder.open = false;

      const summary = document.createElement("summary");
      summary.innerHTML = `<span class="folder-name">${escapeHtml(subject)}</span><span class="folder-count">${banks.length} ${banks.length === 1 ? "quiz" : "quizzes"}</span>`;
      folder.append(summary);

      const list = document.createElement("div");
      list.className = "folder-quizzes";
      banks
        .sort((left, right) => left.title.localeCompare(right.title))
        .forEach((bank) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "quiz-link";
          const metadata = [bank.gradeLevel, bank.difficulty].filter(Boolean).join(" · ");
          const attempts = getProgress(bank.id);
          const history = attempts.length
            ? ` · ${attempts.length} attempt${attempts.length === 1 ? "" : "s"} · best ${Math.max(...attempts.map((attempt) => attempt.percent))}%`
            : "";
          button.innerHTML = `<strong>${escapeHtml(bank.title)}</strong><span class="count">${escapeHtml((metadata || "Open this set") + history)}</span>`;
          button.addEventListener("click", () => openBank(bank));
          list.append(button);
        });
      folder.append(list);
      els.bankList.append(folder);
    });
  if (!banks.length) {
    const empty = document.createElement("p");
    empty.className = "status";
    empty.textContent = "No quizzes match your search.";
    els.bankList.append(empty);
  }
}

function renderFolderManager() {
  els.folderManagerList.innerHTML = "";
  state.folders.forEach((folder) => {
    const row = document.createElement("div");
    row.className = "folder-manager-row";
    const name = document.createElement("strong");
    name.textContent = folder.name;
    const actions = document.createElement("div");
    actions.className = "folder-manager-actions";

    const rename = document.createElement("button");
    rename.type = "button";
    rename.className = "btn btn-ghost";
    rename.textContent = "Rename";
    rename.addEventListener("click", () => renameFolder(folder.name));

    const permission = document.createElement("select");
    permission.setAttribute("aria-label", `Permission for ${folder.name}`);
    permission.innerHTML = '<option value="public">Everyone</option><option value="private">Private</option>';
    permission.value = folder.permission === "private" ? "private" : "public";
    permission.addEventListener("change", () => {
      folder.permission = permission.value;
      saveFolderConfig();
      renderFolderManager();
      renderHome();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-ghost";
    remove.textContent = "Delete";
    remove.disabled = state.banks.some((bank) => folderForBank(bank) === folder.name);
    remove.title = remove.disabled ? "Move all quizzes out before deleting this folder" : "Delete folder";
    remove.addEventListener("click", () => deleteFolder(folder.name));

    actions.append(rename, permission, remove);
    row.append(name, actions);
    els.folderManagerList.append(row);
  });
  renderMoveControls();
}

function renderMoveControls() {
  state.banks.forEach((bank) => {
    const existing = document.getElementById(`move-${bank.id}`);
    if (existing) existing.remove();
  });
  state.banks.forEach((bank) => {
    const row = document.createElement("div");
    row.className = "folder-manager-row";
    const title = document.createElement("span");
    title.textContent = bank.title;
    const select = document.createElement("select");
    select.id = `move-${bank.id}`;
    select.setAttribute("aria-label", `Folder for ${bank.title}`);
    folderNames().forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      option.selected = folderForBank(bank) === name;
      select.append(option);
    });
    select.addEventListener("change", () => {
      state.folderAssignments[bank.id] = select.value;
      saveFolderConfig();
      renderHome();
      renderFolderManager();
    });
    row.append(title, select);
    els.folderManagerList.append(row);
  });
}

function addFolder() {
  const name = window.prompt("New folder name:");
  if (!name?.trim()) return;
  const normalized = name.trim();
  if (folderNames().some((folder) => folder.toLowerCase() === normalized.toLowerCase())) {
    window.alert("A folder with that name already exists.");
    return;
  }
  state.folders.push({ name: normalized, permission: DEFAULT_FOLDER_PERMISSION });
  saveFolderConfig();
  renderFolderManager();
  renderHome();
}

function renameFolder(oldName) {
  const nextName = window.prompt("Rename folder:", oldName);
  if (!nextName?.trim() || nextName.trim() === oldName) return;
  const normalized = nextName.trim();
  if (folderNames().some((folder) => folder.toLowerCase() === normalized.toLowerCase())) {
    window.alert("A folder with that name already exists.");
    return;
  }
  state.folders.find((folder) => folder.name === oldName).name = normalized;
  state.banks.forEach((bank) => {
    if (folderForBank(bank) === oldName) state.folderAssignments[bank.id] = normalized;
  });
  saveFolderConfig();
  renderFolderManager();
  renderHome();
}

function deleteFolder(name) {
  if (state.banks.some((bank) => folderForBank(bank) === name)) return;
  state.folders = state.folders.filter((folder) => folder.name !== name);
  saveFolderConfig();
  renderFolderManager();
  renderHome();
}

async function exportCurrentBank() {
  if (!state.bank) return;
  try {
    await downloadOfflineQuizHtml(state.bank);
  } catch (error) {
    window.alert(`Could not create an offline quiz: ${error.message}`);
    console.error("[quiz] Offline export failed:", error);
  }
}

async function openBank(meta) {
  if (meta.authored) {
    logActivity("opened-quiz", `Opened ${meta.title}`);
    openBankSetup(meta);
    return;
  }
  const response = await fetch(`./data/${meta.file}`);
  if (!response.ok) {
    showHomeError(`Could not load ${meta.title}.`);
    return;
  }
  const bank = await response.json();
  openBankSetup({ ...bank, file: meta.file, title: bank.title || meta.title });
}

function showFormStatus(message, isError = false) {
  els.quizFormStatus.textContent = message;
  els.quizFormStatus.classList.toggle("error", isError);
}

function submitQuiz(event) {
  event.preventDefault();
  if (!state.user) {
    showFormStatus("Log in before submitting a quiz.", true);
    return;
  }
  let questions;
  try {
    questions = JSON.parse(els.quizFormQuestions.value);
  } catch {
    showFormStatus("Questions must be valid JSON.", true);
    return;
  }
  if (!Array.isArray(questions) || !questions.length || questions.some((question) => !question || !question.type || !question.prompt && question.type !== "reading")) {
    showFormStatus("Add at least one valid question with a type and prompt.", true);
    return;
  }
  const quiz = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: els.quizFormTitle.value.trim(),
    subject: els.quizFormSubject.value.trim(),
    gradeLevel: els.quizFormGrade.value.trim() || "Mixed",
    difficulty: els.quizFormDifficulty.value,
    description: els.quizFormDescription.value.trim(),
    pinnedReferences: {
      text: els.quizFormPinnedText.value.trim(),
      images: els.quizFormPinnedImages.value.split(/\r?\n/).map((src) => src.trim()).filter(Boolean),
      videos: els.quizFormPinnedVideos.value.split(/\r?\n/).map((src) => src.trim()).filter(Boolean),
    },
    questions: questions.map((question, index) => ({ ...question, id: question.id || `q${index + 1}` })),
    author: state.user.username,
    authorName: state.user.name,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  if (!quiz.title || !quiz.subject) {
    showFormStatus("Title and subject are required.", true);
    return;
  }
  if (!quiz.pinnedReferences.text && !quiz.pinnedReferences.images.length && !quiz.pinnedReferences.videos.length) {
    delete quiz.pinnedReferences;
  }
  state.authoredQuizzes.push(quiz);
  if (!saveJson(STORAGE_KEYS.authoredQuizzes, state.authoredQuizzes)) {
    state.authoredQuizzes.pop();
    showFormStatus("Could not save this quiz in browser storage.", true);
    return;
  }
  logActivity("submitted-quiz", `Submitted ${quiz.title} for approval`);
  els.quizForm.reset();
  els.creator.hidden = true;
  showFormStatus("");
  renderHome();
  window.alert("Your quiz was submitted for admin approval.");
}

function renderAdminDashboard() {
  els.adminQuizList.innerHTML = "";
  const pending = state.authoredQuizzes.filter((quiz) => quiz.status === "pending");
  if (!pending.length) {
    const empty = document.createElement("p");
    empty.className = "feedback-empty";
    empty.textContent = "No quizzes are waiting for review.";
    els.adminQuizList.append(empty);
  }
  pending.forEach((quiz) => {
    const row = document.createElement("article");
    row.className = "admin-item";
    const info = document.createElement("div");
    info.innerHTML = `<strong>${escapeHtml(quiz.title)}</strong><span>${escapeHtml(quiz.subject)} · ${quiz.questions.length} question${quiz.questions.length === 1 ? "" : "s"} · by ${escapeHtml(quiz.authorName || quiz.author)}</span>`;
    const actions = document.createElement("div");
    const approve = document.createElement("button");
    approve.type = "button";
    approve.className = "btn btn-primary btn-small";
    approve.textContent = "Approve";
    approve.addEventListener("click", () => moderateQuiz(quiz.id, "approved"));
    const reject = document.createElement("button");
    reject.type = "button";
    reject.className = "btn btn-ghost btn-small";
    reject.textContent = "Reject";
    reject.addEventListener("click", () => moderateQuiz(quiz.id, "rejected"));
    actions.append(approve, reject);
    row.append(info, actions);
    els.adminQuizList.append(row);
  });
  els.activityList.innerHTML = "";
  readJson(STORAGE_KEYS.activity, []).slice(0, 25).forEach((item) => {
    const row = document.createElement("p");
    const date = new Date(item.at);
    row.textContent = `${Number.isNaN(date.getTime()) ? item.at : date.toLocaleString()} · ${item.email} · ${item.detail}`;
    els.activityList.append(row);
  });
}

function moderateQuiz(id, status) {
  const quiz = state.authoredQuizzes.find((item) => item.id === id);
  if (!quiz) return;
  quiz.status = status;
  saveJson(STORAGE_KEYS.authoredQuizzes, state.authoredQuizzes);
  logActivity(status === "approved" ? "approved-quiz" : "rejected-quiz", `${status === "approved" ? "Approved" : "Rejected"} ${quiz.title}`);
  renderAdminDashboard();
  renderHome();
}

function openBankSetup(bank) {
  stopTimedTimer();
  stopFlashcardTimer();
  state.flashcardActive = false;
  const meta = getBankMetadata(bank);
  state.bank = bank;
  state.bankMeta = meta;
  state.selectedTypes = new Set(meta.sortedTypes);
  state.selectedTopics = new Set(meta.topicCounts.keys());
  state.questions = [];
  state.answers = {};
  state.revealed = {};
  state.submitted = false;
  state.score = null;
  state.currentAttemptId = null;
  state.attemptStartedAt = null;
  state.questionAttempts = {};
  state.retryingQuestionId = null;
  state.searchTargetId = null;
  state.quizStarted = false;
  state.hasActiveAttempt = false;
  state.bookmarks = loadBookmarks(bank.id);
  els.title.textContent = bank.title;
  if (els.setupBankDesc) {
    els.setupBankDesc.textContent = bank.description
      || "Choose question types, topics, organization, and shuffle options before starting.";
  }
  showSetupView(true);
  renderSetupPanel();
  setView("quiz");
}

function showSetupView(show) {
  if (els.quizSetup) els.quizSetup.hidden = !show;
  if (els.quizActive) els.quizActive.hidden = show;
  if (els.flashcardsView) els.flashcardsView.hidden = true;
  if (els.btnConfigureQuiz) els.btnConfigureQuiz.hidden = show;
  if (els.btnRestartQuiz) els.btnRestartQuiz.hidden = show;
  if (els.btnOpenFlashcards) els.btnOpenFlashcards.hidden = show;
  if (els.btnResumeQuiz) els.btnResumeQuiz.hidden = !(show && state.hasActiveAttempt);
  if (els.btnStartQuiz) {
    els.btnStartQuiz.textContent = state.hasActiveAttempt ? "Apply & Start Quiz" : "Start Quiz";
  }
}

function reopenSetup() {
  if (!state.bank) return;
  stopTimedTimer();
  showSetupView(true);
  renderSetupPanel();
}

function resumeQuiz() {
  if (!state.bank || !state.hasActiveAttempt) return;
  showSetupView(false);
  if (state.mode === "timed" && !state.submitted) {
    startTimedTimer();
  }
}

function startAttempt(bank) {
  if (!state.bankMeta || state.bank?.id !== bank.id) {
    state.bankMeta = getBankMetadata(bank);
  }
  const matching = getFilteredQuestions(bank);
  if (!matching.length) {
    showSetupView(true);
    updateSetupSummary();
    return;
  }
  stopTimedTimer();
  stopFlashcardTimer();
  state.bank = bank;
  state.questions = prepareAttempt(bank);
  state.answers = {};
  state.revealed = {};
  state.submitted = false;
  state.score = null;
  state.attemptStartedAt = Date.now();
  state.currentAttemptId = null;
  state.questionAttempts = {};
  state.retryingQuestionId = null;
  state.searchTargetId = null;
  state.quizStarted = true;
  state.hasActiveAttempt = true;
  state.bookmarks = loadBookmarks(bank.id);
  state.activeId = state.questions[0]?.id ?? null;
  state.timedIndex = 0;
  state.timedSeconds = 20;
  els.title.textContent = bank.title;
  showSetupView(false);
  renderPinnedReference(bank);
  renderActiveConfigSummary();
  setView("quiz");
  renderQuiz();
}

function renderSetupPanel() {
  if (!state.bank) return;
  const meta = state.bankMeta || getBankMetadata(state.bank);
  state.bankMeta = meta;

  document.querySelectorAll('input[name="mode"]').forEach((input) => {
    input.checked = input.value === state.mode;
  });

  renderQuizFilters(meta);
  syncTopicGroupingControls(meta);
  syncShuffleControls(meta);
  updateSetupSummary();
}

function syncTopicGroupingControls(meta) {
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

function syncShuffleControls(meta) {
  if (els.shuffleQuestions) els.shuffleQuestions.checked = state.shuffleQuestions;
  if (els.shuffleChoices) els.shuffleChoices.checked = state.shuffleChoices;

  const canShuffleTopics = meta.topicCounts.size > 1 && state.topicGrouping === "grouped";
  if (els.shuffleTopics) {
    els.shuffleTopics.checked = state.shuffleTopics;
    els.shuffleTopics.disabled = !canShuffleTopics;
  }
  if (els.shuffleTopicsOption) {
    els.shuffleTopicsOption.classList.toggle("is-disabled", !canShuffleTopics);
  }
  if (els.shuffleTopicsHint) {
    if (!meta.hasTopics || meta.topicCounts.size <= 1) {
      els.shuffleTopicsHint.textContent = "Requires multiple topics in this bank.";
    } else if (state.topicGrouping !== "grouped") {
      els.shuffleTopicsHint.textContent = "Applies only when Group by Topic is selected.";
    } else {
      els.shuffleTopicsHint.textContent = "Randomize the order of topic sections when Group by Topic is enabled.";
    }
  }
}

function renderCheckboxChip({ labelText, count, checked, datasetKey, datasetValue, onToggle }) {
  const chip = document.createElement("label");
  chip.className = `filter-chip ${checked ? "is-active" : ""}`;
  chip.dataset[datasetKey] = datasetValue;

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => {
    onToggle(input.checked);
    chip.classList.toggle("is-active", input.checked);
  });

  const label = document.createElement("span");
  label.textContent = labelText;

  const badge = document.createElement("span");
  badge.className = "chip-count";
  badge.textContent = String(count);

  chip.append(input, label, badge);
  return chip;
}

function renderQuizFilters(meta = state.bankMeta) {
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
        els.quizTypeButtons.append(renderCheckboxChip({
          labelText: label,
          count,
          checked: state.selectedTypes.has(typeKey),
          datasetKey: "type",
          datasetValue: typeKey,
          onToggle: (isChecked) => {
            if (isChecked) state.selectedTypes.add(typeKey);
            else state.selectedTypes.delete(typeKey);
            updateSetupSummary();
          },
        }));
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
        els.quizTopicButtons.append(renderCheckboxChip({
          labelText: topicName,
          count,
          checked: state.selectedTopics.has(topicName),
          datasetKey: "topic",
          datasetValue: topicName,
          onToggle: (isChecked) => {
            if (isChecked) state.selectedTopics.add(topicName);
            else state.selectedTopics.delete(topicName);
            updateSetupSummary();
          },
        }));
      });
    } else {
      els.quizTopicFilters.hidden = true;
    }
  }
}

function selectAllTypes() {
  if (!state.bankMeta) return;
  state.selectedTypes = new Set(state.bankMeta.sortedTypes);
  renderQuizFilters(state.bankMeta);
  updateSetupSummary();
}

function clearAllTypes() {
  state.selectedTypes.clear();
  renderQuizFilters(state.bankMeta);
  updateSetupSummary();
}

function selectAllTopics() {
  if (!state.bankMeta) return;
  state.selectedTopics = new Set(state.bankMeta.topicCounts.keys());
  renderQuizFilters(state.bankMeta);
  updateSetupSummary();
}

function clearAllTopics() {
  state.selectedTopics.clear();
  renderQuizFilters(state.bankMeta);
  updateSetupSummary();
}

function formatSelectedTypesText(meta) {
  if (!state.selectedTypes.size) return "None";
  if (state.selectedTypes.size === meta.sortedTypes.length) {
    return `All (${meta.sortedTypes.length})`;
  }
  return meta.sortedTypes
    .filter((t) => state.selectedTypes.has(t))
    .map((t) => TYPE_LABELS[t] || t)
    .join(", ");
}

function formatSelectedTopicsText(meta) {
  if (!meta.hasTopics) return "No topic sections";
  const allTopics = [...meta.topicCounts.keys()];
  if (!state.selectedTopics.size) return "None";
  if (state.selectedTopics.size === allTopics.length) {
    return `All (${allTopics.length})`;
  }
  const selected = allTopics.filter((t) => state.selectedTopics.has(t));
  if (selected.length <= 3) return selected.join(", ");
  return `${selected.slice(0, 2).join(", ")} +${selected.length - 2} more`;
}

function updateSetupSummary() {
  if (!state.bank || !state.bankMeta) return;
  const meta = state.bankMeta;
  const total = meta.uniqueQuestions.length;
  const matchingCount = getFilteredQuestions(state.bank).length;

  if (els.setupMatchCount) {
    els.setupMatchCount.textContent = `${matchingCount} of ${total} questions selected`;
    els.setupMatchCount.classList.toggle("is-empty", matchingCount === 0);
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
      strong.textContent = `${label}:`;
      pill.append(strong, document.createTextNode(` ${value}`));
      els.setupSummaryDetails.append(pill);
    });
  }

  if (els.setupWarning) {
    if (matchingCount === 0) {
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
    els.btnStartQuiz.disabled = matchingCount === 0;
  }
}

function renderActiveConfigSummary() {
  if (!els.activeConfigSummary || !state.bank || !state.bankMeta) return;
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
    strong.textContent = `${label}:`;
    pill.append(strong, document.createTextNode(` ${value}`));
    els.activeConfigSummary.append(pill);
  });
}

function getProgress(bankId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEYS.progress}:${bankId}`);
    const attempts = raw ? JSON.parse(raw) : [];
    return Array.isArray(attempts) ? attempts.filter((attempt) => Number.isFinite(attempt.percent)) : [];
  } catch {
    return [];
  }
}

function saveProgress() {
  if (!state.bank || !state.score) return;
  const attempts = getProgress(state.bank.id);
  const previous = attempts.at(-1);
  const percent = state.score.total ? Math.round((state.score.correct / state.score.total) * 100) : 0;
  const record = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    attemptNumber: Math.max(attempts.length, ...attempts.map((attempt) => Number(attempt.attemptNumber) || 0)) + 1,
    quizName: state.bank.title,
    date: new Date().toISOString(),
    correct: state.score.correct,
    incorrect: state.score.total - state.score.correct,
    total: state.score.total,
    totalQuestions: state.questions.length,
    points: state.score.correct,
    percent,
    timeTakenSeconds: Math.max(0, Math.floor((Date.now() - (state.attemptStartedAt || Date.now())) / 1000)),
    questionAttempts: { ...state.questionAttempts },
    mode: state.mode,
  };
  record.performance = previous
    ? percent > previous.percent ? "improved" : percent < previous.percent ? "decreased" : "same"
    : "first";
  attempts.push(record);
  state.currentAttemptId = record.id;
  persist(`${STORAGE_KEYS.progress}:${state.bank.id}`, JSON.stringify(attempts));
  return record;
}

function updateCurrentAttemptProgress() {
  if (!state.bank || !state.score || !state.currentAttemptId) return;
  const attempts = getProgress(state.bank.id);
  const record = attempts.find((attempt) => attempt.id === state.currentAttemptId);
  if (!record) return;
  record.correct = state.score.correct;
  record.incorrect = state.score.total - state.score.correct;
  record.total = state.score.total;
  record.totalQuestions = state.questions.length;
  record.points = state.score.correct;
  record.percent = state.score.total ? Math.round((state.score.correct / state.score.total) * 100) : 0;
  record.questionAttempts = { ...state.questionAttempts };
  const index = attempts.indexOf(record);
  const previous = attempts[index - 1];
  record.performance = previous
    ? record.percent > previous.percent ? "improved" : record.percent < previous.percent ? "decreased" : "same"
    : "first";
  persist(`${STORAGE_KEYS.progress}:${state.bank.id}`, JSON.stringify(attempts));
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

function renderAttemptHistory() {
  if (!state.bank || !els.attemptHistory || !els.attemptHistoryList) return;
  const attempts = getProgress(state.bank.id);
  els.attemptHistory.hidden = attempts.length === 0;
  els.attemptHistoryList.innerHTML = "";
  [...attempts].reverse().forEach((attempt, index, latestFirst) => {
    const item = document.createElement("article");
    item.className = "attempt-history-item";
    const title = document.createElement("strong");
    title.textContent = `Attempt ${attempt.attemptNumber || attempts.length - index} · ${attempt.quizName || state.bank.title}`;
    const details = document.createElement("p");
    const total = Number(attempt.total) || 0;
    const correct = Number(attempt.correct) || 0;
    const totalQuestions = Number(attempt.totalQuestions) || total;
    const incorrect = Number.isFinite(Number(attempt.incorrect)) ? Number(attempt.incorrect) : Math.max(0, total - correct);
    const date = new Date(attempt.date);
    const dateText = Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
    details.textContent = `${dateText} · ${totalQuestions} questions · ${correct} correct · ${incorrect} incorrect · ${attempt.points ?? correct}/${total} points (${attempt.percent}%) · ${formatDuration(attempt.timeTakenSeconds)} · ${attempt.mode || "quiz"}`;
    item.append(title, details);

    const previous = latestFirst[index + 1];
    if (previous) {
      const comparison = document.createElement("p");
      const difference = Number(attempt.percent) - Number(previous.percent);
      comparison.className = "attempt-comparison";
      comparison.textContent = difference > 0
        ? `Improved by ${difference} percentage point${difference === 1 ? "" : "s"} compared with the previous attempt.`
        : difference < 0
          ? `Decreased by ${Math.abs(difference)} percentage point${difference === -1 ? "" : "s"} compared with the previous attempt.`
          : "Performance stayed the same as the previous attempt.";
      item.append(comparison);
    } else {
      const comparison = document.createElement("p");
      comparison.className = "attempt-comparison";
      comparison.textContent = "First recorded attempt.";
      item.append(comparison);
    }
    els.attemptHistoryList.append(item);
  });
}

function userAnswer(question) {
  return state.answers[question.id];
}

function setUserAnswer(question, value) {
  state.answers[question.id] = value;
  const button = jumpButtons.get(question.id);
  if (button) button.className = jumpClass(question);
  updateProgress();
}

function isAnswered(question) {
  return gradeQuestion(question).answered;
}

const SUPERSCRIPT_DIGITS = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
  "⁺": "+", "⁻": "-",
};

function parseNumericAnswer(value) {
  let s = String(value ?? "").trim();
  if (!s) return NaN;
  s = s.replace(/[\u2212\u2013\u2014]/g, "-");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, (run) => "^" + [...run].map((ch) => SUPERSCRIPT_DIGITS[ch] ?? "").join(""));
  s = s.replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1");

  const sciMatch = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\s*(?:[×x*]|\u00d7)\s*10\s*\^\s*([+-]?\d+)(?:\s|$|[a-zA-Z%°])/i);
  if (sciMatch) {
    const val = Number(`${sciMatch[1]}e${sciMatch[2]}`);
    return Number.isFinite(val) ? val : NaN;
  }

  const powMatch = s.match(/^([+-]?)10\s*\^\s*([+-]?\d+)(?:\s|$|[a-zA-Z%°])/i);
  if (powMatch) {
    const val = Number(`${powMatch[1] === "-" ? "-1" : "1"}e${powMatch[2]}`);
    return Number.isFinite(val) ? val : NaN;
  }

  const numMatch = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?:\s|$|[a-zA-Z%°])/i);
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

function gradeQuestion(question) {
  const answer = userAnswer(question);
  if (question.type === "reading") {
    return { scored: false, correct: null, answered: false };
  }
  if (question.type === "writing") {
    return { scored: false, correct: null, answered: Boolean(String(answer ?? "").trim()) };
  }
  if (isCodeQuestion(question)) {
    return {
      scored: true,
      correct: typeof answer === "string"
        && acceptedCodeAnswers(question).some((expected) => normalizeCode(answer) === normalizeCode(expected)),
      answered: typeof answer === "string" && answer.length > 0,
    };
  }
  if (question.type === "numeric") {
    const raw = typeof answer === "string" ? answer.trim() : (answer !== undefined && answer !== null ? String(answer).trim() : "");
    const answered = raw.length > 0;
    if (!answered) return { scored: true, correct: false, answered: false };
    const accepted = (question.acceptedAnswers ?? [question.answer]).map(String);
    const textMatch = accepted.some((a) => a.trim().toLowerCase() === raw.toLowerCase());
    if (textMatch) return { scored: true, correct: true, answered: true };
    const num = parseNumericAnswer(raw);
    const numMatch = Number.isFinite(num) && accepted.some((a) => numericValuesMatch(num, parseNumericAnswer(a)));
    return { scored: true, correct: numMatch, answered: true };
  }
  if (answer === undefined || answer === null || (Array.isArray(answer) && answer.some((item) => item === null || item === undefined || item === ""))) {
    return { scored: true, correct: false, answered: false };
  }
  if (question.type === "mcq") {
    const isCorrect = Array.isArray(question.answer)
      ? question.answer.includes(answer)
      : (question.acceptedAnswers ? question.acceptedAnswers.includes(answer) : answer === question.answer);
    return { scored: true, correct: isCorrect, answered: true };
  }
  if (question.type === "tf") return { scored: true, correct: answer === question.answer, answered: true };
  if (question.type === "multi") {
    const expected = Array.isArray(question.answer) ? question.answer : [question.answer];
    return { scored: true, correct: sameSet(answer, expected), answered: true };
  }
  if (question.type === "match") {
    const ok = question.pairs.every((pair, i) => {
      const selectedIndex = Number(answer[i]);
      if (!Number.isInteger(selectedIndex) || selectedIndex < 0) return false;
      const opt = question.rightOptions?.find((o) => o.originalIndex === selectedIndex);
      const selectedText = matchValue(opt ? opt.text : (question.pairs[selectedIndex] ? question.pairs[selectedIndex].right : undefined));
      const expectedText = matchValue(pair.right);
      if (selectedText !== undefined && selectedText === expectedText) return true;
      if (Array.isArray(pair.acceptedMatches) && pair.acceptedMatches.includes(selectedText)) return true;
      return false;
    });
    return { scored: true, correct: ok, answered: true };
  }
  return { scored: true, correct: false, answered: false };
}

function computeScore() {
  const visible = visibleQuestions().map(({ question }) => question);
  const target = visible.length ? visible : state.questions;
  const scored = target.filter((question) => isScoredType(question.type));
  const correct = scored.filter((question) => gradeQuestion(question).correct).length;
  return { correct, total: scored.length };
}

function questionIsLocked(question) {
  if (state.retryingQuestionId === question.id) return Boolean(state.revealed[question.id]);
  return state.submitted || Boolean(state.revealed[question.id] && state.mode === "practice");
}

function questionInputsLocked(question, locked) {
  return locked || (state.submitted && state.retryingQuestionId !== question.id);
}

function matchesQuestionFilter(question) {
  if (state.bookmarksOnly && !state.bookmarks.has(question.id)) return false;
  return true;
}

function visibleQuestions() {
  return state.questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => matchesQuestionFilter(question));
}

function updateProgress() {
  const visible = visibleQuestions();
  const total = state.questions.length;
  const isFiltered = visible.length !== total;
  const answered = visible.filter(({ question }) => isAnswered(question)).length;
  const bookmarked = state.questions.filter((question) => state.bookmarks.has(question.id)).length;
  const countStr = isFiltered ? `${visible.length} of ${total} questions shown` : `${total} questions`;
  els.progress.textContent = `${countStr} · ${answered} answered · ${bookmarked} bookmarked`;
  if (state.submitted && state.score) {
    els.scoreBanner.hidden = false;
    els.scoreBanner.textContent =
      state.score.total === 0
        ? "Submitted — writing questions are self-graded against the model answers."
        : `Score: ${state.score.correct} / ${state.score.total} (writing items excluded)`;
    if (state.score.total > 0) {
      const attempts = getProgress(state.bank.id);
      const best = Math.max(...attempts.map((attempt) => attempt.percent), Math.round((state.score.correct / state.score.total) * 100));
      els.scoreBanner.textContent += ` · Best: ${best}%`;
    }
  } else {
    els.scoreBanner.hidden = true;
  }
}

function jumpClass(question) {
  const classes = ["jump-btn"];
  if (state.activeId === question.id) classes.push("is-active");
  if (isAnswered(question)) classes.push("is-answered");
  if (state.bookmarks.has(question.id)) classes.push("is-bookmarked");
  const locked = questionIsLocked(question);
  if ((locked || state.submitted) && state.retryingQuestionId !== question.id) {
    const result = gradeQuestion(question);
    if (question.type === "writing") {
      /* no correct/incorrect */
    } else if (result.correct) classes.push("is-correct");
    else if (result.answered || state.submitted) classes.push("is-incorrect");
  }
  return classes.join(" ");
}

function updateJumpNav() {
  const items = visibleQuestions();
  visibleJumpIds = items.map(({ question }) => question.id);
  jumpButtons = new Map();
  els.jumpGrid.innerHTML = "";
  items.forEach(({ question, index }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = jumpClass(question);
    button.textContent = String(index + 1);
    button.title = state.bookmarks.has(question.id) ? `Question ${index + 1} (bookmarked)` : `Question ${index + 1}`;
    button.addEventListener("click", () => jumpTo(question.id));
    jumpButtons.set(question.id, button);
    els.jumpGrid.append(button);
  });
  refreshJumpNav();
}

function refreshJumpNav() {
  visibleQuestions().forEach(({ question }) => {
    const button = jumpButtons.get(question.id);
    if (button) button.className = jumpClass(question);
  });
  const visibleItems = visibleJumpIds.length;
  const activeIndex = visibleJumpIds.indexOf(state.activeId);
  els.emptyFilter.hidden = visibleItems > 0;
  if (visibleItems === 0) {
    if (state.bookmarksOnly) {
      els.emptyFilter.textContent = "No bookmarked questions yet. Star a question to save it here.";
    } else {
      els.emptyFilter.textContent = "No questions match the selected filters.";
    }
  }
  if (els.jumpPrev) els.jumpPrev.disabled = activeIndex <= 0;
  if (els.jumpNext) els.jumpNext.disabled = activeIndex === -1 || activeIndex >= visibleItems - 1;
  lastActiveId = state.activeId;
}

function refreshActiveJumpNav() {
  [lastActiveId, state.activeId].forEach((id) => {
    if (!id) return;
    const question = state.questions.find((item) => item.id === id);
    const button = jumpButtons.get(id);
    if (question && button) button.className = jumpClass(question);
  });
  const visibleItems = visibleJumpIds.length;
  const activeIndex = visibleJumpIds.indexOf(state.activeId);
  if (els.jumpPrev) els.jumpPrev.disabled = activeIndex <= 0;
  if (els.jumpNext) els.jumpNext.disabled = activeIndex === -1 || activeIndex >= visibleItems - 1;
  lastActiveId = state.activeId;
}

function moveActiveQuestion(step) {
  if (!visibleJumpIds.length) return;
  const currentIndex = visibleJumpIds.indexOf(state.activeId);
  const fallbackIndex = step > 0 ? -1 : visibleJumpIds.length;
  const nextIndex = Math.min(Math.max((currentIndex === -1 ? fallbackIndex : currentIndex) + step, 0), visibleJumpIds.length - 1);
  jumpTo(visibleJumpIds[nextIndex]);
}

function jumpTo(id) {
  const card = document.getElementById(`question-${id}`);
  if (!card) return;
  state.activeId = id;
  refreshActiveJumpNav();
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function applyVisibility() {
  state.questions.forEach((question) => {
    const card = document.getElementById(`question-${question.id}`);
    if (!card) return;
    const show = matchesQuestionFilter(question);
    card.classList.toggle("is-hidden", !show);
  });
  const visible = visibleQuestions();
  const visibleTopicCounts = new Map();
  visible.forEach(({ question }) => {
    if (question._displayTopic) {
      visibleTopicCounts.set(question._displayTopic, (visibleTopicCounts.get(question._displayTopic) || 0) + 1);
    }
  });
  if (els.list) {
    els.list.querySelectorAll(".question-section").forEach((heading) => {
      const topic = heading.dataset.topic;
      const count = visibleTopicCounts.get(topic) || 0;
      heading.classList.toggle("is-hidden", count === 0);
      const countEl = heading.querySelector(".topic-section-count");
      if (countEl && count > 0) {
        countEl.textContent = `${count} ${count === 1 ? "question" : "questions"}`;
      }
    });
  }
  const visibleIds = visible.map(({ question }) => question.id);
  if (visibleIds.length && !visibleIds.includes(state.activeId)) {
    state.activeId = visibleIds[0];
  }
  updateJumpNav();
  updateProgress();
}

function renderQuiz() {
  updateProgress();
  els.btnSubmit.hidden = state.mode !== "test" || state.submitted;
  els.btnNextTimed.hidden = state.mode !== "timed" || state.submitted;
  els.btnFinishPractice.hidden = state.mode !== "practice" || state.submitted;
  els.timer.hidden = state.mode !== "timed" || state.submitted;
  els.jumpNav.hidden = state.mode === "timed";
  renderQuestionSearchResults();
  els.list.innerHTML = "";
  const visible = visibleQuestions();
  const questions = state.mode === "timed"
    ? (visible[state.timedIndex] ? [visible[state.timedIndex].question] : [])
    : state.questions;

  const topicTotals = new Map();
  if (state.topicGrouping === "grouped") {
    questions.forEach((q) => {
      if (q._displayTopic) {
        topicTotals.set(q._displayTopic, (topicTotals.get(q._displayTopic) || 0) + 1);
      }
    });
  }

  const fragment = document.createDocumentFragment();
  const mathTargets = [];
  let previousTopic = null;
  questions.forEach((question, index) => {
    const actualIndex = state.mode === "timed"
      ? (visible[state.timedIndex] ? visible[state.timedIndex].index : state.timedIndex)
      : index;
    if (state.topicGrouping === "grouped" && question._displayTopic && question._displayTopic !== previousTopic) {
      const heading = document.createElement("h2");
      heading.className = "question-section";
      heading.dataset.topic = question._displayTopic;
      const titleSpan = document.createElement("span");
      titleSpan.textContent = question._displayTopic;
      const countSpan = document.createElement("span");
      countSpan.className = "topic-section-count";
      const topicCount = topicTotals.get(question._displayTopic) || 0;
      countSpan.textContent = `${topicCount} ${topicCount === 1 ? "question" : "questions"}`;
      heading.append(titleSpan, countSpan);
      fragment.append(heading);
      previousTopic = question._displayTopic;
    }
    const article = document.createElement("article");
    article.className = "card question-card";
    article.id = `question-${question.id}`;
    article.dataset.id = question.id;
    const isHidden = !matchesQuestionFilter(question);
    if (isHidden) {
      article.classList.add("is-hidden");
    }
    renderQuestionCard(article, question, actualIndex, { skipMath: true });
    fragment.append(article);
    if (!isHidden) mathTargets.push(article);
  });
  if (state.searchTargetId && !state.questions.some((question) => question.id === state.searchTargetId)) {
    const rawQuestion = state.bankMeta?.uniqueQuestions.find((question) => question.id === state.searchTargetId);
    if (rawQuestion) {
      const notice = document.createElement("p");
      notice.className = "search-preview-note";
      notice.textContent = "This question is outside the selected quiz filters. It is shown as a preview and is not included in this attempt's score.";
      fragment.append(notice);
      const preview = document.createElement("article");
      preview.className = "card question-card search-preview";
      preview.id = `question-${rawQuestion.id}`;
      preview.dataset.id = rawQuestion.id;
      renderQuestionCard(preview, prepareQuestion(rawQuestion, false), -1, { skipMath: true });
      fragment.append(preview);
      mathTargets.push(preview);
    }
  }
  els.list.append(fragment);
  applyVisibility();
  observeQuestions();
  scheduleMathBatch(mathTargets);
  if (state.mode === "timed" && !state.submitted) {
    els.btnNextTimed.textContent = state.timedIndex >= visible.length - 1 ? "Finish" : "Next question";
    startTimedTimer();
  }
  renderAttemptHistory();
}



function renderQuestionCard(article, question, index, options = {}) {
  article.innerHTML = "";
  const questionIndex = index >= 0 ? index : state.questions.findIndex((item) => item.id === question.id);
  const isPreview = questionIndex < 0;
  const locked = questionIsLocked(question);
  const result = !isPreview && (locked || state.submitted) && state.retryingQuestionId !== question.id ? gradeQuestion(question) : null;

  const top = document.createElement("div");
  top.className = "question-top";
  const kicker = document.createElement("p");
  kicker.className = "question-kicker";
  kicker.textContent = questionIndex >= 0 ? `Question ${questionIndex + 1}` : "Search result";
  const attempts = state.questionAttempts[question.id] || 0;
  if (attempts) {
    const attemptCount = document.createElement("span");
    attemptCount.className = "question-attempt-count";
    attemptCount.textContent = `${attempts} attempt${attempts === 1 ? "" : "s"}`;
    kicker.append(" · ", attemptCount);
  }
  const bookmark = document.createElement("button");
  bookmark.type = "button";
  bookmark.className = "bookmark-btn";
  const marked = state.bookmarks.has(question.id);
  bookmark.setAttribute("aria-pressed", marked ? "true" : "false");
  bookmark.textContent = marked ? "★ Bookmarked" : "☆ Bookmark";
  bookmark.addEventListener("click", () => toggleBookmark(question.id));
  top.append(kicker, bookmark);
  article.append(top);

  if (state.topicGrouping === "mixed") {
    const topic = rawQuestionTopic(question) || (state.bankMeta?.hasPartialTopics ? "General" : "");
    if (topic) {
      const label = document.createElement("p");
      label.className = "question-topic-label";
      label.textContent = `Topic: ${topic}`;
      article.append(label);
    }
  }

  if (question.type !== "reading") {
    const prompt = document.createElement("p");
    prompt.className = "prompt";
    appendContent(prompt, question.prompt);
    if (hasArabic(question.prompt)) {
      prompt.dir = "rtl";
      prompt.classList.add("dir-rtl");
    }
    article.append(prompt);
  }
  appendImages(article, question.image ?? question.images);

  if (question.type === "mcq" || question.type === "tf") renderSingleChoice(article, question, locked, result);
  if (question.type === "multi") renderMulti(article, question, locked, result);
  if (question.type === "match") renderMatch(article, question, locked, result);
  if (question.type === "writing") renderWriting(article, question, locked);
  if (question.type === "reading") renderReading(article, question);
  if (question.type === "numeric") renderNumeric(article, question, locked, result);
  if (isCodeQuestion(question)) renderCode(article, question, locked, result);

  if ((locked || state.submitted) && question.explanation) {
    const explanation = document.createElement("p");
    explanation.className = "explanation";
    const heading = document.createElement("strong");
    heading.textContent = "Explanation";
    explanation.append(heading);
    appendContent(explanation, question.explanation);
    appendImages(explanation, question.explanationImages, "answer-images");
    if (hasArabic(question.explanation)) {
      explanation.dir = "rtl";
      explanation.classList.add("dir-rtl");
    }
    article.append(explanation);
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";
  if (((state.mode === "practice" && !state.submitted && !locked) || state.retryingQuestionId === question.id) && question.type !== "reading") {
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn btn-secondary";
    check.textContent = state.retryingQuestionId === question.id ? "Submit retry" : "Check";
    check.disabled = locked;
    check.addEventListener("click", () => checkQuestion(question, index));
    actions.append(check);
  }

  if (result && result.scored && result.answered && !result.correct && (state.revealed[question.id] || state.submitted) && questionIndex >= 0 && state.retryingQuestionId !== question.id) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn btn-ghost";
    retry.textContent = "Retry Question";
    retry.addEventListener("click", () => retryQuestion(question));
    actions.append(retry);
  }

  const feedback = document.createElement("p");
  feedback.className = "feedback";
  const message = feedbackMessage(question, result);
  if (message) {
    feedback.classList.add(message.kind);
    feedback.textContent = message.text;
  } else {
    feedback.hidden = true;
  }
  actions.append(feedback);
  article.append(actions);
  if (!options.skipMath) renderMath(article);
}

function renderReading(host, question) {
  const reading = document.createElement("div");
  reading.className = "reading-text";
  reading.textContent = question.text || question.prompt || "";
  if (hasArabic(reading.textContent)) {
    reading.dir = "rtl";
    reading.classList.add("dir-rtl");
  }
  host.append(reading);
}

function feedbackMessage(question, result) {
  if (state.mode === "practice" && state.revealed[question.id] && result) {
    if (question.type === "writing") return { kind: "warn", text: "Model answer shown — grade this one yourself." };
    return result.correct
      ? { kind: "ok", text: "Correct." }
      : { kind: "err", text: "Not quite — the correct answer is highlighted." };
  }
  if (state.submitted && result) {
    if (question.type === "writing") return { kind: "warn", text: "Not counted in the numeric score." };
    return result.correct ? { kind: "ok", text: "Correct." } : { kind: "err", text: "Incorrect." };
  }
  return null;
}

function choiceClass(question, originalIndex, locked, result) {
  if (!locked && (!state.submitted || state.retryingQuestionId === question.id)) return "choice";
  const answer = userAnswer(question);
  if (question.type === "mcq") {
    const isExpected = Array.isArray(question.answer)
      ? question.answer.includes(originalIndex)
      : (question.acceptedAnswers ? question.acceptedAnswers.includes(originalIndex) : originalIndex === question.answer);
    if (isExpected) return "choice correct";
    if (answer === originalIndex && result && !result.correct) return "choice incorrect";
  }
  if (question.type === "tf") {
    const value = originalIndex;
    if (value === question.answer) return "choice correct";
    if (answer === value && result && !result.correct) return "choice incorrect";
  }
  if (question.type === "multi") {
    const expected = new Set(Array.isArray(question.answer) ? question.answer : [question.answer]);
    const selected = new Set(answer ?? []);
    if (expected.has(originalIndex)) return "choice correct";
    if (selected.has(originalIndex) && !expected.has(originalIndex)) return "choice incorrect";
  }
  return "choice";
}

function renderSingleChoice(host, question, locked, result) {
  const list = document.createElement("ul");
  list.className = "choices";
  const name = `q-${question.id}`;

  if (question.type === "mcq") {
    question.displayChoices.forEach((label, displayIndex) => {
      const originalIndex = question.choiceOrder[displayIndex];
      list.append(choiceRow({
        name,
        type: "radio",
        label,
        checked: userAnswer(question) === originalIndex,
        disabled: questionInputsLocked(question, locked),
        className: choiceClass(question, originalIndex, locked, result),
        onChange: () => setUserAnswer(question, originalIndex),
      }));
    });
  } else {
    question.displayChoices.forEach((option) => {
      list.append(choiceRow({
        name,
        type: "radio",
        label: option.label,
        checked: userAnswer(question) === option.value,
        disabled: questionInputsLocked(question, locked),
        className: choiceClass(question, option.value, locked, result),
        onChange: () => setUserAnswer(question, option.value),
      }));
    });
  }

  host.append(list);
}

function renderMulti(host, question, locked, result) {
  const list = document.createElement("ul");
  list.className = "choices";
  const selected = new Set(userAnswer(question) ?? []);

  question.displayChoices.forEach((label, displayIndex) => {
    const originalIndex = question.choiceOrder[displayIndex];
    list.append(choiceRow({
      name: `q-${question.id}`,
      type: "checkbox",
      label,
      checked: selected.has(originalIndex),
      disabled: questionInputsLocked(question, locked),
      className: choiceClass(question, originalIndex, locked, result),
      onChange: (event) => {
        const next = new Set(userAnswer(question) ?? []);
        if (event.target.checked) next.add(originalIndex);
        else next.delete(originalIndex);
        setUserAnswer(question, [...next]);
      },
    }));
  });

  host.append(list);
}

function choiceRow({ name, type, label, checked, disabled, className, onChange }) {
  const item = document.createElement("li");
  const row = document.createElement("label");
  row.className = className;
  const labelText = typeof label === "object" ? label.text ?? "" : label;
  if (hasArabic(labelText)) {
    row.dir = "rtl";
    row.classList.add("dir-rtl");
  }
  const input = document.createElement("input");
  input.type = type;
  input.name = name;
  input.checked = checked;
  input.disabled = disabled;
  input.addEventListener("change", onChange);
  const content = document.createElement("span");
  appendContent(content, label, "choice-images");
  row.append(input, content);
  item.append(row);
  return item;
}

function renderMatch(host, question, locked) {
  const wrap = document.createElement("div");
  const current = userAnswer(question) ?? question.pairs.map(() => "");

  question.pairs.forEach((pair, leftIndex) => {
    const row = document.createElement("div");
    row.className = "match-row";
    const left = document.createElement("div");
    left.className = "match-left";
    appendContent(left, pair.left, "choice-images");
    if (hasArabic(typeof pair.left === "object" ? pair.left.text : pair.left)) {
      left.dir = "rtl";
      left.classList.add("dir-rtl");
    }
    const select = document.createElement("select");
    select.disabled = questionInputsLocked(question, locked);
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "Select a match";
    select.append(blank);
    question.rightOptions.forEach((option) => {
      const opt = document.createElement("option");
      opt.value = String(option.originalIndex);
      opt.textContent = typeof option.text === "object" ? option.text.text ?? "" : option.text;
      select.append(opt);
    });
    select.value = current[leftIndex] === "" || current[leftIndex] === undefined ? "" : String(current[leftIndex]);
    const showFeedback = (locked || state.submitted) && state.retryingQuestionId !== question.id;
    let feedbackEl = null;
    if (showFeedback) {
      const hasAnswer = current[leftIndex] !== "" && current[leftIndex] !== undefined;
      const expectedText = matchValue(pair.right);
      let ok = false;
      if (hasAnswer) {
        const selectedIndex = Number(current[leftIndex]);
        const opt = question.rightOptions?.find((o) => o.originalIndex === selectedIndex);
        const selectedText = matchValue(opt ? opt.text : (question.pairs[selectedIndex] ? question.pairs[selectedIndex].right : undefined));
        ok = (selectedText !== undefined && selectedText === expectedText)
          || (Array.isArray(pair.acceptedMatches) && pair.acceptedMatches.includes(selectedText));
      }
      select.classList.add(ok ? "correct" : "incorrect");
      row.classList.add(ok ? "correct" : "incorrect");

      feedbackEl = document.createElement("div");
      feedbackEl.className = `match-feedback ${ok ? "correct" : "incorrect"}`;
      const expectedLabel = typeof pair.right === "object" ? pair.right.text ?? "" : String(pair.right ?? "");
      feedbackEl.textContent = ok
        ? `✓ Correct: ${expectedLabel}`
        : `${hasAnswer ? "✗ Incorrect" : "✗ Not answered"} — Correct match: ${expectedLabel}`;
    }
    select.addEventListener("change", () => {
      const next = [...(userAnswer(question) ?? question.pairs.map(() => ""))];
      next[leftIndex] = select.value === "" ? "" : Number(select.value);
      setUserAnswer(question, next);
    });
    row.append(left, select);
    if (feedbackEl) row.append(feedbackEl);
    wrap.append(row);
  });

  host.append(wrap);
}

function renderWriting(host, question, locked) {
  const hint = document.createElement("p");
  hint.className = "writing-hint";
  hint.textContent = "Writing is not auto-scored. Compare your text with the model answer after Check or Submit.";
  const area = document.createElement("textarea");
  area.value = userAnswer(question) ?? "";
  area.disabled = questionInputsLocked(question, locked);
  area.addEventListener("input", () => setUserAnswer(question, area.value));
  host.append(hint, area);

  if (locked || state.submitted) {
    const model = document.createElement("p");
    model.className = "model-answer";
    const heading = document.createElement("strong");
    heading.textContent = "Model answer";
    model.append(heading);
    appendContent(model, question.modelAnswer);
    appendImages(model, question.modelAnswerImages ?? question.answerImages, "answer-images");
    if (hasArabic(question.modelAnswer)) {
      model.dir = "rtl";
      model.classList.add("dir-rtl");
    }
    host.append(model);
  }
}

function renderNumeric(host, question, locked, result) {
  const hint = document.createElement("p");
  hint.className = "writing-hint";
  hint.textContent = question.hint || "Enter a numeric value.";
  const input = document.createElement("input");
  input.type = "text";
  input.className = "numeric-answer";
  input.value = userAnswer(question) ?? "";
  input.placeholder = "Enter your answer";
  input.disabled = questionInputsLocked(question, locked);
  input.addEventListener("input", () => setUserAnswer(question, input.value));
  host.append(hint, input);

  if (locked || state.submitted) {
    input.classList.add(result && result.correct ? "correct" : "incorrect");
    const model = document.createElement("p");
    model.className = "model-answer";
    const ansDisplay = question.answerText ?? (Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers[0] : question.answer);
    model.innerHTML = `<strong>Correct answer:</strong> ${escapeHtml(ansDisplay)}`;
    host.append(model);
  }
}

function renderCode(host, question, locked, result) {
  const hint = document.createElement("p");
  hint.className = "writing-hint";
  hint.textContent = "Enter the correct code. Spaces and line breaks are ignored when checking your answer.";
  const area = document.createElement("textarea");
  area.className = "code-answer";
  area.value = userAnswer(question) ?? "";
  area.placeholder = "Write your code here...";
  area.setAttribute("autocapitalize", "off");
  area.setAttribute("autocorrect", "off");
  area.spellcheck = false;
  area.disabled = questionInputsLocked(question, locked);
  area.addEventListener("input", () => setUserAnswer(question, area.value));
  host.append(hint, area);

  if (locked || state.submitted) {
    const model = document.createElement("p");
    model.className = "model-answer";
    model.innerHTML = `<strong>Correct code</strong>${escapeHtml(expectedCode(question))}`;
    host.append(model);
  }
}

function toggleBookmark(id) {
  const marked = !state.bookmarks.has(id);
  if (marked) state.bookmarks.add(id);
  else state.bookmarks.delete(id);
  saveBookmarks();
  const article = document.getElementById(`question-${id}`);
  const bookmarkBtn = article?.querySelector(".bookmark-btn");
  if (bookmarkBtn) {
    bookmarkBtn.setAttribute("aria-pressed", marked ? "true" : "false");
    bookmarkBtn.textContent = marked ? "★ Bookmarked" : "☆ Bookmark";
  }
  const question = state.questions.find((item) => item.id === id);
  const jumpBtn = jumpButtons.get(id);
  if (jumpBtn && question) {
    jumpBtn.className = jumpClass(question);
    const index = state.questions.indexOf(question);
    jumpBtn.title = marked ? `Question ${index + 1} (bookmarked)` : `Question ${index + 1}`;
  }
  if (state.bookmarksOnly) applyVisibility();
  updateProgress();
}

function checkQuestion(question, index) {
  const article = document.getElementById(`question-${question.id}`);
  if (!article) return;
  if (question.type !== "writing") {
    const result = gradeQuestion(question);
    if (!result.answered) {
      const feedback = article.querySelector(".feedback");
      feedback.hidden = false;
      feedback.className = "feedback warn";
      feedback.textContent = "Choose an answer first.";
      return;
    }
  }
  const isRetry = state.retryingQuestionId === question.id;
  state.questionAttempts[question.id] = (state.questionAttempts[question.id] || 0) + 1;
  state.revealed[question.id] = true;
  if (isRetry) {
    state.retryingQuestionId = null;
    state.score = computeScore();
    updateCurrentAttemptProgress();
    renderQuiz();
  } else {
    renderQuestionCard(article, question, index);
    refreshJumpNav();
  }
}

function retryQuestion(question) {
  state.answers[question.id] = undefined;
  delete state.revealed[question.id];
  if (question.type === "match" && state.shuffleChoices && Array.isArray(question.pairs) && Array.isArray(question.rightOptions)) {
    const shuffled = shuffleMatchColumns(question.pairs, question.rightOptions);
    question.pairs = shuffled.pairs;
    question.rightOptions = shuffled.rightOptions;
  }
  state.retryingQuestionId = question.id;
  renderQuiz();
  requestAnimationFrame(() => document.getElementById(`question-${question.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

function finishPractice() {
  if (state.mode !== "practice" || state.submitted) return;
  state.questions.forEach((question) => {
    if (isScoredType(question.type) && gradeQuestion(question).answered && !state.questionAttempts[question.id]) {
      state.questionAttempts[question.id] = 1;
    }
  });
  state.submitted = true;
  state.score = computeScore();
  saveProgress();
  renderQuiz();
}

function submitTest() {
  if (state.submitted) return;
  stopTimedTimer();
  state.submitted = true;
  state.score = computeScore();
  state.questions.forEach((question) => {
    if (isScoredType(question.type) && gradeQuestion(question).answered) {
      state.questionAttempts[question.id] = (state.questionAttempts[question.id] || 0) + 1;
    }
  });
  saveProgress();
  renderQuiz();
}

function startTimedTimer() {
  stopTimedTimer();
  state.timedSeconds = 20;
  updateTimer();
  state.timerId = window.setInterval(() => {
    state.timedSeconds -= 1;
    updateTimer();
    if (state.timedSeconds <= 0) nextTimedQuestion();
  }, 1000);
}

function stopTimedTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateTimer() {
  els.timer.textContent = `Time left: ${state.timedSeconds}s`;
  els.timer.classList.toggle("timer-warning", state.timedSeconds <= 5);
}

function nextTimedQuestion() {
  if (state.mode !== "timed" || state.submitted) return;
  const visible = visibleQuestions();
  const maxIndex = (visible.length ? visible.length : state.questions.length) - 1;
  if (state.timedIndex >= maxIndex) {
    submitTest();
    return;
  }
  state.timedIndex += 1;
  const target = visible.length ? visible[state.timedIndex]?.question : state.questions[state.timedIndex];
  state.activeId = target?.id ?? null;
  renderQuiz();
}

function observeQuestions() {
  if (observer) observer.disconnect();
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.dataset.id;
      if (id && id !== state.activeId) {
        state.activeId = id;
        refreshActiveJumpNav();
      }
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
  );
  els.list.querySelectorAll(".question-card").forEach((card) => observer.observe(card));
}

function bindThemeToggle() {
  const updateThemeToggle = () => {
    const isLight = document.documentElement.dataset.theme === "light";
    els.themeToggleIcon.textContent = isLight ? "☾" : "☀";
    els.themeToggleLabel.textContent = isLight ? "Dark mode" : "Light mode";
    els.themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
  };
  updateThemeToggle();
  els.themeToggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    persist(STORAGE_KEYS.theme, theme);
    updateThemeToggle();
  });
}

function bindControls() {
  els.shuffleQuestions.checked = state.shuffleQuestions;
  els.shuffleChoices.checked = state.shuffleChoices;
  if (els.shuffleTopics) els.shuffleTopics.checked = state.shuffleTopics;
  els.bookmarksOnly.checked = state.bookmarksOnly;
  els.flashcardLimit.value = String(state.flashcardLimit);
  document.querySelectorAll('input[name="mode"]').forEach((input) => {
    input.checked = input.value === state.mode;
    input.addEventListener("change", () => {
      state.mode = input.value;
      persist(STORAGE_KEYS.mode, state.mode);
    });
  });
  document.querySelectorAll('input[name="topic-grouping"]').forEach((input) => {
    input.checked = input.value === state.topicGrouping;
    input.addEventListener("change", () => {
      state.topicGrouping = input.value === "mixed" ? "mixed" : "grouped";
      persist(STORAGE_KEYS.topicGrouping, state.topicGrouping);
      if (state.bankMeta) {
        syncShuffleControls(state.bankMeta);
        updateSetupSummary();
      }
    });
  });
  els.shuffleQuestions.addEventListener("change", () => {
    state.shuffleQuestions = els.shuffleQuestions.checked;
    persist(STORAGE_KEYS.shuffleQuestions, state.shuffleQuestions ? "1" : "0");
    updateSetupSummary();
  });
  els.shuffleChoices.addEventListener("change", () => {
    state.shuffleChoices = els.shuffleChoices.checked;
    persist(STORAGE_KEYS.shuffleChoices, state.shuffleChoices ? "1" : "0");
    updateSetupSummary();
  });
  if (els.shuffleTopics) {
    els.shuffleTopics.addEventListener("change", () => {
      state.shuffleTopics = els.shuffleTopics.checked;
      persist(STORAGE_KEYS.shuffleTopics, state.shuffleTopics ? "1" : "0");
      updateSetupSummary();
    });
  }
  if (els.btnTypesAll) els.btnTypesAll.addEventListener("click", selectAllTypes);
  if (els.btnTypesClear) els.btnTypesClear.addEventListener("click", clearAllTypes);
  if (els.btnTopicsAll) els.btnTopicsAll.addEventListener("click", selectAllTopics);
  if (els.btnTopicsClear) els.btnTopicsClear.addEventListener("click", clearAllTopics);
  if (els.btnStartQuiz) {
    els.btnStartQuiz.addEventListener("click", () => {
      if (state.bank) startAttempt(state.bank);
    });
  }
  if (els.btnStartFlashcards) els.btnStartFlashcards.addEventListener("click", startFlashcards);
  if (els.btnOpenFlashcards) els.btnOpenFlashcards.addEventListener("click", startFlashcards);
  if (els.btnBackToQuiz) els.btnBackToQuiz.addEventListener("click", returnToQuiz);
  if (els.btnFlashcardShowAnswer) {
    els.btnFlashcardShowAnswer.addEventListener("click", () => {
      state.flashcardRevealed = true;
      stopFlashcardTimer();
      renderFlashcard();
    });
  }
  if (els.btnFlashcardPrevious) {
    els.btnFlashcardPrevious.addEventListener("click", () => {
      if (state.flashcardIndex <= 0) return;
      state.flashcardIndex -= 1;
      state.flashcardRevealed = false;
      renderFlashcard();
    });
  }
  if (els.btnFlashcardNext) {
    els.btnFlashcardNext.addEventListener("click", () => {
      if (state.flashcardIndex >= state.flashcards.length - 1) return;
      state.flashcardIndex += 1;
      state.flashcardRevealed = false;
      renderFlashcard();
    });
  }
  if (els.btnFlashcardShuffle) {
    els.btnFlashcardShuffle.addEventListener("click", () => {
      state.flashcards = shuffle(state.flashcards);
      state.flashcardIndex = 0;
      state.flashcardRevealed = false;
      renderFlashcard();
    });
  }
  if (els.btnFlashcardRestart) {
    els.btnFlashcardRestart.addEventListener("click", () => {
      state.flashcardIndex = 0;
      state.flashcardRevealed = false;
      renderFlashcard();
    });
  }
  if (els.flashcardLimit) {
    els.flashcardLimit.addEventListener("change", () => {
      const requested = Number(els.flashcardLimit.value);
      state.flashcardLimit = Number.isFinite(requested) ? Math.min(300, Math.max(5, Math.floor(requested))) : 15;
      els.flashcardLimit.value = String(state.flashcardLimit);
      persist(STORAGE_KEYS.flashcardLimit, String(state.flashcardLimit));
      if (state.flashcardActive && state.flashcardMode === "timed" && !state.flashcardRevealed) renderFlashcard();
    });
  }
  document.querySelectorAll('input[name="flashcard-mode"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      state.flashcardMode = input.value === "timed" ? "timed" : "untimed";
      state.flashcardRevealed = false;
      if (state.flashcardActive) renderFlashcard();
    });
  });
  if (els.btnConfigureQuiz) els.btnConfigureQuiz.addEventListener("click", reopenSetup);
  if (els.btnResumeQuiz) els.btnResumeQuiz.addEventListener("click", resumeQuiz);
  if (els.btnRestartQuiz) {
    els.btnRestartQuiz.addEventListener("click", () => {
      if (state.bank) startAttempt(state.bank);
    });
  }
  els.bookmarksOnly.addEventListener("change", () => {
    state.bookmarksOnly = els.bookmarksOnly.checked;
    persist(STORAGE_KEYS.bookmarksOnly, state.bookmarksOnly ? "1" : "0");
    if (state.bank && state.quizStarted) applyVisibility();
  });
  if (els.jumpPrev) {
    els.jumpPrev.addEventListener("click", () => moveActiveQuestion(-1));
  }
  if (els.jumpNext) {
    els.jumpNext.addEventListener("click", () => moveActiveQuestion(1));
  }
  els.btnBack.addEventListener("click", () => {
    stopTimedTimer();
    stopFlashcardTimer();
    state.flashcardActive = false;
    state.bank = null;
    state.bankMeta = null;
    state.quizStarted = false;
    state.hasActiveAttempt = false;
    state.selectedTypes.clear();
    state.selectedTopics.clear();
    renderHome();
  });
  els.btnSubmit.addEventListener("click", submitTest);
  if (els.btnFinishPractice) els.btnFinishPractice.addEventListener("click", finishPractice);
  els.btnNextTimed.addEventListener("click", nextTimedQuestion);
  els.manageFolders.addEventListener("click", () => {
    els.folderManager.hidden = false;
    renderFolderManager();
  });
  els.closeFolderManager.addEventListener("click", () => {
    els.folderManager.hidden = true;
  });
  els.addFolder.addEventListener("click", addFolder);
  els.feedbackButton.addEventListener("click", () => {
    els.feedback.hidden = false;
    renderFeedbackReview();
    els.feedbackMessage.focus();
  });
  els.closeFeedback.addEventListener("click", () => {
    els.feedback.hidden = true;
  });
  els.feedbackForm.addEventListener("submit", submitFeedback);
  els.feedbackFilter.addEventListener("change", renderFeedbackReview);
  els.exportFeedback.addEventListener("click", exportFeedback);
  if (els.btnExport) {
    els.btnExport.addEventListener("click", exportCurrentBank);
  }
  els.search.addEventListener("input", () => {
    state.searchTerm = els.search.value;
    renderHome();
  });
  if (els.questionSearch) {
    els.questionSearch.addEventListener("input", () => {
      state.searchTargetId = null;
      renderQuestionSearchResults();
    });
  }
  els.createQuiz.addEventListener("click", () => {
    if (!state.user) {
      openAuth("login");
      return;
    }
    els.creator.hidden = false;
    els.admin.hidden = true;
    els.quizFormTitle.focus();
  });
  els.closeCreator.addEventListener("click", () => {
    els.creator.hidden = true;
  });
  els.quizForm.addEventListener("submit", submitQuiz);
  els.adminButton.addEventListener("click", () => {
    els.admin.hidden = false;
    els.creator.hidden = true;
    renderAdminDashboard();
  });
  els.closeAdmin.addEventListener("click", () => {
    els.admin.hidden = true;
  });
  els.authClose.addEventListener("click", () => els.authDialog.close());
  els.authSwitch.addEventListener("click", () => openAuth(state.authMode === "login" ? "register" : "login"));
  els.authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitAuth();
  });
  renderAccountBar();
}

async function init() {
  bindThemeToggle();
  state.folders = loadFolderConfig();
  try {
    await loadAccountState();
  } catch (error) {
    console.error("Could not load account state:", error);
  }
  bindControls();
  try {
    await loadBanks();
    renderHome();
  } catch (error) {
    showHomeError(error.message || "Could not load banks.");
  }
}

init();
