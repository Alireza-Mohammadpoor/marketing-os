# Marketing OS

AI-assisted marketing management and strategy platform (multi-business, SaaS-ready).
**Current state: Phase 1 (foundation).** See "Status" for exactly what is implemented vs. verified.

## Status (Phase 1)

| Area | Implemented | Verified |
|---|---|---|
| Next.js 15 / TS / Tailwind 3 project, shadcn-style UI primitives | Yes | No (not installed or built yet) |
| Supabase email+password auth (login, signup, sign out, confirm-email callback) | Yes | No |
| Route protection via middleware (signed-out -> /login) | Yes | No |
| DB migration: profiles, workspaces, memberships, signup trigger, helper functions | Yes | No |
| RLS policies + least-privilege grants for those tables | Yes | No |
| App shell, sidebar, mobile drawer, dashboard, settings (read-only) | Yes | No |
| RLS test script (`supabase/tests/foundation_rls.sql`) | Written | Not run |
| Businesses, campaigns, tasks, calendar, leads | No (Phase 2) | - |
| AI layer (GapGPT provider abstraction, decisions) | No (Phase 3) | - |
| Analytics and reports | No (Phase 4) | - |

"Verified" means executed successfully. Nothing is verified yet: the code was written without the ability to install
or run it. Use the checklist at the bottom.

## Windows (PowerShell) setup

Requires Node.js 20+ (`node -v`).

```powershell
# 1. Extract the zip (adjust the paths)
Expand-Archive "$HOME\Downloads\marketing-os-phase1.zip" -DestinationPath "C:\Projects"
cd C:\Projects\marketing-os

# 2. Install dependencies
npm install

# 3. Create your local env file
Copy-Item .env.example .env.local
notepad .env.local
```

### >>> YOU MUST CONFIGURE SUPABASE HERE <<<

1. Create a project at https://supabase.com/dashboard.
2. **Project Settings > API**: copy the Project URL into `NEXT_PUBLIC_SUPABASE_URL` and the `anon` (legacy) or
   publishable key into `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. **SQL Editor**: open `supabase/migrations/20261127000000_foundation.sql`, paste it, and run it.
   (CLI alternative: `npx supabase login`, `npx supabase link --project-ref <ref>`, `npx supabase db push`.)
4. **Authentication > URL Configuration**: Site URL `http://localhost:3000`; add redirect URL
   `http://localhost:3000/auth/callback`.
5. For quick local testing you may turn off **Authentication > Providers > Email > Confirm email**.
   Leave it on if you want to test the confirmation flow.

`SUPABASE_SERVICE_ROLE_KEY` and all `GAPGPT_*` values are **not needed in Phase 1**. Leave them blank.

```powershell
# 4. Run
npm run typecheck
npm run build
npm run dev      # http://localhost:3000
```

## Verification checklist (please run and report results)

1. `npm install` completes; `npm run typecheck` and `npm run build` pass.
2. Visiting `/` while signed out lands on `/login`.
3. Sign up -> (confirm email if enabled) -> sign in -> lands on `/dashboard` showing "<Your name>'s Workspace", role owner.
4. Supabase **Table Editor**: one row each in `profiles`, `workspaces`, `workspace_members` for your user.
5. SQL Editor: run `supabase/tests/foundation_rls.sql`; expect the notice "All foundation RLS checks passed."
6. Sign out returns to `/login`; visiting `/dashboard` again redirects to `/login`.
7. Resize the browser below 1024px: the menu button opens the navigation drawer.

## Architecture notes

- **Tenancy**: every user gets a personal workspace on signup (DB trigger). Every future business-owned table carries
  `workspace_id` and uses `is_workspace_member()` / `has_workspace_role()` in its RLS policies.
- **Least privilege**: clients can only SELECT workspace data, and update `profiles.full_name` / `workspaces.name`
  (owner/admin only). Workspace creation and membership changes are not possible from the client.
- **Auth**: server code uses `supabase.auth.getUser()` (validated), never an unvalidated session.
- **Secrets**: only the URL and anon key are public. The service-role key is server-only and unused so far.
- **Phase 1 decisions**: email+password auth; the active workspace is the user's oldest membership (a switcher comes
  with invitations/multi-workspace); plan is a plain `text` column with no billing logic; dark mode follows the OS.

## Troubleshooting

- "Missing or invalid Supabase environment variables": fill `.env.local`, then restart `npm run dev`.
- "Your account has no workspace": you signed up before applying the migration. Apply it, then register a new user
  (or delete the old user in Authentication > Users and sign up again).

## Calendar and Analytics
These notes replace the Phase 1 status above for these modules.
- Apply migrations not yet applied, in filename order. New: `20261128000000_task_completed_at.sql` (Supabase SQL Editor, once). Never rerun applied ones.
- Tests: `supabase/tests/task_completed_at.sql` (use a development project); `analytics_check.sql` is read-only.
- No new environment variables. `npm test` needs Node 22.6+.
- Dates use UTC; weeks start Monday. Archived records and archived businesses are excluded.

## AI Strategist
1. In your GapGPT account, create an API key. Set `GAPGPT_API_KEY`, `GAPGPT_BASE_URL=https://api.gapgpt.app/v1` and `GAPGPT_MODEL` (a model ID available to your account) in `.env.local`, then restart.
2. Run migration `20261128010000_ai_strategist.sql` once, after the earlier ones.
Source: https://gapgpt.app/platform-v2/docs/quickstart. `max_tokens` support for your model is not verified.

## Decision Center
Route `/decisions`. No new migration or environment variables; needs `20261128010000_ai_strategist.sql` applied.
