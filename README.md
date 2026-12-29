# 12AI Question Bank

The frontend runs on Vercel with a server API in `api/`. Supabase provides Auth and PostgreSQL storage. The API owns all database access and checks the current profile on every protected request. Database tables have Row Level Security enabled and are unavailable directly to browser clients.

## Set up Supabase

1. Create a Supabase project. In the SQL editor, run `supabase/migrations/001_platform.sql` once on the new project.
2. In Authentication settings, enable email/password sign-in. Set the Site URL and allowed redirect URLs to the deployed site and, for development, `http://localhost:3000`. Configure email delivery and confirmation as appropriate.
3. Copy `.env.example` to `.env.local` and fill in the project URL, anon key and service-role key from the project settings. Keep the service-role key private. Never put it in frontend code or commit it.
4. Import the existing banks from the repository root with `node scripts/seed-supabase.cjs`. Use `node scripts/seed-supabase.cjs --dry-run` to inspect counts without connecting. The import preserves existing database records and places imported quizzes in Semester 1. Run it against the intended project only.
5. Register your account through the website, confirm your email if required, and promote it in the Supabase SQL editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR_EMAIL');
   ```

   Replace `YOUR_EMAIL` with the registered address. Confirm exactly one row was updated. Subsequent role changes can be made in the dashboard.

## Local development

Use Node.js 20.6 or newer. Run `node scripts/dev-server.cjs` and open `http://localhost:3000`. With npm installed, `npm run dev` does the same. The server loads `.env.local` automatically. Run `node --test tests/platform.test.cjs` for the automated checks.

The browser-only accounts from the old site are not valid Supabase accounts. Users must register again. Existing browser storage is left intact. Signed-in bookmarks and progress are stored under the account and synchronized; failed writes are retained locally for retry on reconnect or the next sign-in. Previous guest data remains in the browser.

## Vercel

1. Import this repository into a Vercel project. Use the repository root and the default framework preset. No build command is required.
2. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` in the project environment settings. Use a separate Supabase project for previews if you need isolated test data.
3. Run the migration and import against the target database as described above. The seed runs from a checkout containing `data/`; it is intentionally excluded from the public deployment.
4. Deploy a preview. Register two test accounts, promote one, and verify quiz submission, approval, folder moves, user suspension and semester persistence in separate browser sessions.
5. Deploy to production after the preview checks pass. Update Supabase Auth URLs for the production domain.

The former GitHub Pages deployment workflow has been replaced by checks. Disable any already-published GitHub Pages site in repository settings if it exposes the old static banks. Repository visibility also controls access to the source files.

## Hosted quizzes

Apply `supabase/migrations/003_hosted_quizzes.sql` after the platform migration before deploying the hosted quiz API. The tables and functions are server-only. The existing Supabase server credentials are used.

Signed-in users can host visible approved quizzes and their own drafts. Share the six-digit code, link or QR with players. Guests join with a nickname and preset avatar. Sessions support 20 players, live host controls and self-paced challenges with a deadline of up to seven days. Live sessions expire after 24 hours. Player credentials are retained in the current browser tab for reconnection.

Classic and Teams score objective answers, with an optional time bonus for timed live questions. Island Journey advances on correct answers. Writing, fill and code use self-assessment after reveal and are reported separately from objective scores. Submitted code is never executed. Hosts can download a CSV report. Public practice banks remain accessible during games, so these sessions are intended for classroom engagement.

BIO choice updates can be checked with `node scripts/update-bio-choices.cjs` and applied with `--apply`. The script checks the live question IDs, prompts and answer positions and updates only that bank's choices.

## Administration

Admins can manage quizzes, folders, users, site settings and activity from the dashboard. A folder move also moves its quizzes to the target semester. Move quizzes out before deleting a folder. The API prevents an admin from removing their own admin access. Public access controls whether visitors can browse without signing in. Hidden folders and unpublished quizzes are excluded from the public catalog.

Semester selection is saved in browser storage for guests and in the account for signed-in users. The account preference takes precedence when available. Existing grade and difficulty values remain in imported records for compatibility and are no longer collected or displayed.

## Study Hub

Study Hub provides searchable lessons, reading views, progress and offline HTML downloads. Apply `supabase/migrations/002_study_hub.sql` after the platform migration. It creates lesson and progress tables with server-only access and inserts a published neural-network example.

Admins can select **Study Hub → Manage lessons** to create drafts, publish or unpublish lessons. The Markdown editor supports headings, paragraphs, lists, bold, inline code, fenced code, links, images and inline or display LaTeX using dollar delimiters. The visual editor supports common text formatting and images. Import a Markdown file or a JSON object with `title`, `subject`, `summary` and `markdown` fields.

Students can mark lessons complete or incomplete. Automatic completion requires reaching the end and 60 seconds with the page visible. Guest progress is stored on the device and signed-in progress syncs to Supabase. Offline HTML includes embedded images when the image host permits browser access. Downloads report an error if an image cannot be embedded or exceeds 5 MB.

Offline readers can check completed lessons and export a progress JSON file. Import it in Study Hub to preview and merge completed lessons. Unknown lesson IDs are skipped. Offline progress does not automatically sync.

Run `npm test` for automated checks. For a local preview with an in-memory admin and sample lesson, run `node tests/study-preview.cjs` and open `http://localhost:3217`. The preview is for testing only and does not save to Supabase.
