# AI agent reference — 12AI Question Bank

## Purpose
This repository hosts a study quiz website. The browser provides quiz discovery, setup, practice, timed attempts, flashcards, bookmarks, progress, offline export and quiz authoring. Vercel serves the frontend and API. Supabase Auth and PostgreSQL store accounts and the live catalog.

## Start here
- Read README.md for setup and deployment instructions.
- index.html contains the page structure and dialogs.
- js/app.js controls quiz navigation, filtering, rendering, grading, timers, bookmarks and progress.
- js/platform.js contains API requests, placement controls and the admin dashboard.
- js/offline-export.js generates standalone offline quizzes.
- js/quiz-authoring.mjs contains authoring formats, examples, compact JSON formatting and validation.
- js/quiz-editor.mjs builds the manual and JSON editors.
- css/style.css and css/workspace.css contain the responsive styles and themes.
- api/[...path].js and nested API routes connect Vercel requests to server/api.cjs.
- server/api.cjs handles authorization, validation, catalog queries and writes.
- supabase/migrations/001_platform.sql defines the database schema, triggers, functions and access restrictions.
- data/banks.json and data/ contain repository copies of imported quizzes.
- scripts/seed-supabase.cjs imports missing records without overwriting existing ones.
- scripts/dev-server.cjs serves the local site and API.
- tests/ contains Node tests and a mock Supabase implementation.

## Data flow
The frontend requests /api/catalog for approved quiz metadata. It requests /api/quizzes/:id when opening a quiz. The live content comes from Supabase quizzes.content, a JSONB object. Editing data/*.json or pushing Git alone does not update the live database. Use the authorized admin editor or a targeted server-side import for live content changes. Verify through the public API after updating. Preserve unrelated quizzes and user state.

The catalog is organized by semesters s1 and s2 and folders. A quiz has id, folder_id, semester_id, status, author_id, updated_at and content. Visible folders and approved quizzes are available to guests when public access is enabled. The default semester and public access setting live in site_settings. Admins can review and publish pending quizzes.

## Quiz content
A content object has title, subject, optional description, questions and optional pinnedReferences. Question IDs must be unique within a quiz. Use stable IDs when editing because bookmarks and progress reference them. Each question normally has id, type, prompt, topic and explanation.

Examples below use one JSON object per question. Choice indexes start at zero.

~~~json
{
  "title": "Example",
  "subject": "Deep Learning",
  "description": "Practice",
  "pinnedReferences": {"text":"Reference notes","images":["https://example.com/image.png"],"videos":["https://example.com/video.mp4"]},
  "questions": [
    {"id":"q1","type":"mcq","prompt":"Which is a GPU?","choices":["Graphics Processing Unit","Database"],"answer":0},
    {"id":"q2","type":"multi","prompt":"Select activations.","choices":["ReLU","SQL","Sigmoid"],"answer":[0,2]},
    {"id":"q3","type":"tf","prompt":"ReLU can output zero.","answer":true},
    {"id":"q4","type":"match","prompt":"Match terms.","pairs":[{"left":"ANN","right":"Artificial Neural Network"},{"left":"GPU","right":"Graphics Processing Unit"}]},
    {"id":"q5","type":"numeric","prompt":"What is sigmoid(0)?","answer":0.5,"acceptedAnswers":[0.5]},
    {"id":"q6","type":"writing","prompt":"Define bias.","modelAnswer":"A trainable offset."},
    {"id":"q7","type":"reading","text":"A neuron combines weighted inputs and bias."},
    {"id":"q8","type":"code","prompt":"Write a function.","modelAnswer":"def f(x):\n    return x"}
  ]
}
~~~

- mcq uses a single answer index. multi uses an array of indexes. tf uses a Boolean.
- match uses pairs with left and right values. numeric uses answer and optional acceptedAnswers.
- writing uses modelAnswer and is self-graded. code and code-writing use modelAnswer or acceptedAnswers for code comparison.
- reading displays text without a scored response.
- The authoring editor offers essay and fill as self-graded writing and converts them to writing on submission. Do not assume separate automatic grading for these types.
- topic controls the topic filter and grouped display. A question has one topic. To group past exams, assign the desired topic to their questions while keeping IDs stable.
- Optional image and explanationImages fields support question and explanation images. Refer to appendImages and appendContent in app.js for accepted content shapes.
- Pinned references appear beside the quiz and in offline exports. Use text, images and videos within pinnedReferences.

## Authoring and administration
Manual creation builds question fields by type. JSON mode accepts a complete quiz object or a questions array, with title and subject supplied in the quiz or manual editor. The template includes all offered types and pinned references. Formatting keeps each question on one line. Submissions require a signed-in user and enter pending status. Admins can approve, edit, move, unpublish or delete quizzes. Admin edits currently use a JSON editor.

## API and security
- GET /api/catalog returns the visible catalog and current user.
- GET /api/quizzes/:id returns an accessible quiz.
- POST /api/auth/register, /api/auth/login and /api/auth/logout manage authentication.
- GET /api/me returns account state. PUT /api/state saves home, bookmarks and progress.
- POST /api/quizzes/submit creates a pending quiz for a signed-in user.
- POST /api/feedback saves feedback.
- Admin routes include GET /api/admin/overview and POST /api/admin/quiz, folder, user and settings.
- Server-side authorization checks roles and suspended accounts. Cookies carry session tokens. Supabase tables use RLS and server-side service-role access.
- Never expose .env.local, service-role keys, passwords or tokens. Do not commit environment files or put privileged credentials in browser code.

## Development and verification
Use Node.js 20.6 or newer. Copy .env.example to .env.local and configure Supabase privately. Run npm run dev and open http://localhost:3000. Run npm test for automated tests. Run node scripts/seed-supabase.cjs --dry-run to validate local bank imports. The seed inserts missing quizzes into Semester 1 and preserves existing records. Confirm the target database before any live import.

For UI changes, check desktop and mobile layouts, keyboard access, light and dark themes, and form errors. For quiz changes, check counts, unique IDs, correct answer formats, topic filters and explanations. For live changes, inspect the actual API response as well as the repository file. Local tests alone do not verify production data.

## Deployment
Vercel deploys the Git repository. The production site is https://ai-questions-bank-website.vercel.app/. Configure SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY as server environment variables. Repository data/, scripts/, tests/ and supabase/ are excluded from Vercel deployment. Run database migrations and imports separately against the intended environment. A successful Git push does not publish changes to Supabase content. Check the production deployment and the live catalog separately.

## Working conventions
Inspect git status before editing. Preserve unrelated changes and existing quizzes. Keep production changes narrowly scoped and verify affected records. Never use a full reseed to overwrite existing live quizzes. Run tests after code changes. Report local, GitHub, Vercel and Supabase status separately.

## Study Hub
- js/study-hub.mjs manages library, reader, admin editing and progress.
- js/study-content.mjs renders lesson Markdown and generates offline HTML and progress files.
- server/study.cjs implements lesson and progress routes through server/api.cjs.
- supabase/migrations/002_study_hub.sql adds server-only lesson and progress storage and the sample lesson.
- Study Hub uses stable lesson IDs for progress. Verify live database migration and API behavior separately from Git deployment.
