# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Care home management app — a Turborepo monorepo with two user-facing applications:

- **`apps/web`** — Next.js App Router — caregiver dashboard (web)
- **`apps/mobile`** — Expo + React Native — family member app (mobile, still an empty stub)
- **`packages/shared`** — shared TypeScript types and Supabase client (stub, currently unused — web app defines its own types in `apps/web/app/lib/types.ts`)
- **`supabase/`** — database migrations, seed data, RLS policies

**Not an OutSystems project.** There was a design detour into building this as an OutSystems
low-code module (`CareApp_CoreModule_Schema.xlsx`, `CareApp_Bootstrap_Data.xlsx` at the repo
root, plus the two `.svg` diagrams) — that direction was dropped. The entity/relationship
thinking and demo dataset from that detour were carried over into the real schema below
instead of being thrown away; the xlsx/svg files themselves are now historical reference only.

## Status (as of this pass)

- `apps/web` is now a real, installable Next.js project: `package.json`, `next.config.ts`,
  `tsconfig.json`, Tailwind v4 config, root `layout.tsx`/`globals.css`, and the previously
  missing `/` redirect, `/login` page, and `/auth/signout` route have all been added.
- Root `package.json`/`turbo.json`/`tsconfig.base.json` are filled in (npm workspaces + Turborepo).
- `supabase/migrations/0001_init.sql` and `0002_rls.sql` define the full schema and RLS
  policies; both have been applied against a scratch Postgres instance and verified clean.
- `supabase/seed.sql` is generated from the old bootstrap dataset, mapped onto this schema;
  seeding it reproduces the exact row counts of the source spreadsheet.
- `apps/mobile` and `packages/shared` are still empty stubs — out of scope for this pass.
- **Dependencies are not installed in this folder yet.** Installing through the automation
  bridge into this OneDrive/Desktop-mounted folder hit consistent `ENOTEMPTY` errors and very
  slow per-file I/O (a bridge/mount limitation, not an npm or project problem). Run the install
  yourself in a normal local terminal (not through the bridge) — see below.

## Getting it running

```
cd care-home-app
npm install                      # run this in a normal terminal on your machine
cp apps/web/.env.local.example apps/web/.env.local   # then fill in your Supabase project values
npm run dev                      # starts apps/web via turbo
```

Apply the database schema in a Supabase project (SQL editor, or the Supabase CLI):

```
supabase/migrations/0001_init.sql   -- tables, enums, indexes
supabase/migrations/0002_rls.sql    -- RLS policies
supabase/seed.sql                   -- optional demo data
```

`supabase/policies/README.md` explains why policies live in `migrations/`, not in `policies/`.

## Environment variables

Required in `apps/web/.env.local` (see `apps/web/.env.local.example`):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_APP_URL=
```

Note: this lives in `apps/web/`, not at the repo root — Next.js only reads `.env.local` from
its own project root. There's a leftover empty `.env.local` at the repo root from an earlier
pass; it's unused and safe to ignore or delete.

## Architecture — web app (`apps/web/app/`)

The Next.js project root is `apps/web/`; the app-router directory is `apps/web/app/`. The `@/`
import alias resolves to `apps/web/app/` (so `@/lib/foo` → `apps/web/app/lib/foo`).
`middleware.ts` sits at the project root, `apps/web/middleware.ts`.

### Data fetching pattern

All data fetching is done in **Server Components** via functions in `lib/`:

- `lib/dashboard-data.ts` — `getResidentsDashboard()` parallel-fetches resident + today's records + 7-day occurrences; `getDashboardStats()` computes summary stats from that result
- `lib/resident-data.ts` — `getResidentTimeline()` parallel-fetches one resident's profile + 30-day records + occurrences, merges them into a sorted `TimelineEntry[]`, and computes `ResidentStats`
- `lib/supabase-server.ts` — `createSupabaseServer()` factory; must be called fresh per request (reads `next/headers` cookies)

### Auth flow

1. `middleware.ts` — intercepts every request, refreshes the session, redirects unauthenticated users to `/login?redirectTo=<path>`. Public paths: `/login`, `/auth/callback`, `/auth/signout`.
2. `auth/login/` — `page.tsx` renders `LoginForm.tsx` (client, password + magic-link tabs), which calls server actions in `actions.ts`
3. `auth/callback/route.ts` — exchanges the OAuth/magic-link code for a session, then **verifies the user has a row in the `caregiver` table**; redirects to `/login?error=no_caregiver` if not
4. Sign-out: `SignOutButton.tsx` POSTs to `/auth/signout` (route now implemented), then redirects client-side

### Mutations

All mutations use **Next.js Server Actions** (`'use server'`). The only implemented ones are in `auth/login/actions.ts` (sign-in, sign-out). Form submissions use `useActionState` from React 19.

### Component conventions

- Server Components fetch their own data and pass it to client leaf components
- `UserMenu` is a Server Component that fetches the caregiver profile; `SignOutButton` is its client child
- Shared display helpers (mood emoji/colour maps, meal dot colours, occurrence severity styles) are defined as `const` maps at the top of their respective component files rather than in a central config — these now all include a `critical` severity entry (see Database schema)

## Database schema

Defined in `supabase/migrations/0001_init.sql`. Renamed `elderly` → `resident` and added a few
tables during the schema pass (carried over from the OutSystems-era design work):

| Table | Key columns |
|-------|-------------|
| `resident` | `id`, `first_name`, `last_name`, `date_of_birth`, `room_number`, `photo_url`, `admission_date`, `status` (active/on_leave/discharged), `allergies text[]` |
| `caregiver` | `id`, `user_id` (external Supabase auth id, `text`), `first_name`, `last_name`, `role` (nurse/auxiliary/director), `shift` |
| `family_member` | `id`, `user_id`, `resident_id` (FK), `first_name`, `last_name`, `relationship`, `phone`, `email` |
| `care_assignment` | junction table: `resident_id` × `caregiver_id`, `assigned_at`, `notes` |
| `daily_record` | `id`, `resident_id`, `caregiver_id`, `date`, `mood` (1–5), `breakfast/lunch/dinner` (MealStatus), `hydration_ml`, `hygiene_done`, `physical_activity`, `medication_given`, `sleep_hours`, `weight_kg`, `notes` — unique on `(resident_id, date)` |
| `medication` | `id`, `resident_id`, `name`, `dosage`, `frequency`, `prescribed_by`, `is_active` — structured prescription list, separate from `daily_record.medication_given` |
| `occurrence` | `id`, `resident_id`, `caregiver_id`, `type`, `severity` (low/medium/**high/critical**), `description`, `occurred_at` |
| `message` | `id`, `resident_id`, `from_user_id`, `to_user_id`, `content`, `is_read`, `read_at` |
| `user_role` | `user_id` (PK), `role` (caregiver/director/family) — drives RLS |

RLS policies (`supabase/migrations/0002_rls.sql`): director has full access; a caregiver sees
all residents/records but can only write `daily_record`/`medication` for residents they're
assigned to via `care_assignment`; family members are read-only, scoped to their own resident;
`message` is visible only to sender/recipient/director.

## Shared types (`apps/web/app/lib/types.ts`)

`MoodLevel`, `MealStatus`, `ResidentStatus`, `CaregiverRole`, `Shift`, `OccurrenceSeverity`
(now includes `critical`), `OccurrenceType`, `AppRole`, `Resident`, `Caregiver`,
`FamilyMember`, `CareAssignment`, `DailyRecord`, `Medication`, `Occurrence`, `Message` —
import from here for all web app code.
