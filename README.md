# Peer Review Desk

**[Try the live demo](https://peer-review-desk.vercel.app/)**

Peer Review Desk follows a manuscript from reviewer assignment to editorial decision at Fieldwork Review, a fictional research journal. Each new demo workspace has its own six sample manuscripts, so visitors can try the workflow independently.

## Try the workflow

1. Click **Start the demo**. Open **How street trees shape summer walking routes** (`FW-028`) and click **Assign reviewer**.
2. Copy the reviewer invitation into a private browser window and click **Open review**. The reviewer sees the manuscript title, abstract and blinded excerpt.
3. Choose **Request revisions** and submit a short report. For example, ask how the authors measured shade and accounted for weather during the observations.
4. Refresh the editor page. Read the report, record a decision and check the new entry under **Activity**.

## Stack and design

Next.js 16 App Router, React 19, TypeScript, PostgreSQL 17 and Drizzle ORM. Vitest covers workflow rules and session tickets. Playwright tests the editor-to-reviewer handoff in Chromium.

| Area | Implementation |
| --- | --- |
| Editorial queue | A Server Component loads the current workspace. Search and status filters live in the URL. |
| Data visibility | The editor session scopes access to one workspace. The reviewer session scopes access to one assignment. The reviewer query selects the blinded text and leaves author names out of the response. Demo tickets expire after 24 hours. |
| Workflow rules | PostgreSQL allows one assignment per manuscript and one report per assignment. A decision references a submitted report. The interface derives the status from those stored records. |
| Duplicate submissions | A unique constraint stores one report when two tabs submit at once. The report and its activity entry commit in the same transaction. |
| Forms | React `useId` connects the visible dropdown labels to their fields. Server Actions check permissions and validate submissions before writing to the database. |

## Run locally

Use Node.js 24 to match CI and Docker Compose to start the included PostgreSQL 17 service.

~~~sh
npm install
cp .env.example .env.local
docker compose up -d --wait
~~~

Generate a session secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and set `SESSION_SECRET` in `.env.local` to the output. The example `DATABASE_URL` connects to the Compose service. If you use a dedicated PostgreSQL 17 instance, set `DATABASE_URL` to its connection string.

~~~sh
npm run db:setup
npm run dev
~~~

Open [http://localhost:3000](http://localhost:3000). The setup command records the migration and can be run again safely.

## Run the checks

With PostgreSQL running and the schema in place, run the checks below. Playwright starts the production build on port 3100.

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

The browser tests cover the full handoff, competing report submissions, decision persistence after refresh, and access between separate workspaces. [GitHub Actions](.github/workflows/checks.yml) runs the checks with its own PostgreSQL service.

## Deploy

The live demo uses Vercel and Neon Postgres. Set `DATABASE_URL` to a dedicated PostgreSQL connection URL, generate a fresh `SESSION_SECRET`, and set `SECURE_COOKIES` to `1` for HTTPS.

Use this build command to apply the schema before building the app.

~~~sh
npm run db:setup && npm run build
~~~

## Explore the code

- [Editorial and reviewer queries, transactions and activity events](src/lib/desk.ts)
- [PostgreSQL schema and constraints](db/001_initial.sql)
- [Browser tests for the two-role handoff and workspace isolation](tests/review-flow.spec.ts)
