# 📚 Bookly — Starter

Application de bibliothèque personnelle multi-utilisateurs. PWA installable sur iOS/Android, déployable sur le web.


AX67VUI09?HSD

## Stack technique

| Couche | Techno | Pourquoi |
|--------|--------|----------|
| Frontend | React 18 + TypeScript | Typage fort, composants réutilisables |
| Build | Vite 5 | Dev server ultra-rapide, HMR |
| Routing | React Router v6 | Navigation SPA |
| PWA | vite-plugin-pwa | Installable iOS/Android, offline |
| Backend | Supabase | Auth + PostgreSQL + RLS gratuit |
| Charts | Recharts | Statistiques de lecture |

---

## 🚀 Mise en place en 15 minutes

### 1. Créer le projet Supabase

1. Va sur [supabase.com](https://supabase.com) → New project
2. Choisis un nom (ex: `bookly`), un mot de passe DB fort, région `West EU`
3. Attends ~2 min que le projet démarre
4. Va dans **SQL Editor** → **New query**
5. Colle le contenu de `supabase_schema.sql` et clique **Run**

### 2. Récupérer les clés API

Dashboard → **Settings** → **API** :
- `Project URL` → `VITE_SUPABASE_URL`
- `anon public` → `VITE_SUPABASE_ANON_KEY`

### 3. Configurer l'environnement

```bash
cp .env.example .env
# Édite .env avec tes clés Supabase
```

### 4. Installer et lancer

```bash
npm install
npm run dev
# → http://localhost:5173
```

### 5. Installer comme PWA sur iOS (test)

1. `npm run build && npm run preview`
2. Expose avec ngrok ou Tailscale pour accès depuis iPhone
3. Safari → icône Partager → **Sur l'écran d'accueil**

---

## 📁 Structure du projet

```
bookly/
├── src/
│   ├── components/
│   │   └── AppShell.tsx        # Shell avec bottom navigation
│   ├── hooks/
│   │   ├── useAuth.tsx          # Context auth + hook
│   │   └── useBooks.ts          # CRUD livres + stats
│   ├── lib/
│   │   ├── supabase.ts          # Client Supabase typé
│   │   └── covers.ts            # Fetcher couvertures Google Books
│   ├── pages/
│   │   ├── AuthPage.tsx         # Login / Register
│   │   ├── LibraryPage.tsx      # Bibliothèque principale
│   │   ├── StatsPage.tsx        # Statistiques
│   │   ├── WishlistPage.tsx     # Wishlist
│   │   └── ProfilePage.tsx      # Profil + déconnexion
│   ├── types/
│   │   └── database.ts          # Types TS + types Supabase
│   ├── App.tsx                  # Routes + AuthProvider
│   └── main.tsx                 # Entry point
├── supabase_schema.sql          # ← À coller dans Supabase SQL Editor
├── .env.example                 # ← Copier en .env
├── vite.config.ts               # Config Vite + PWA
└── package.json
```

---

## 🔧 Features à ajouter (roadmap suggérée)

### Court terme (avec Claude Code)
- [ ] Modal ajout/édition de livre
- [ ] Citations par livre (table `quotes`)
- [ ] Notes/avis détaillés (table `reviews`)
- [ ] Récupération couverture automatique à l'ajout
- [ ] Chronomètre de lecture

### Moyen terme
- [ ] Export PDF de la bibliothèque
- [ ] Partage de livre entre utilisateurs
- [ ] Recommandations basées sur les genres lus
- [ ] Notifications de lecture (objectif hebdo)

### Long terme (publication)
- [ ] Profil public (bibliothèque partageable)
- [ ] Challenges de lecture
- [ ] Import depuis Goodreads (CSV)
- [ ] App stores via Capacitor (iOS/Android natif)

---

## 🚢 Déploiement sur Vercel (gratuit)

```bash
npm run build
# Pousse sur GitHub, connecte Vercel au repo
# Ajoute les variables d'environnement dans Vercel Dashboard
```

Variables à configurer dans Vercel :
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

---

## 🛡️ Sécurité

Le schéma SQL intègre le **Row Level Security (RLS)** de Supabase : chaque utilisateur ne peut voir et modifier **que ses propres données**, même si quelqu'un connaît l'anon key. C'est géré au niveau de la base de données, pas seulement côté client.

---

## Claude Design vs Claude Code — quand utiliser quoi ?

| Situation | Outil |
|-----------|-------|
| Prototyper rapidement une idée UI | Claude Design |
| Tester un composant isolé | Claude Design |
| Générer un mockup pour valider avec ta compagne | Claude Design |
| Développer une feature complète dans le projet | **Claude Code** |
| Débugger / refactoriser du code existant | **Claude Code** |
| Tout ce qui touche à la DB, auth, logique métier | **Claude Code** |
| Migration / évolution de l'archi | **Claude Code** |
