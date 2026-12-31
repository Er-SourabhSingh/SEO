# RankBoost AI: Project Constitution

Rules that every requirement, design choice and task must follow.

1. **Spec first.** A feature is built only if it has a requirement ID in `requirements.md`. Behaviour changes update the spec before the code.
2. **No fake functionality.** A missing credential produces a clear "not configured" state, never a simulated result.
3. **No invented metrics.** Search volume, difficulty, competition, trending status and account performance are never fabricated. AI opinions are labelled "AI estimate". Scores are labelled "estimated optimization score".
4. **Secrets stay on the server.** Only the Supabase URL and anon key may reach the browser. A user's own Gemini key is theirs: it stays in their browser and only passes through the server.
5. **Users see only their own data.** Enforced by Postgres Row Level Security, not by UI filtering.
6. **One component per job.** All tools share one form, result and save pipeline.
7. **No dead buttons, no empty pages.** Anything not built is labelled as not built.
8. **Verify before claiming.** A task is ticked only after a check named in `tasks.md` passes.
9. **MVVM in the client, MVC on the server.** Views contain no data access or business rules.
10. **Free to run.** Every required service has a free tier. Nothing paid is needed to use any feature.
11. **Small.** Heavy libraries load only on the page that needs them.

## Workflow

`constitution` → `requirements` (what) → `design` (how) → `tasks` (order + verification) → implementation → `traceability.md` (evidence).
