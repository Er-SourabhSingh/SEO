# RankBoost AI – YouTube & Instagram SEO Studio

**Create Better. Rank Smarter. Grow Faster.**

Generate titles, descriptions, tags, hashtags, captions, hooks, bios and content plans, and check your SEO before you publish.

**Cost to run: ₹0.** Every service below has a free tier.

**Guides (Hinglish):** [User Guide](docs/USER_GUIDE.md) for people using the app, [Admin Guide](docs/ADMIN_GUIDE.md) for setup, keys and managing users.

## Start in 3 steps

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev
```

1. Open http://localhost:3000/dashboard. The app starts in **demo mode**: no login, and your work is saved in this browser.
2. Create a free Gemini key at https://aistudio.google.com/apikey.
3. Open **API Configuration** in the sidebar, paste the key, press **Save**, then **Test connection**.

## What needs a key

| Feature | Needs |
|---|---|
| SEO Analyzer, Tag Analyzer, Calendar, Saved Projects, manual competitor analysis | Nothing |
| All AI generators, keyword research, assistant, content gaps | Gemini **or** OpenAI key |
| Accounts, login, data on every device | Supabase |
| YouTube channel lookup, hashtags from recent top videos | YouTube Data API key |
| Instagram profile lookup | Instagram Graph API credentials |

## AI setup

**Gemini (free).** With `GEMINI_MODEL` empty, the app uses `gemini-3.8-flash` and switches to `gemini-3.5-flash-lite` and then `gemini-3.1-flash-lite` when a model is busy or its free limit is reached. Your exact limits are shown in Google AI Studio. Each user can also add their own free key under **Settings > My Gemini key**; it stays in their browser. Google may use free-tier requests to improve its products, so do not enter confidential details.

**OpenAI (paid).** Set `OPENAI_API_KEY`. The default model is `gpt-6.1-terra`; change it with `OPENAI_MODEL`.

**Your own computer (free, private).** Install [Ollama](https://ollama.com), download a model, then set:

```
AI_PROVIDER=openai
OPENAI_BASE_URL=http://localhost:11434/v1
OPENAI_API_KEY=ollama
OPENAI_MODEL=<model name>
```

## Supabase setup (accounts and database)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste all of [the migration](supabase/migrations/20261230000000_init.sql) and press **Run**.
3. In **Project Settings > API**, copy the project URL, the anonymous (publishable) key and the service role (secret) key into API Configuration, or into `.env.local`.
   Once accounts are on, only addresses in `ADMIN_EMAILS` see API Configuration. Other users see **Settings > My Gemini key**.
4. In **Authentication > URL Configuration**, set the Site URL to your address and add `http://localhost:3000/**` and `https://your-domain/**` to the redirect URLs.
5. Keep **email confirmation on**. Admin access relies on verified addresses.

Supabase's built-in email sender allows only a few messages an hour. Connect your own SMTP service before inviting real users.

**Google login (optional).** Enable Google under **Authentication > Providers** in Supabase, then set `GOOGLE_AUTH_ENABLED=true`.

**Give a user a plan.** Change `plan` to `pro` or `business` in the `subscriptions` table.

## Optional platform APIs

- **YouTube:** in [Google Cloud Console](https://console.cloud.google.com), enable *YouTube Data API v3* and create an API key.
- **Instagram:** you need a professional Instagram account linked to a Facebook Page, and a Meta app with `instagram_basic`, `instagram_manage_insights` and `pages_read_engagement`. Set `INSTAGRAM_BUSINESS_ACCOUNT_ID` and `INSTAGRAM_ACCESS_TOKEN`. Only public Business and Creator accounts can be looked up.

All variables are described in [.env.example](.env.example).

## Deploy

**Vercel (free Hobby plan, for personal and non-commercial use)**

1. Push this folder to a GitHub repository. `.env.local` is already ignored.
2. Import the repository at https://vercel.com/new.
3. Add your variables from `.env.local`, plus `NEXT_PUBLIC_SITE_URL=https://your-domain` and `ADMIN_EMAILS=you@example.com`.
4. Deploy, then add the new address to Supabase's redirect URLs.

**Your own server (smallest size)**

```bash
npm run build:standalone
node .next/standalone/server.js
```

Set the variables in the server's environment. Copy only `.next/standalone`; `node_modules` is not needed. Put HTTPS in front of it.

A production build without Supabase stays closed. `ALLOW_DEMO_MODE=true` opens it without login, and anyone who can reach it can then use your AI key.

## Architecture

Built spec-first (see [specs/](specs/)), with MVVM in the browser and MVC on the server.

```
src/
  app/             pages, and API controllers in app/api
  components/      Views: no data access (enforced by ESLint)
  viewmodels/      ViewModels: state and actions for each screen
  lib/data, seo, tools   Models: storage, analysis, tool definitions
  lib/ai, server         Services: AI providers, auth, quotas, configuration
supabase/migrations/     database, security rules and limits
tests/                   unit, database and browser tests
```

To add a generator, describe its fields in `src/lib/tools/registry.ts` and its task in `src/lib/ai/prompts.ts`. The form, validation, results, copy and save come from the shared tool.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run build:standalone` | Small self-hosting build |
| `npm run typecheck`, `npm run lint`, `npm test` | Checks, unit and database tests |
| `npm run test:e2e` | Browser tests (needs a build and Microsoft Edge, or `E2E_BROWSER=chrome`) |
| `node tests/config.e2e.mjs` | Tests the API Configuration page (needs no existing `.env.local`) |
| `npm run icons` | Rebuild icons from `public/icon.svg` |

## Limits to know about

- Online payments are not connected, so paid plans cannot be bought.
- Workspaces and team features are not built.
- Keyword difficulty and scores are estimates. No search volume or trend data is shown.
