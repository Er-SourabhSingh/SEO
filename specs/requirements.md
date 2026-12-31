# Requirements

Format: ID, statement, acceptance criteria (AC). "Signed in" means a Supabase session, or demo mode (R-PLAT-3).

## Platform
- **R-PLAT-1 Branding.** Original logo (growth arrow + bar chart + sparkle) used in favicon, sidebar, auth pages, loading screen, OG image, PWA icons, 404. AC: all icon files exist and are referenced by metadata/manifest.
- **R-THEME-1 Themes.** Light, Dark and System, with System as the default. System follows the device or browser and changes live. The choice is kept per device and applied before the first paint. AC: text contrast is at least 4.5:1 in both themes; no flash of the wrong theme.
- **R-PLAT-2 Responsive colourful UI.** Lavender light theme and indigo dark theme, purple/blue/pink gradients, soft cards. AC: no horizontal scroll at 390px on any route.
- **R-PLAT-3 Demo mode.** With no Supabase credentials, the app runs with data stored in this browser and a visible banner. Demo mode is available in development, or in production only when `ALLOW_DEMO_MODE=true`.
- **R-PLAT-4 PWA.** Manifest, icons, service worker with offline page. AC: manifest valid; API responses are never cached.
- **R-PLAT-5 App SEO.** Titles, description, Open Graph, sitemap, robots, error boundaries.

## Authentication
- **R-AUTH-1** Register, login, logout with email/password.
- **R-AUTH-2** Forgot and reset password by email link.
- **R-AUTH-3** Google OAuth button shown only when `GOOGLE_AUTH_ENABLED=true`.
- **R-AUTH-4** App routes redirect unauthenticated users to `/login` when Supabase is configured.
- **R-AUTH-5** Profile and preferences (name, default language, default platform, niche) editable.

## Data
- **R-DATA-1** Tables: profiles, projects, generated_content, keyword_history, content_calendar, seo_reports, user_settings, subscriptions, usage_history.
- **R-DATA-2** RLS on every table. AC: user B cannot read, change or delete user A's rows.
- **R-DATA-3** Users cannot change their own plan or delete usage records.
- **R-DATA-4** Plan limits (monthly generations, saved projects) enforced in the database.

## AI
- **R-AI-1** Gemini and OpenAI providers, selectable; model names configurable.
- **R-AI-2** Keys used only server-side. No key: HTTP 503 with setup guidance.
- **R-AI-3** English, Hindi, Hinglish and custom languages.
- **R-AI-4** Reusable prompt templates with shared quality rules (no stuffing, no fake trends, no invented numbers).
- **R-AI-5** Validated input, validated output, timeouts, readable errors, retry.
- **R-AI-6** Usage limits per plan; failed generations are refunded when the service role key is set.

## Tools
Every generator (**R-TOOL-0**) has: validated fields, Generate, loading state, results, per-item Copy, Copy all, Regenerate, Save, Clear, error message with retry, toast.

- **R-YT-1** YouTube Studio with the 11 content types and 12 input fields.
- **R-YT-2** 10 titles with character count, keyword, search intent, click suggestion (limit 100).
- **R-YT-3** Description with hook lines, summary, keywords, chapters only from supplied timestamps, CTA, subscribe line, hashtags, social link placeholders (limit 5000).
- **R-YT-4** Tags in 5 groups with per-tag and total length (limit 500), copy all.
- **R-YT-5** Hashtags: broad, niche, specific. No "trending" label. Optional "seen in recent top videos" from live YouTube API data when a key exists. Over 15 hashtags is warned.
- **R-YT-6** Shorts: titles, descriptions, hashtags, hooks, CTA, pinned comments.
- **R-IG-1** Instagram Studio with the listed content types and inputs.
- **R-IG-2** Captions: short, long, engaging, SEO-friendly, CTA (limit 2200).
- **R-IG-3** Hashtags: broad, medium niche, specific, location, content, plus a recommended set of at most **5** (Instagram's limit since December 2025).
- **R-IG-4** Reel SEO: titles, 3-second hooks, on-screen text, caption, keywords, hashtags, CTA, cover text, pinned comment.
- **R-IG-5** Bio optimizer: 5 bios, each at most **150** characters (over-length ones are flagged), keywords, CTAs, positioning.
- **R-IG-6** Alt text from description or uploaded image (JPEG/PNG/WebP up to 20 MB, reduced in the browser so each request stays under 4.5 MB).
- **R-IG-7** 30 content ideas across categories; "trending" category is omitted without verified trend data.
- **R-GEN-1** Universal title generator with score, keyword relevance, character count, copy, regenerate. Scores are computed by code, not by the model.
- **R-GEN-2** Standalone Description, Hashtag, Tag, Caption, Hook, Content Ideas, Bio tools.
- **R-SEO-1** YouTube SEO analyzer: keyword placement, title relevance, description quality, consistency, readability, completeness; score /100 with recommendations; labelled estimate; works without AI; reports savable.
- **R-KW-1** Keyword research for YouTube/Instagram: suggestions, related, long-tail, questions, intent, grouping, difficulty and competition as labelled AI estimates; no search volume. Provider interface for real data later; history kept.
- **R-HT-1** Hashtag/tag analyzer: relevance, repetition, niche consistency, broad vs specific, irrelevant ones, suggestions, replace/remove individually, copy list. Works without AI.
- **R-COMP-1** Competitor research via YouTube Data API and Instagram Business Discovery; manual entry fallback; engagement, content patterns, keyword opportunities; AI content gaps. No scraping.
- **R-CAL-1** Month and week views; add, edit, delete; date, platform, type, status (Idea/Draft/Ready/Published), title, caption; platform filter; drag to reschedule.
- **R-PROJ-1** Save, edit, delete, search, filter by platform and type, copy.
- **R-CHAT-1** RankBoost Assistant with YouTube/Instagram context switch and conversation memory within the session.
- **R-DASH-1** Welcome, quick actions, totals, recent activity, platform distribution chart, activity chart, recent SEO reports. Real data only.

## Commercial and admin
- **R-BILL-1** Free/Pro/Business pricing. Payments are labelled inactive. Workspaces and team features are labelled "not yet available".
- **R-CFG-1** API configuration page shows status of each credential, tests connections, and writes `.env.local` only for the owner (`ADMIN_EMAILS`, or localhost in development). Secret values are never sent back. AC: when accounts are on, only the owner sees the page, its menu entry and its status API; for everyone else the page does not exist (not found). On Vercel, where files are read-only, the page shows the variable names and steps instead of a form.
- **R-KEY-1** Any user can add their own Gemini key in Settings. AC: it is tested before saving; it is kept only in that browser, per account, and removed on logout; it is used for all of that user's AI requests; the server never stores, logs or returns it; without one, the owner's key is used; an invalid or used-up key gives a clear message and never silently falls back to the owner's key.
- **R-LAND-1** Landing page: hero with given headline, platforms, features, YouTube, Instagram, how it works, benefits, pricing, FAQ, footer; previews are screenshots of the real app.
- **R-HELP-1** Help & Support with setup guidance and FAQ.

## Quality
- **R-QA-1** Typecheck, lint, unit tests, production build pass.
- **R-QA-2** End-to-end run in a real browser covers every route, auth, save/delete, copy, errors and mobile width.
- **R-ARCH-1** MVVM. Model: `src/lib/data`, `src/lib/seo`, `src/lib/tools`. ViewModel: hooks in `src/viewmodels`. View: `src/components` and pages. AC: no view imports the data store or calls an API directly (checked by lint).
- **R-ARCH-2** Server MVC. Controllers: `src/app/api`. Services: `src/lib/server`, `src/lib/ai`.
- **R-COST-1** Runs at zero cost: Gemini free tier, Supabase free tier, free hosting. Any OpenAI-compatible endpoint works, including a local model.
- **R-COST-2** Because payments are inactive, the Free plan is usable daily: 300 generations a month and 200 saved projects.
- **R-SIZE-1** Charts load only on the dashboard. Standalone build available. AC: build size measured and recorded in `traceability.md`.

## Out of scope
Payment processing, multi-workspace/team collaboration, posting to YouTube/Instagram, real search-volume data.
