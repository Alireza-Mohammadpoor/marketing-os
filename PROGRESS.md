# Progress

## Checks
Passed: 3 unit tests (active business choice only); a syntax-only pass with global tsc found no TS1xxx errors.
Not passed or not run: npm install (timed out), typecheck, lint, build, routes, auth, SQL migration and RLS test.

## Written
Phase 2A core: businesses migration with RLS, rollback-only security test, list/create/edit, archive/restore, set-active, nav link, sidebar selector, active business on dashboard.

## Setup (Windows PowerShell)
1. Back up your project. Copy the changed files over it (keep .env.local).
2. Supabase SQL Editor: run `supabase/migrations/20261127010000_businesses.sql` once. Do not rerun Phase 1.
3. In a new query, run `supabase/tests/businesses_rls.sql` (expect PASS; use a development project if possible).
4. `npm install; npm test (Node 22.6+); npm run typecheck; npm run lint; npm run build; npm run dev`

## Check by hand
Create, edit, invalid budget, set active, archive, restore; member cannot archive; viewer is read-only.

## File changes
Modified in this round: app-shell.tsx, (app)/layout.tsx, dashboard/page.tsx, package.json. Added: src/lib/business/active.ts and context.ts, tests/active.test.mjs.
Added: the migration, the test, src/lib/business/, src/app/(app)/businesses/, PROGRESS.md. Modified: src/lib/nav.ts.

## Added in v3 (untested)
Campaigns, tasks, leads: migration 20261127020000 (run after 20261127010000), test records_rls.sql (cross-business link and cross-workspace read only), routes under src/app/(app)/[kind], src/lib/records. Assignee can only be set to yourself.
Still not built: calendar, analytics, AI strategist, Decision Center. Older lines below about 2B and 2C are replaced by this section.

## Remaining
- 2A: products, competitors and channels are plain text (no separate records); later modules still need to use the active business; workspace switching is unchanged.
- Wider unit tests, full README, Vercel and GapGPT guides, full verification checklist.
- External: Supabase project; GapGPT key, base URL and model (Phase 3).

## Continuation prompt
"Continue Marketing OS from the v3 ZIP. Read PROGRESS.md, do not modify executed migrations, fix reported check failures, then build calendar, analytics with exports, GapGPT strategist and Decision Center."

## Calendar and Analytics round (latest; supersedes older status above)
- User reports auth, workspaces, businesses, campaigns, tasks and leads working, with migrations applied.
- Added /calendar and /analytics, migration 20261128000000 (NOT executed), two SQL checks, 4 unit tests.
- Passed: 7 unit tests; syntax-only check. npm install did not finish: typecheck, lint, build, routes, UI, SQL and RLS unverified.
- Not built: GapGPT strategist, Decision Center, report exports. No campaign-specific analytics filter. No lead conversion trend (no status history).
- Temporary Businesses page diagnostic is not in this copy.

## AI Strategist round (latest)
Written: GapGPT adapter, four report types, saved reports, accept/reject/edit, confirmed conversion to task or campaign.
Not built: chat and follow-ups, Decision Center page, report exports, AI SQL security test, authorization tests, usage rate limit. AI context omits Analytics trends. Users with edit rights can alter report/recommendation status through the API.
Not run: migration, live GapGPT call, typecheck, lint, build.

## Decision Center round (latest)
Added /decisions (supersedes the earlier "not built" note). Limits: no decision-change timeline or decided-by; conversion type is fixed by the recommendation; editing stays in AI Strategist; no completed status; archived businesses hidden. Database behavior untested.
