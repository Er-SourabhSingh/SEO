// End-to-end checks in a real browser. Run `npm run build` first.
// Set E2E_SUPABASE_URL, E2E_SUPABASE_ANON_KEY, E2E_SUPABASE_SERVICE_KEY and E2E_MAIL_URL
// (a local Supabase) to include the account tests.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { createServer } from "node:http";
import { startStub } from "./stub-ai.mjs";

const OUT = process.env.E2E_OUT ?? "test-results";
mkdirSync(OUT, { recursive: true });
const DEMO = "http://localhost:3101", ACCOUNTS = "http://localhost:3102", BARE = "http://localhost:3103", ROLES = "http://localhost:3104";
const ROUTES = ["/dashboard", "/youtube", "/instagram", "/tools/titles", "/tools/description", "/tools/hashtags", "/tools/tags", "/tools/captions", "/tools/bio", "/tools/hooks", "/tools/ideas", "/keywords", "/seo-analyzer", "/tag-analyzer", "/competitors", "/projects", "/calendar", "/assistant", "/settings", "/settings/api", "/billing", "/help", "/", "/login", "/register", "/forgot-password", "/reset-password"];
const sb = { url: process.env.E2E_SUPABASE_URL, anon: process.env.E2E_SUPABASE_ANON_KEY, service: process.env.E2E_SUPABASE_SERVICE_KEY, mail: process.env.E2E_MAIL_URL };

const clean = Object.fromEntries(["AI_PROVIDER", "GEMINI_API_KEY", "GEMINI_MODEL", "OPENAI_API_KEY", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "YOUTUBE_API_KEY", "INSTAGRAM_ACCESS_TOKEN", "ALLOW_DEMO_MODE", "ADMIN_EMAILS", "GOOGLE_AUTH_ENABLED"].map((k) => [k, ""]));
const ai = { GEMINI_API_KEY: "test-key", GEMINI_BASE_URL: "http://127.0.0.1:3199" };
const servers = [];
const serve = (port, env) => {
  const p = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env: { ...process.env, ...clean, ...env }, stdio: ["ignore", "ignore", "inherit"] });
  servers.push(p);
};
const ready = async (url) => { for (let i = 0; i < 300; i++) { try { await fetch(url); return; } catch { await new Promise((r) => setTimeout(r, 300)); } } throw new Error(`${url} did not start`); };

const results = [];
const check = (name, ok, detail = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`); };

/** Runs one group in its own browser profile and records any uncaught page error. */
async function group(name, options, fn) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 860 }, permissions: ["clipboard-read", "clipboard-write"], ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  // Groups share one system clipboard, so each page also records what it copied.
  await page.addInitScript(() => {
    const write = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = (text) => { window.__copied = text; return Promise.race([write(text).catch(() => {}), new Promise((r) => setTimeout(r, 500))]); };
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/status of (4|5)\d\d/.test(m.text()) && errors.push(m.text()));
  try {
    await fn(page, context);
  } catch (e) {
    check(`${name}: finished`, false, e.message.split("\n").slice(0, 4).join(" | "));
    await page.screenshot({ path: `${OUT}/${name}-failure.png` }).catch(() => {});
  }
  check(`${name}: no page errors`, !errors.length, errors.slice(0, 3).join(" | ").slice(0, 500));
  await context.close();
}
const toast = (page, text) => page.getByText(text, { exact: false }).first().waitFor();
const clip = (page) => page.evaluate(() => window.__copied);

async function routes(page) {
  for (const r of ROUTES) {
    const res = await page.goto(DEMO + r);
    await page.locator("h1").first().waitFor();
    const { wide, dead } = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, dead: [...document.querySelectorAll("a")].filter((a) => !a.getAttribute("href") || a.getAttribute("href") === "#").length }));
    const width = page.viewportSize().width;
    check(`${width}px ${r}`, res.status() === 200 && wide <= 0 && !dead, `status ${res.status()}, overflow ${wide}px, dead links ${dead}`);
    if (r === "/") for (const img of await page.locator("main img").filter({ visible: true }).all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate((i) => i.decode()); }
    if (width < 500 || ["/", "/login"].includes(r)) await page.screenshot({ path: `${OUT}/${width}${r.replaceAll("/", "_")}.png`, fullPage: r === "/" });
  }
}

async function http() {
  const get = (p, o) => fetch(DEMO + p, o);
  const post = (base, p, body, headers = {}) => fetch(base + p, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  for (const p of ["/icon.svg", "/favicon.ico", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png", "/apple-touch-icon.png", "/manifest.json", "/og.png", "/sw.js", "/offline.html", "/robots.txt", "/sitemap.xml"]) check(`asset ${p}`, (await get(p)).ok);
  const manifest = await (await get("/manifest.json")).json();
  check("manifest icons exist", (await Promise.all(manifest.icons.map((i) => get(i.src)))).every((r) => r.ok));
  const nf = await get("/no-such-page");
  check("404 page", nf.status === 404 && (await nf.text()).includes("does not rank"));
  check("unknown tool is 404 content", (await (await get("/tools/nope")).text()).includes("does not rank"));
  const html = await (await get("/")).text();
  check("landing metadata", /og:image/.test(html) && /<title>RankBoost AI/.test(html));
  check("invalid input is 400", (await post(DEMO, "/api/generate", { tool: "titles", values: {} })).status === 400);
  check("invalid JSON is 400", (await get("/api/chat", { method: "POST", body: "{" })).status === 400);
  check("bad profile link is 400", (await post(DEMO, "/api/competitor", { url: "http://127.0.0.1/admin" })).status === 400);
  const noKey = await post(DEMO, "/api/competitor", { url: "youtube.com/@test" });
  check("missing YouTube key is explained", noKey.status === 503 && /not configured/.test((await noKey.json()).error));
  check("config locked in production", (await post(DEMO, "/api/config", { values: { GEMINI_API_KEY: "x" } }, { Origin: DEMO })).status === 403);
  const cfg = await (await get("/api/config")).text();
  check("config never returns secrets", !cfg.includes("test-key"));
  check("production without Supabase stays closed", (await (await fetch(`${BARE}/dashboard`)).text()).includes("Setup is not finished"));
  check("setup mode blocks the API", (await post(BARE, "/api/generate", { tool: "titles", values: {} })).status === 503);
}

const fill = async (page, topic, keyword) => { await page.getByLabel(/^(Video )?topic/i).first().fill(topic); await page.getByLabel(/^Main keyword/).fill(keyword); };
const run = async (page) => { await page.getByRole("button", { name: /^Generate/ }).click(); await page.getByRole("heading", { name: /^Results/ }).waitFor(); };

async function generators(page) {
  await page.goto(`${DEMO}/youtube`);
  await page.getByRole("button", { name: "Generate" }).click();
  check("empty form shows validation", await page.getByText("Video topic is required").isVisible());
  await fill(page, "Beginner home workout", "home workout");
  await page.getByRole("button", { name: "Generate" }).click();
  await page.getByRole("status", { name: "Generating" }).waitFor();
  check("loading state shown", true);
  await page.getByRole("heading", { name: /^Results/ }).waitFor();
  check("10 titles with scores", (await page.getByText(/Est\. score: \d+\/100/).count()) === 10);
  await page.screenshot({ path: `${OUT}/youtube-titles.png`, fullPage: true });
  await page.getByRole("button", { name: "Copy this" }).first().click();
  await toast(page, "Copied");
  check("copy one", (await clip(page)) === "Home workout plan 1: easy moves");
  await page.getByRole("button", { name: "Copy all" }).click(); await toast(page, "All results copied");
  check("copy all", (await clip(page)).split("\n\n").length === 10);
  await page.getByRole("button", { name: "Save" }).click();
  await toast(page, "Saved to your projects");
  await page.getByRole("button", { name: "Regenerate" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).waitFor();
  check("regenerate allows saving again", true);
  for (const tab of ["Description", "Tags", "Hashtags", "Shorts SEO"]) { await page.getByRole("tab", { name: tab, exact: true }).click(); await run(page); check(`YouTube ${tab}`, true); }
  await page.getByRole("tab", { name: "Titles", exact: true }).click();
  check("tabs keep their results", (await page.getByText(/Est\. score/).count()) === 10);
  await page.getByRole("button", { name: "Clear" }).click();
  check("clear resets form and results", (await page.getByLabel(/^Video topic/).inputValue()) === "" && (await page.getByRole("heading", { name: /^Results/ }).count()) === 0);

  await page.goto(`${DEMO}/instagram`);
  await fill(page, "Morning routine", "morning routine");
  for (const tab of ["Captions", "Hashtags", "Reel SEO", "30 ideas"]) {
    await page.getByRole("tab", { name: tab, exact: true }).click(); await run(page); check(`Instagram ${tab}`, true);
    if (tab === "Hashtags") { await page.getByRole("button", { name: "Copy Recommended set" }).click(); await toast(page, "Recommended set copied"); check("recommended set has 5 hashtags", (await clip(page)).split(" ").length === 5); }
    if (tab === "30 ideas") check("30 ideas", (await page.getByRole("button", { name: "Copy this" }).count()) === 30);
  }
  await page.getByRole("tab", { name: "Bio", exact: true }).click();
  await page.getByLabel(/^Account niche/).fill("Yoga"); await page.getByLabel(/^Target audience/).fill("Parents"); await page.getByLabel(/^Main goal/).fill("Bookings");
  await run(page); check("Instagram Bio", await page.getByText(/\/ 150 characters/).first().isVisible());
  await page.getByRole("tab", { name: "Alt text", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles("public/icon-192.png");
  await page.getByAltText("Selected upload").waitFor();
  await page.getByLabel(/^Image description/).fill(""); await run(page); check("Alt text from uploaded image", true);
  // Random noise barely compresses, so this is a worst-case phone photo.
  const big = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: "#888", noise: { type: "gaussian", mean: 128, sigma: 40 } } }).jpeg({ quality: 95 }).toBuffer();
  await page.getByRole("button", { name: "Remove image" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "big.jpg", mimeType: "image/jpeg", buffer: big });
  await page.getByAltText("Selected upload").waitFor();
  const [request] = await Promise.all([page.waitForRequest("**/api/generate"), page.getByRole("button", { name: /^Generate/ }).click()]);
  const sent = request.postDataBuffer().length;
  check(`large photo reduced (${(big.length / 1e6).toFixed(1)} MB to ${(sent / 1e6).toFixed(1)} MB)`, big.length > 4.5e6 && sent < 4e6, String(sent));
  await page.getByRole("heading", { name: /^Results/ }).waitFor();
  await page.getByRole("button", { name: "Remove image" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
  check("broken image is explained", await page.getByText("This image could not be read").waitFor().then(() => true));
}

async function standalone(page) {
  for (const t of ["titles", "description", "hashtags", "tags", "captions"]) { await page.goto(`${DEMO}/tools/${t}`); await fill(page, "Home cooking", "easy recipes"); await run(page); check(`tool ${t}`, true); }
  for (const t of ["hooks", "ideas"]) { await page.goto(`${DEMO}/tools/${t}`); await page.getByLabel(/^(Topic|Niche or theme)/).fill("Budget travel"); await run(page); check(`tool ${t}`, true); }
  await page.goto(`${DEMO}/tools/titles`);
  await page.getByLabel(/^Content language/).selectOption("__other"); await page.getByLabel("Custom content language").fill("Gujarati");
  await fill(page, "FAIL please", "x"); await page.getByRole("button", { name: "Generate" }).click();
  await page.getByRole("alert").filter({ hasText: "is very busy" }).waitFor(); check("AI failure is shown", true);
  await page.getByRole("button", { name: "Try again" }).click(); await page.getByRole("status", { name: "Generating" }).waitFor(); check("retry works", true);
  await page.getByRole("alert").filter({ hasText: "is very busy" }).waitFor();
  await fill(page, "QUOTA topic", "x"); await run(page); check("falls back to the second free model", true);
  await fill(page, "BADJSON topic", "y"); await page.getByRole("button", { name: /^Generate/ }).click(); await page.getByRole("status", { name: "Generating" }).waitFor(); await page.getByRole("heading", { name: /^Results/ }).waitFor(); check("recovers from malformed output", true);

  await page.goto(`${DEMO}/keywords`); await page.getByLabel(/^Seed keyword/).fill("home workout"); await run(page);
  check("keyword table is labelled as estimates", await page.getByText("Difficulty (AI estimate)").first().isVisible());
  await page.getByRole("button", { name: "By topic" }).click(); check("keywords regroup by topic", await page.getByRole("heading", { name: /^Beginners/ }).isVisible());
  await page.reload(); check("keyword history kept", await page.getByRole("button", { name: "home workout", exact: true }).isVisible().catch(() => false) || await page.getByRole("button", { name: "home workout", exact: true }).waitFor().then(() => true));
}

async function workspace(page) {
  await page.goto(`${DEMO}/seo-analyzer`);
  await page.getByLabel(/^Main keyword/).fill("home workout"); await page.getByLabel(/^Video title/).fill("Home Workout for Beginners: 10 Minutes"); await page.getByLabel(/^Description/).fill("This home workout is short.\nSubscribe for more.");
  await page.getByRole("button", { name: "Analyze" }).click();
  await page.getByRole("img", { name: /Estimated optimization score/ }).waitFor();
  await page.screenshot({ path: `${OUT}/analyzer.png`, fullPage: true });
  await page.getByRole("button", { name: "Save report" }).click(); await toast(page, "Report saved");
  check("SEO report saved", await page.getByRole("button", { name: /Delete report/ }).isVisible());

  await page.goto(`${DEMO}/tag-analyzer`);
  await page.getByLabel(/^Topic or niche/).fill("home workout"); await page.getByLabel(/^Your hashtags/).fill("#homeworkout #love #homeworkout #f4f");
  await page.getByRole("button", { name: "Analyze" }).click();
  await page.getByLabel("Replace #love").fill("#workoutmotivation"); await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Remove flagged" }).click(); await page.getByRole("button", { name: "Copy list" }).click(); await toast(page, "List copied");
  check("tags replaced, cleaned and copied", (await clip(page)) === "#homeworkout #workoutmotivation", await clip(page));
  await page.getByRole("button", { name: "Suggest with AI" }).click(); await page.getByRole("button", { name: "#Suggestedreplacements1" }).click();
  check("AI tag suggestion added", await page.getByLabel("Replace #Suggestedreplacements1").isVisible());
  await page.getByRole("button", { name: "Save", exact: true }).click(); await toast(page, "Saved to your projects");

  await page.goto(`${DEMO}/competitors`);
  await page.getByLabel("Channel or profile link").fill("youtube.com/@test"); await page.getByRole("button", { name: "Analyze" }).click();
  await page.getByRole("alert").filter({ hasText: "not configured" }).waitFor(); check("competitor lookup explains missing key", true);
  await page.getByRole("alert").getByRole("button", { name: "Enter manually" }).click();
  await page.getByLabel(/^Competitor name/).fill("Fit Channel"); await page.getByLabel(/^Titles or captions/).fill("5 home workout tips | 1,200\nHome workout for abs | 5000\nWhy stretch?");
  await page.getByRole("button", { name: "Analyze" }).click(); await page.getByRole("heading", { name: "Repeated topics" }).waitFor();
  check("manual competitor patterns", await page.getByText("3.1K").first().isVisible());
  await page.getByRole("button", { name: "Find gaps" }).click(); await page.getByRole("button", { name: "Save gaps" }).click(); await toast(page, "Saved to your projects"); check("content gaps saved", true);

  await page.goto(`${DEMO}/projects`);
  await page.getByRole("heading", { name: /Content gaps/ }).waitFor();
  await page.getByLabel("Search projects").fill("zzz"); check("project search", await page.getByText("No projects match").isVisible()); await page.getByLabel("Search projects").fill("home workout");
  await page.getByRole("button", { name: "Edit" }).click(); await page.getByRole("dialog").getByLabel(/^Title/).fill("Renamed project"); await page.getByRole("button", { name: "Save changes" }).click(); await toast(page, "Project updated");
  await page.reload(); await page.getByRole("heading", { name: "Renamed project" }).waitFor(); check("project edit persists", true);
  await page.getByRole("button", { name: "Delete Renamed project" }).click(); await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click(); await toast(page, "Project deleted");
  await page.reload(); await page.getByRole("heading", { name: /Content gaps/ }).waitFor(); check("project delete persists", (await page.getByRole("heading", { name: "Renamed project" }).count()) === 0);

  await page.goto(`${DEMO}/calendar`);
  await page.getByRole("button", { name: "Add content", exact: true }).click(); await page.getByLabel(/^Title or idea/).fill("Launch video"); await page.getByRole("button", { name: "Add to calendar" }).click(); await toast(page, "Added to calendar");
  const entry = page.getByRole("button", { name: /Launch video/ });
  const target = page.locator("[data-date]").nth(8); const date = await target.getAttribute("data-date");
  await entry.dragTo(target); await page.locator(`[data-date="${date}"]`).getByRole("button", { name: /Launch video/ }).waitFor(); check("drag reschedules", true);
  await page.screenshot({ path: `${OUT}/calendar.png` });
  await entry.click(); await page.getByLabel(/^Status/).selectOption("Ready"); await page.getByRole("button", { name: "Save changes" }).click(); await page.getByRole("button", { name: "Launch video, Ready" }).waitFor(); check("calendar edit", true);
  await page.getByLabel("Filter by platform").selectOption("instagram"); check("calendar filter", (await entry.count()) === 0); await page.getByLabel("Filter by platform").selectOption("all");
  await page.getByRole("button", { name: "Week" }).click(); check("week view", (await page.locator("[data-date]").count()) === 7); await page.getByRole("button", { name: "Month" }).click();
  await entry.click(); await page.getByRole("button", { name: "Delete" }).click(); await toast(page, "Entry deleted"); check("calendar delete", (await entry.count()) === 0);

  await page.goto(`${DEMO}/assistant`);
  await page.getByRole("button", { name: "How can I improve my YouTube SEO?" }).click(); await page.getByText("Reply 1").waitFor();
  await page.getByLabel("Message").fill("And tags?"); await page.keyboard.press("Enter"); await page.getByText("Reply 3").waitFor(); check("assistant keeps context", true);
  check("assistant output is not treated as HTML", (await page.locator('[role="log"] img[src="x"]').count()) === 0);
  await page.getByRole("button", { name: "Instagram" }).click(); await page.getByRole("button", { name: "Clear chat" }).click(); check("assistant context switch", await page.getByText("How can I grow my Instagram?").isVisible());

  await page.goto(`${DEMO}/settings`);
  await page.getByLabel(/^Name/).fill("Asha Rao"); await page.getByLabel(/^Your niche/).fill("Yoga"); await page.getByRole("button", { name: "Save settings" }).click(); await toast(page, "Settings saved");
  await page.goto(`${DEMO}/dashboard`); await page.getByText("Welcome back, Asha").waitFor(); await page.getByText("Content generated").waitFor();
  check("dashboard shows real counts", (await page.locator("dl dd").first().innerText()) === "2", await page.locator("dl dd").first().innerText());
  await page.locator(".recharts-bar-rectangle").first().waitFor(); check("activity chart drawn", true);
  await page.goto(`${DEMO}/tools/captions`); check("preferences pre-fill tools", (await page.getByLabel(/^Niche/).inputValue()) === "Yoga");
  await page.goto(`${DEMO}/billing`); await page.getByRole("button", { name: "About Pro" }).click(); check("payments labelled inactive", await page.getByText("is not on sale yet").isVisible());
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Collapse sidebar" }).click(); await page.reload(); check("sidebar stays collapsed", await page.getByRole("button", { name: "Expand sidebar" }).waitFor().then(() => true));
}

async function ownKey(page) {
  const which = async () => { await page.goto(`${DEMO}/assistant`); await page.getByLabel("Message").fill("WHICHKEY"); await page.keyboard.press("Enter"); return (await page.getByRole("log").getByText(/shared key|own key/).innerText()).match(/shared key|own key/)[0]; };
  const save = async (key) => { await page.goto(`${DEMO}/settings#gemini-key`); await page.getByLabel(/^(Gemini API key|Replace key)/).fill(key); await page.getByRole("button", { name: "Test and save key" }).click(); };
  check("shared key used by default", (await which()) === "shared key");
  await save("wrong-key-for-tests-0001"); await page.getByText("Google did not accept your Gemini key").waitFor(); check("wrong own key is refused", (await page.getByText("Using your key").count()) === 0);
  await save("own-key-for-tests-0001"); await page.getByText("Using your key ending in 0001").waitFor(); check("own key tested and saved", true);
  await page.screenshot({ path: `${OUT}/own-key.png`, fullPage: true });
  check("own key used for AI", (await which()) === "own key");
  await page.goto(`${DEMO}/tools/titles`); await fill(page, "Own key topic", "x"); await run(page); check("own key works in generators", true);
  await page.goto(`${DEMO}/settings`); await page.getByRole("button", { name: "Remove key" }).click(); await page.getByLabel("Gemini API key").waitFor(); check("own key removed", (await which()) === "shared key");
}

/** Stands in for Supabase sign-in: the access token is the email address. */
const startAuthStub = (port) => new Promise((resolve) => {
  const s = createServer((req, res) => {
    const email = (req.headers.authorization ?? "").replace("Bearer ", "");
    const isUser = req.url.startsWith("/auth/v1/user") && email.includes("@");
    res.writeHead(isUser || req.method === "OPTIONS" || /^\/(rest|auth\/v1\/logout)/.test(req.url) ? 200 : 401, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" });
    res.end(JSON.stringify(isUser ? { id: email, aud: "authenticated", email, email_confirmed_at: email.startsWith("unconfirmed") ? null : "2026-01-01T00:00:00Z" } : req.url.includes("usage_summary") ? { plan: "free", used: 0, limit: 300 } : []));
  });
  s.listen(port, "127.0.0.1", () => resolve(s));
});

async function roles(page, context) {
  const as = async (email) => {
    const session = { access_token: email, refresh_token: "r", token_type: "bearer", expires_in: 36000, expires_at: Math.floor(Date.now() / 1000) + 36000, user: { id: email, email } };
    await context.clearCookies();
    await context.addCookies([{ name: "sb-127-auth-token", value: `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`, url: ROLES }]);
    await page.goto(`${ROLES}/settings`); await page.getByRole("heading", { name: "My Gemini key" }).waitFor();
    const links = await page.getByRole("link", { name: "API Configuration" }).count();
    const api = await page.evaluate(() => fetch("/api/config").then((r) => r.status));
    await page.goto(`${ROLES}/settings/api`); await page.locator("h1").waitFor();
    return { links, api, missing: await page.getByText("does not rank").isVisible(), title: await page.title(), named: await page.getByText("API Configuration").count() };
  };
  const hidden = (r) => r.links === 0 && r.api === 403 && r.missing && !r.named && !/API/.test(r.title);
  const user = await as("user@example.com"); check("normal user never sees API Configuration", hidden(user), JSON.stringify(user));
  const fake = await as("unconfirmed-owner@example.com"); check("unconfirmed owner address is not trusted", hidden(fake), JSON.stringify(fake));
  const owner = await as("owner@example.com"); check("owner sees API Configuration", owner.links === 2 && owner.api === 200 && !owner.missing && owner.named > 0, JSON.stringify(owner));
  await page.getByText("Keys are set on Vercel").waitFor(); check("Vercel shows steps instead of a Save button", (await page.getByRole("button", { name: "Save" }).count()) === 0 && (await page.getByRole("button", { name: "Test connection" }).count()) === 4);
  await page.screenshot({ path: `${OUT}/config-vercel.png`, fullPage: true });
  await page.evaluate(() => { localStorage.setItem("rankboost:gemini-key:owner@example.com", "own-key-for-tests-0001"); });
  await page.getByRole("button", { name: "Log out" }).click(); await page.waitForURL("**/login"); check("logout removes the user's own key", (await page.evaluate(() => localStorage.getItem("rankboost:gemini-key:owner@example.com"))) === null);
}

async function mobileMenu(page) {
  await page.goto(`${DEMO}/dashboard`);
  await page.getByRole("button", { name: "Open menu" }).click(); await page.waitForTimeout(500);
  const drawer = await page.getByRole("dialog").boundingBox(); check("mobile menu opens on the same side as its button", Math.round(drawer.x + drawer.width) === page.viewportSize().width, JSON.stringify(drawer)); await page.screenshot({ path: `${OUT}/mobile-menu.png` });
  await page.getByRole("dialog").getByRole("link", { name: "Hashtags", exact: true }).click();
  await page.getByRole("heading", { name: "Hashtag Generator", exact: true }).waitFor(); check("mobile menu navigates and closes", (await page.getByRole("dialog").count()) === 0);
  await page.goto(`${DEMO}/assistant`); await page.getByLabel("Message").fill("hello"); check("chat box has no needless scrollbar", await page.getByLabel("Message").evaluate((e) => e.scrollHeight <= e.clientHeight)); await page.screenshot({ path: `${OUT}/mobile-chat.png` });
}

async function theme(page) {
  const now = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.emulateMedia({ colorScheme: "dark" }); await page.goto(`${DEMO}/dashboard`); await page.locator("h1").waitFor();
  check("system theme: dark device", (await now()) === "dark");
  await page.emulateMedia({ colorScheme: "light" }); await page.waitForFunction(() => document.documentElement.dataset.theme === "light"); check("system theme changes live", true);
  await page.getByRole("button", { name: "Dark theme" }).click(); check("dark chosen on a light device", (await now()) === "dark");
  // Read before hydration, so a wrong first paint would be caught.
  await page.reload({ waitUntil: "commit" }); await page.waitForFunction(() => document.body); check("choice kept, no flash", (await now()) === "dark");
  await page.goto(`${DEMO}/settings`); await page.getByRole("button", { name: "System", exact: true }).click(); check("back to system", (await now()) === "light");
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const p of ["/", "/dashboard", "/youtube", "/calendar", "/settings", "/login"]) { await page.goto(DEMO + p); await page.locator("h1").first().waitFor(); await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/${scheme}${p.replace("/", "_")}.png` }); }
  }
}

async function noAi(page) {
  await page.goto(`${ACCOUNTS}/login`);
  check("login page shows form", await page.getByLabel(/^Email/).isVisible());
}

async function mailLink(address, after) {
  for (let i = 0; i < 40; i++) {
    const { messages = [] } = await (await fetch(`${sb.mail}/api/v1/search?query=${encodeURIComponent(`to:${address}`)}`)).json();
    const m = messages.find((x) => new Date(x.Created).getTime() >= after);
    if (m) return (await (await fetch(`${sb.mail}/api/v1/message/${m.ID}`)).json()).HTML.match(/href="([^"]+verify[^"]+)"/)[1].replaceAll("&amp;", "&");
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("No email arrived");
}

async function accounts(page) {
  const email = `user${Date.now()}@example.com`;
  await noAi(page);
  await page.goto(`${ACCOUNTS}/projects`); check("protected page redirects to login", page.url().includes("/login?next=%2Fprojects"));
  check("API refuses signed-out users", (await fetch(`${ACCOUNTS}/api/usage`)).status === 401);
  let since = Date.now() - 1000;
  await page.goto(`${ACCOUNTS}/register`);
  await page.getByLabel(/^Name/).fill("Test User"); await page.getByLabel(/^Email/).fill(email); await page.getByLabel(/^Password/).fill("first-pass-1"); await page.getByRole("button", { name: "Create account" }).click();
  await page.getByText("Check your email").waitFor(); check("register sends confirmation", true);
  await page.goto(`${ACCOUNTS}/login`); await page.getByLabel(/^Email/).fill(email); await page.getByLabel(/^Password/).fill("first-pass-1"); await page.getByRole("button", { name: "Log in" }).click();
  await page.getByText("Confirm your email first").waitFor(); check("unconfirmed login refused", true);
  await page.goto(await mailLink(email, since)); await page.getByText("Welcome back, Test").waitFor(); check("email link confirms and signs in", true);
  await page.goto(`${ACCOUNTS}/tools/titles`); await fill(page, "Home cooking", "easy recipes"); await run(page);
  await page.getByRole("button", { name: "Save", exact: true }).click(); await toast(page, "Saved to your projects");
  await page.goto(`${ACCOUNTS}/projects`); await page.getByRole("heading", { name: "Home cooking" }).waitFor(); check("project stored in Supabase", true);
  const usage = () => page.evaluate(() => fetch("/api/usage").then((r) => r.json()));
  check("usage recorded", (await usage()).used === 1);
  await page.goto(`${ACCOUNTS}/tools/titles`); await fill(page, "FAIL", "x"); await page.getByRole("button", { name: "Generate" }).click(); await page.getByRole("alert").filter({ hasText: "is very busy" }).waitFor();
  check("failed generation is refunded", (await usage()).used === 1);
  await page.goto(`${ACCOUNTS}/settings`); await page.getByLabel(/^Your niche/).fill("Cooking"); await page.getByRole("button", { name: "Save settings" }).click(); await toast(page, "Settings saved"); await page.reload(); check("settings stored in Supabase", (await page.getByLabel(/^Your niche/).inputValue()) === "Cooking");
  await page.goto(`${ACCOUNTS}/calendar`); await page.getByRole("button", { name: "Add content", exact: true }).click(); await page.getByLabel(/^Title or idea/).fill("Stored post"); await page.getByRole("button", { name: "Add to calendar" }).click(); await toast(page, "Added to calendar"); await page.reload(); await page.getByRole("button", { name: /Stored post/ }).waitFor(); check("calendar stored in Supabase", true);
  await page.goto(`${ACCOUNTS}/login`); check("signed-in user skips login", page.url().endsWith("/dashboard"));
  await page.getByRole("button", { name: "Log out" }).click(); await page.waitForURL("**/login"); await page.goto(`${ACCOUNTS}/dashboard`); check("logout ends the session", page.url().includes("/login"));
  await page.getByLabel(/^Email/).fill(email); await page.getByLabel(/^Password/).fill("wrong-pass"); await page.getByRole("button", { name: "Log in" }).click(); await page.getByText("email or password is incorrect").waitFor(); check("wrong password refused", true);
  since = Date.now();
  await page.goto(`${ACCOUNTS}/forgot-password`); await page.getByLabel(/^Email/).fill(email); await page.getByRole("button", { name: "Send reset link" }).click(); await page.getByText("Check your email").waitFor();
  await page.goto(await mailLink(email, since)); await page.getByLabel(/^New password/).fill("second-pass-2"); await page.getByLabel(/^Repeat password/).fill("second-pass-2"); await page.getByRole("button", { name: "Save password" }).click(); await page.getByText("Welcome back, Test").waitFor();
  await page.getByRole("button", { name: "Log out" }).click(); await page.waitForURL("**/login"); await page.goto(`${ACCOUNTS}/login?next=//evil.com`); await page.getByLabel(/^Email/).fill(email); await page.getByLabel(/^Password/).fill("second-pass-2"); await page.getByRole("button", { name: "Log in" }).click(); await page.waitForURL("**/dashboard"); check("password reset works, open redirect blocked", page.url() === `${ACCOUNTS}/dashboard`);
}

const stub = await startStub(3199), authStub = await startAuthStub(3197);
let browser;
try {
  serve(3101, { ...ai, ALLOW_DEMO_MODE: "true" });
  serve(3103, {});
  serve(3104, { ...ai, VERCEL: "1", NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3197", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", ADMIN_EMAILS: "owner@example.com,unconfirmed-owner@example.com" });
  if (sb.url) serve(3102, { ...ai, NEXT_PUBLIC_SUPABASE_URL: sb.url, NEXT_PUBLIC_SUPABASE_ANON_KEY: sb.anon, SUPABASE_SERVICE_ROLE_KEY: sb.service });
  await Promise.all([ready(DEMO), ready(BARE), ready(ROLES), sb.url && ready(ACCOUNTS)]);
  browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge" });
  // Separate X-Forwarded-For addresses keep parallel groups out of each other's rate limit.
  const from = (n, extra) => ({ extraHTTPHeaders: { "x-forwarded-for": `10.0.0.${n}` }, ...extra });
  const jobs = [
    http,
    () => group("desktop", from(1), routes),
    () => group("mobile", from(2, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), async (p) => { await routes(p); await mobileMenu(p); }),
    () => group("generators", from(3), generators),
    () => group("standalone", from(4), standalone),
    () => group("workspace", from(5), workspace),
    () => group("theme", from(6), theme),
    () => group("ownkey", from(7), ownKey),
    () => group("roles", {}, roles),
    () => sb.url && group("accounts", {}, accounts),
  ].filter((_, i) => !process.env.E2E_ONLY || process.env.E2E_ONLY.split(",").includes(["http", "desktop", "mobile", "generators", "standalone", "workspace", "theme", "ownkey", "roles", "accounts"][i]));
  // A few at a time, so results stay reliable on a busy machine.
  await Promise.all(Array.from({ length: Number(process.env.E2E_WORKERS ?? 2) }, async () => { while (jobs.length) await jobs.shift()(); }));
} finally {
  await browser?.close();
  servers.forEach((p) => p.kill());
  stub.close();
  authStub.close();
}
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} passed, ${failed} failed${sb.url ? "" : " (account tests skipped: no E2E_SUPABASE_URL)"}`);
process.exit(failed ? 1 : 0);
