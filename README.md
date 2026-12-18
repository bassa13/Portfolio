# JUBY CLUB – Website + Admin Dashboard

Vite + React + Tailwind + lucide-react · Supabase (Postgres, Auth, Storage, Realtime) · Node/Express (`/api`) · Vercel

## Local mode (bla Supabase)
Double-click `start.command` (wla `npm install && npm run local`).
- Site: http://localhost:5173 — Admin: http://localhost:5173/admin (login ila kayn `LOCAL_ADMIN_PASSWORD` f `.env`; ila khawi, "Enter admin")
- Data f `local-data/db.json`, tsawer f `local-data/uploads`.
- Hadchi ghir l-tajriba: ma kaytnqelch automatiquement l Supabase mn be3d.

## 1. Supabase
1. Sawb project jdid f https://supabase.com
2. **SQL Editor**: run `supabase/01_schema.sql`, mn be3d `supabase/02_seed.sql`.
3. **Authentication > Users > Add user**: email + password dyalek (khtar "Auto confirm").
4. Bdel l-email f `supabase/03_make_admin.sql` w run-ih.
5. **Authentication > Sign In / Providers**: tfi "Allow new users to sign up".
6. **Project Settings > API**: copier Project URL, anon key w service_role key.

## 2. F l-PC (Node 20.12 wla akthar)
```sh
cp .env.example .env    # 3emmer les clés
npm install
npm run dev             # site: http://localhost:5173  admin: http://localhost:5173/admin
```

## 3. GitHub + Vercel
1. Push l-project l GitHub (`.env` ma kaytla3ch, rah f `.gitignore`).
2. Vercel > Add New > Project > import repo (framework: Vite).
3. Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SITE_URL` (l-domaine dyalek).
4. Deploy.

`SUPABASE_SERVICE_ROLE_KEY` sirri: ma t7ettoch f code w ma tzidch lih `VITE_`.

**Mola7ada:** Vercel Hobby (gratuit) mkhsses ghir l-isti3mal non commercial. L site dyal société (SARL) khass Vercel Pro, wla hébergeur akhor.

## Kifach katkhdem l-Admin
- **Homepage / About / Hero / Contact / SEO / Settings**: Save draft → Preview → Publish.
- **Listes** (branches, team, tournois...): status `Draft` = mkhbi, `Published` = kayban direct. Flèches = tartib.
- **Programs / Events**: `Announcement` = mazal ma mt2kked; `Confirmed` = rasmi.
- **Media**: upload, crop, replace (kaytbeddel f ga3 l-blayes), delete (ghir ila ma kanch mkhdem).

## Checklist qbel l-lancement
- [ ] Logo, tsawer dyal hero w branches, founders, facilities
- [ ] Téléphone, WhatsApp, email, réseaux sociaux
- [ ] Adresse exacte dyal kol branche f "Google Maps search" (daba ghir smiyat l-mdina)
- [ ] 3 tournois f Draft: vérifi (mn CueScore), zid branche/vainqueurs, Publish
- [ ] Vérifi l-biographies w l-kitaba b l-3arbiya w français (smiyat b7al "اسويح" / "النيار")
- [ ] Team w partners (khawyin 3emdan)

## Limites
- React SPA: Google kay-exécuter JavaScript, walakin aperçu f WhatsApp/Facebook kayakhod ghir li f `index.html`.
- Supabase Free: project li ma fih ta activité modda twila yqder yt-pausa.
- L-Admin Dashboard b l-English.

## Tests
`tests/run_rls.sh` (PostgreSQL local): kayt2akked belli visiteur ma kaychoufch drafts w ma kaybeddel walo.

## Login dyal l-Admin (local)
- Link: http://localhost:5173/admin
- Username: `admin` (optionnel)
- Password: `tarfaYA2012`
