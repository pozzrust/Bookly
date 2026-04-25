-- ============================================================
--  BOOKLY — Schéma Supabase
--  À coller dans : Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- Extension UUID (activée par défaut sur Supabase)
create extension if not exists "uuid-ossp";

-- ─── ENUM ────────────────────────────────────────────────────
create type book_status as enum ('read', 'reading', 'to-read');

-- ─── PROFILES ────────────────────────────────────────────────
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text not null unique,
  avatar_url    text,
  reading_goal  int  not null default 12,   -- objectif livres/an
  created_at    timestamptz not null default now()
);

-- ─── BOOKS ───────────────────────────────────────────────────
create table books (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references profiles(id) on delete cascade,
  title         text not null,
  author        text not null,
  genre         text not null default 'Autre',
  status        book_status not null default 'to-read',
  current_page  int  not null default 0,
  total_pages   int  not null default 0,
  rating        smallint not null default 0 check (rating between 0 and 5),
  cover_url     text,
  color         text not null default '#7c3aed',
  shelf         smallint not null default 1,
  is_wishlist   boolean not null default false,
  started_at    date,
  finished_at   date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index pour les requêtes fréquentes
create index books_user_id_idx    on books(user_id);
create index books_status_idx     on books(user_id, status);
create index books_finished_idx   on books(user_id, finished_at);

-- ─── QUOTES ──────────────────────────────────────────────────
create table quotes (
  id         uuid primary key default uuid_generate_v4(),
  book_id    uuid not null references books(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  content    text not null,
  page       int,
  created_at timestamptz not null default now()
);

create index quotes_book_id_idx on quotes(book_id);

-- ─── REVIEWS ─────────────────────────────────────────────────
create table reviews (
  id         uuid primary key default uuid_generate_v4(),
  book_id    uuid not null references books(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── READING SESSIONS (pour stats détaillées) ────────────────
create table reading_sessions (
  id         uuid primary key default uuid_generate_v4(),
  book_id    uuid not null references books(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  pages_read int  not null default 0,
  date       date not null default current_date,
  created_at timestamptz not null default now()
);

-- ─── ROW LEVEL SECURITY (RLS) ────────────────────────────────
-- Chaque utilisateur voit et modifie UNIQUEMENT ses données

alter table profiles        enable row level security;
alter table books           enable row level security;
alter table quotes          enable row level security;
alter table reviews         enable row level security;
alter table reading_sessions enable row level security;

-- Profiles
create policy "profiles: lecture publique"   on profiles for select using (true);
create policy "profiles: modifier le sien"   on profiles for update using (auth.uid() = id);

-- Books
create policy "books: voir les siens"        on books for select  using (auth.uid() = user_id);
create policy "books: créer"                 on books for insert  with check (auth.uid() = user_id);
create policy "books: modifier les siens"    on books for update  using (auth.uid() = user_id);
create policy "books: supprimer les siens"   on books for delete  using (auth.uid() = user_id);

-- Quotes
create policy "quotes: voir les siennes"     on quotes for select  using (auth.uid() = user_id);
create policy "quotes: créer"                on quotes for insert  with check (auth.uid() = user_id);
create policy "quotes: supprimer les siennes" on quotes for delete using (auth.uid() = user_id);

-- Reviews
create policy "reviews: voir les siennes"    on reviews for select  using (auth.uid() = user_id);
create policy "reviews: créer"               on reviews for insert  with check (auth.uid() = user_id);
create policy "reviews: modifier les siennes" on reviews for update using (auth.uid() = user_id);
create policy "reviews: supprimer les siennes" on reviews for delete using (auth.uid() = user_id);

-- Reading sessions
create policy "sessions: voir les siennes"   on reading_sessions for select using (auth.uid() = user_id);
create policy "sessions: créer"              on reading_sessions for insert with check (auth.uid() = user_id);

-- ─── TRIGGER updated_at auto ─────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger books_updated_at   before update on books   for each row execute function update_updated_at();
create trigger reviews_updated_at before update on reviews for each row execute function update_updated_at();
