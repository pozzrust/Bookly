# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # dev server → http://localhost:5173
npm run build      # tsc + vite build
npm run preview    # preview prod build
npm run lint       # ESLint (0 warnings allowed)
```

No test suite. Type-check via `npm run build`.

## Environment

Copy `.env.example` → `.env`:
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_GOOGLE_BOOKS_API_KEY=   # optional — book search only
```

DB schema to apply: `supabase_schema.sql` → Supabase SQL Editor.

## Architecture

**Entry:** `main.tsx` → `App.tsx` wraps everything in `<BrowserRouter> > <AuthProvider> > <TimerProvider>`.

**Auth flow:** `useAuth` (context in `src/hooks/useAuth.tsx`) exposes `user`, `session`, `loading`. `ProtectedRoute` in `App.tsx` guards all routes. On signup, a row is also inserted into the `profiles` table.

**Data layer — all Supabase, no server:**
- `src/lib/supabase.ts` — typed client (`createClient<Database>`)
- `src/types/database.ts` — single source of truth: business types (`Book`, `Quote`, `Review`, `ReadingSession`, `Profile`) + Supabase `Database` generic + `BookStats`
- Each feature has its own hook (`useBooks`, `useQuotes`, `useReview`, `useReadingSessions`) that talks directly to Supabase and owns its local state. No global store.

**`useBooks`** is the core hook: CRUD + `updateProgress` (auto-transitions status `to-read → reading → read`, creates a `reading_sessions` row when pages advance) + `getStats` (computed client-side from the books array).

**Reading timer:** `TimerProvider` / `useReadingTimer` persist state in `localStorage` (`bookly_timer_v2`) to survive page reloads. `stop()` returns total elapsed seconds; the caller is responsible for saving it to `reading_sessions`.

**Book search:** `src/lib/googleBooks.ts` — wraps Google Books API, maps categories to the app's fixed genre list, upgrades cover URLs to zoom=2/https.

**Shell:** `AppShell.tsx` — bottom navigation tabs (/, /stats, /wishlist, /profile). `ReadingTimerWidget` floats inside the shell when a session is active.

**Routing:** `/` → LibraryPage, `/stats` → StatsPage, `/wishlist` → WishlistPage, `/profile` → ProfilePage, `/auth` → AuthPage. All protected except `/auth`.

**DB tables:** `books`, `quotes`, `reviews`, `reading_sessions`, `profiles`. All rows are user-scoped via `user_id` with RLS enforced at the DB level.

**Path alias:** `@/` → `src/` (configured in Vite + tsconfig).
