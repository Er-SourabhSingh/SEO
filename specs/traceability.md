# Traceability and evidence

Last verified: 31 December 2026, on Windows 11 with Node 24 and Microsoft Edge.

| Check | Result | Covers |
|---|---|---|
| `npm run typecheck`, `npm run lint` | pass | QA-1, ARCH-1 |
| `tests/unit.test.ts` | pass | SEO-1, HT-1, GEN-1, AI-5, YT-4, IG-3, COMP-1 |
| `tests/database.test.ts` (real migration on Postgres) | pass | DATA-1 to DATA-4 |
| `tests/adapters.test.ts` (documented response formats) | pass | AI-1, COMP-1, COST-1, KEY-1 |
| The three test files together | 38 of 38 | |
| `tests/e2e.mjs`, demo mode, 1366px and 390px | all pass | every route, TOOL-0, YT-*, IG-*, GEN-*, KW-1, PROJ-1, CAL-1, DASH-1, CHAT-1, BILL-1, PLAT-*, KEY-1 |
| `tests/e2e.mjs`, `roles` group with a stand-in sign-in service | 5 of 5 | CFG-1 (owner only), KEY-1 (logout) |
| `tests/e2e.mjs`, `accounts` group on a local Supabase | 16 of 16 on 30 December; not rerun since | AUTH-1, AUTH-2, AUTH-4, AUTH-5, AI-6 |
| `tests/config.e2e.mjs` | 8 of 8 | CFG-1, AI-2 |
| Standalone build | 26 MB in total, 2.5 MB of it browser files | SIZE-1 |

## Not verified

These need real credentials that were not available:

- **OpenAI.** Tested with documented response formats, never the live service.
- **Gemini, partly.** Automated tests use a stand-in. On 2026-12-31 four live requests were also checked by hand (titles, Instagram hashtags, bio, chat). The other tools have not been run against the live service.
- **YouTube Data API and Instagram Graph API.** Tested with documented response formats, never against the live services.
- **Google login.** Needs a Google OAuth client.
- **Quality of generated text**, including Hindi and Hinglish.
- **Real phones.** Screen sizes are checked in Edge and in the WebKit engine only.
- **Hosted deployment, partly.** On 2026-12-31 the public pages and signed-out access rules were checked on Vercel. Pages behind login were not.
