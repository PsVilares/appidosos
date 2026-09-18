RLS policies live in `../migrations/0002_rls.sql`, not here — that's what
`supabase db push` / `supabase migration up` actually applies. This folder
is kept as a pointer since the schema design docs referenced it, but the
Supabase CLI only reads `supabase/migrations/`.
