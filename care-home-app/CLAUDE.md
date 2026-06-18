# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Care home management app — a Turborepo monorepo with two user-facing applications:

- **`apps/web`** — Next.js 14 App Router — caregiver dashboard (web)
- **`apps/mobile`** — Expo + React Native — family member app (mobile)
- **`packages/shared`** — shared TypeScript types and Supabase client (stub, currently unused — web app defines its own types in `apps/web/app/lib/types.ts`)
- **`supabase/`** — database migrations, seed data, RLS policies

## Status

Most config files (`turbo.json`, `package.json`, `next.config.ts`, `tsconfig.base.json`) and mobile app files are **empty stubs**. The implemented code lives entirely in `apps/web/app/`.

## Environment variables

Required in `.env.local` at the repo root:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_APP_URL=
```

## Architecture — web app (`apps/web/app/`)

The Next.js app root is `apps/web/app/`. The `@/` import alias resolves to this directory (so `@/lib/foo` → `apps/web/app/lib/foo`). `middleware.ts` sits one level up at `apps/web/middleware.ts`.

### Data fetching pattern

All data fetching is done in **Server Components** via functions in `lib/`:

- `lib/dashboard-data.ts` — `getResidentsDashboard()` parallel-fetches elderly + today's records + 7-day occurrences; `getDashboardStats()` computes summary stats from that result
- `lib/resident-data.ts` — `getResidentTimeline()` parallel-fetches one resident's profile + 30-day records + occurrences, merges them into a sorted `TimelineEntry[]`, and computes `ResidentStats`
- `lib/supabase-server.ts` — `createSupabaseServer()` factory; must be called fresh per request (reads `next/headers` cookies)

### Auth flow

1. `middleware.ts` — intercepts every request, refreshes the session, redirects unauthenticated users to `/login?redirectTo=<path>`. Public paths: `/login`, `/auth/callback`, `/auth/signout`.
2. `auth/login/` — `LoginForm.tsx` (client, password + magic-link tabs) calls server actions in `actions.ts`
3. `auth/callback/route.ts` — exchanges the OAuth/magic-link code for a session, then **verifies the user has a row in the `caregiver` table**; redirects to `/login?error=no_caregiver` if not
4. Sign-out: `SignOutButton.tsx` POSTs to `/auth/signout`, then redirects client-side

### Mutations

All mutations use **Next.js Server Actions** (`'use server'`). The only implemented ones are in `auth/login/actions.ts` (sign-in, sign-out). Form submissions use `useActionState` from React 19.

### Component conventions

- Server Components fetch their own data and pass it to client leaf components
- `UserMenu` is a Server Component that fetches the caregiver profile; `SignOutButton` is its client child
- Shared display helpers (mood emoji/colour maps, meal dot colours, occurrence severity styles) are defined as `const` maps at the top of their respective component files rather than in a central config

## Database schema

| Table | Key columns |
|-------|-------------|
| `elderly` | `id`, `first_name`, `last_name`, `date_of_birth`, `room_number`, `photo_url`, `allergies text[]`, `medication text[]` |
| `caregiver` | `id`, `user_id` (FK → auth.users), `first_name`, `last_name`, `role`, `shift` |
| `family_member` | `id`, `user_id` (FK → auth.users), `elderly_id` (FK), `full_name`, `relationship`, `phone` |
| `daily_record` | `id`, `elderly_id`, `caregiver_id`, `date`, `mood` (1–5), `breakfast/lunch/dinner` (MealStatus), `hydration_ml`, `hygiene_done`, `physical_activity`, `sleep_hours`, `weight_kg`, `notes` |
| `occurrence` | `id`, `elderly_id`, `caregiver_id`, `type`, `severity` (low/medium/high), `description`, `occurred_at` |

RLS policies per role are intended to live in `supabase/policies/` (currently empty). `supabase/seed.sql` provides demo data.

## Shared types (`apps/web/app/lib/types.ts`)

`MoodLevel`, `MealStatus`, `OccurrenceSeverity`, `OccurrenceType`, `DailyRecord`, `Occurrence` — import from here for all web app code.
