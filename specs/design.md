# Design

## Stack
Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn-style components on Radix, Lucide, Framer Motion, Recharts, React Hook Form + Zod, Supabase (Auth + Postgres), Gemini or OpenAI over REST.

## Layout
```
src/
  app/            routes: (marketing) /, (auth) login…, (app) tools, api/*
  components/     ui/ brand/ layout/ tools/ feature folders
  lib/
    tools/        tool registry: fields + metadata (client safe)
    ai/           providers, prompts, output normalisation (server only)
    data/         DataStore interface: Supabase and browser implementations
    seo/          deterministic analyzers and scoring (pure, unit tested)
    server/       env, auth guard, quota, config writer
  viewmodels/     React hooks: state and actions for each screen
  proxy.ts        session refresh and route protection
supabase/migrations/
tests/            unit, database (RLS), end-to-end
```

## Architecture: MVVM + MVC
```
View (components, pages)  →  ViewModel (viewmodels/use-*.ts)  →  Model (lib/data, lib/seo, lib/tools)
                                        ↓ fetch
Controller (app/api/*/route.ts)  →  Service (lib/ai, lib/server)  →  Supabase / AI / platform APIs
```
A view renders state and calls ViewModel methods. A ViewModel holds state, validation, toasts and data access. An ESLint rule blocks views from importing the store or the API client.

## Key decisions
1. **Tool registry.** A tool is data: `{ id, platform, fields[], action }`. One `ToolRunner` builds the form and Zod schema from the fields, calls `POST /api/generate`, and renders the result. Studios are tabs over several tools sharing one set of values. (R-TOOL-0)
2. **One output shape.** `{ sections: [{ title, kind: "list"|"text"|"tags", items: [{ text, meta }], limit? }], notes[] }`. One renderer, one "copy all", one save format.
3. **Code computes facts.** Character counts, tag lengths, limits, scores and the Instagram 5-hashtag rule are applied by code after generation. The model is never trusted for numbers.
4. **DataStore.** `list/insert/update/remove` over named collections. Supabase implementation uses the browser client under RLS; browser implementation uses localStorage for demo mode.
5. **Runtime config.** The root layout passes `{ supabaseUrl, anonKey, googleEnabled }` to the client, so keys saved in settings work without a rebuild.
6. **Quota.** `consume_generation()` (security definer, advisory lock) reserves a unit before the AI call. Refund uses the service role key if present. Demo mode uses an in-memory counter.
8. **Theming.** Every colour is a CSS variable. A small script in `<head>` sets `data-theme` on `<html>` from the saved choice or the device setting. Views never use fixed colours, except white on brand gradients.
7. **Security.** Zod on every route; auth guard before any paid call; competitor lookups call only fixed official hosts with regex-validated handles; config writer whitelists variable names and rejects newlines.

## API
| Route | Purpose |
|---|---|
| `POST /api/generate` | run a tool |
| `POST /api/chat` | assistant |
| `POST /api/competitor` | official API lookup |
| `POST /api/youtube-hashtags` | hashtags from recent top videos |
| `GET/POST /api/config` | credential status / save (owner) |
| `POST /api/config/test` | test a connection (owner) |
| `GET /api/usage` | plan and usage |

## Database
`projects` holds saved results (user curated). `generated_content` is the generation history. `subscriptions` and `usage_history` are read-only for users. A trigger on `auth.users` creates profile, settings and a free subscription. A trigger on `projects` enforces the saved-project limit.
