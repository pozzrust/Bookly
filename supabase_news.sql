-- ─── Phase 1 : table news + is_admin ────────────────────────────────────────

-- Ajoute is_admin aux profils
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- Enum catégorie
DO $$ BEGIN
  CREATE TYPE news_category AS ENUM ('sortie', 'auteur', 'coup_de_coeur', 'evenement');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Enum statut (Phase 2 ready)
DO $$ BEGIN
  CREATE TYPE news_status AS ENUM ('draft', 'published', 'pending_review');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Table news
CREATE TABLE IF NOT EXISTS news (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title        text        NOT NULL,
  content      text        NOT NULL,
  cover_url    text,
  author_name  text,
  category     news_category NOT NULL DEFAULT 'sortie',
  status       news_status   NOT NULL DEFAULT 'published',
  published_at timestamptz   NOT NULL DEFAULT now(),
  created_at   timestamptz   NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- Tout le monde lit les news publiées
CREATE POLICY "news_select_published" ON news
  FOR SELECT USING (status = 'published');

-- Insert / update / delete : admin only
CREATE POLICY "news_admin_insert" ON news
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "news_admin_update" ON news
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "news_admin_delete" ON news
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );
