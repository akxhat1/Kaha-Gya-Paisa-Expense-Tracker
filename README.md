# Kaha Gya Paisa??

**Tracks where all your money goes..**

A futuristic, responsive personal pocket money and expense tracker built with a single zero-build frontend ([`index.html`](./index.html)) and a **Supabase** cloud backend (Postgres + Row Level Security + Auth + Edge Functions).

---

## Features

- **Username-Only 3D Authentication**: Register and sign in using only a unique username (`3–24` characters: `a-z`, `0-9`, `_`) and password—no email address or phone number required.
- **6 Synced Themes (Dark & Light Modes)**: Live theme selector and preview gallery supporting **Obsidian Crimson**, **Midnight Blue**, **Emerald Luxe**, **Royal Purple**, **Black & Gold**, and **Cyber Neon**, synchronized across devices.
- **Cross-Device Cloud Persistence**: All budgets, expenses, custom categories, category spending limits, currency, and theme preferences sync across devices via Supabase Postgres.
- **Strict Per-User Privacy**: Row Level Security (RLS) isolates every row in `profiles`, `categories`, and `transactions` to the authenticated user (`auth.uid()`).
- **Obsidian, Chrome & Laser Crimson UI**: Animated 3D octahedral background canvas, glassmorphic cards, dark and light theme toggle, and a fixed floating 5-tab bottom navigation bar:
  - **Home**: Total budget, total expenditure, remaining balance, over-budget alerts, highest-spending categories, and recent activity.
  - **Categories**: Automatically sorted descending by expenditure; expandable tiles with individual expense breakdowns, optional budget limits, overspending progress bars, plus create/rename/safe-remove management (preserving historical transactions).
  - **Add Expense**: Log expenses or budget/money additions with quick-increment chips and locked read-only timestamps.
  - **History**: Search and filter by type, category, and date range; edit or delete entries while preserving original timestamps.
  - **Profile**: Theme toggle, multi-currency switcher (`₹ INR`, `$ USD`, `€ EUR`, `£ GBP`), password update, JSON/CSV export, JSON import, and logout.

---

## Repository Structure

```text
.
├── index.html                                                # Zero-build frontend web application
├── README.md                                                 # Project documentation & deployment guide
├── .gitignore                                                # Excludes secrets, local temp state, and OS files
└── supabase/
    ├── config.toml                                           # Supabase project ref & Edge Function config
    ├── functions/
    │   └── auth-username/
    │       └── index.ts                                      # Username-only signup Edge Function
    └── migrations/
        ├── 20261217171108_create_kaha_gya_paisa_schema.sql   # Tables, indexes, RLS policies, grants
        ├── 20261217171242_add_seed_categories_trigger.sql    # Default category seeding trigger
        └── 20261219171653_add_theme_palette_to_profiles.sql  # Synced 6-theme palette preference
```

---

## Security Notes

- [`index.html`](./index.html) contains **only** the public Supabase project URL (`https://cfdqhskqfslhtdcxconq.supabase.co`) and the public **publishable key** (`sb_publishable_...`), which is safe for browser clients.
- No `service_role` keys, `sb_secret_...` keys, database passwords, or personal access tokens are stored in this repository.
- The `auth-username` Edge Function reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` exclusively from Supabase's server-side environment variables at runtime.
- Anonymous (`anon`) database access is revoked on all tables; `authenticated` users can only read/write their own rows via Postgres RLS.

---

## Deploying to GitHub & Vercel

This project is a static single-page HTML application at the repository root—**no `package.json`, build step, or `vercel.json` is required.**

### 1. Upload to GitHub

1. Create a new repository on [GitHub](https://github.com/new) (for example, `kaha-gya-paisa`). Do **not** initialize it with a README if uploading existing files.
2. Upload all files from this folder (`index.html`, `README.md`, `.gitignore`, and the `supabase/` folder)—either via GitHub's **"Add file → Upload files"** UI (drag and drop everything except hidden `.git` if any) or using Git CLI:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Kaha Gya Paisa??"
   git branch -M main
   git remote add origin https://github.com/<your-username>/kaha-gya-paisa.git
   git push -u origin main
   ```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New… → Project** and import your `kaha-gya-paisa` GitHub repository.
3. Keep the default settings:
   - **Framework Preset**: `Other`
   - **Root Directory**: `./`
   - **Build Command**: *(leave empty / default)*
   - **Output Directory**: *(leave empty / default)*
4. Click **Deploy**. Your live HTTPS URL (e.g., `https://kaha-gya-paisa.vercel.app`) will be ready in seconds.

---

## Supabase Backend Maintenance

The live Supabase backend (`cfdqhskqfslhtdcxconq`) is already provisioned and active. If you ever modify the database schema or Edge Function in the future using the Supabase CLI:

```bash
supabase link --project-ref cfdqhskqfslhtdcxconq
supabase db push
supabase functions deploy auth-username --no-verify-jwt
```
