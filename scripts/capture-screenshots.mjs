// Captures the landing page previews from the real app, using sample data.
// Run `npm run build` first, then this script, then build again.
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";
import sharp from "sharp";

const BASE = "http://localhost:3104";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3104"], { env: { ...process.env, ALLOW_DEMO_MODE: "true", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" }, stdio: "ignore" });
for (let i = 0; i < 60; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }

const seed = () => {
  const at = (days) => new Date(Date.now() - days * 864e5).toISOString();
  const day = (n) => { const d = new Date(); d.setDate(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const put = (k, v) => localStorage.setItem(`rankboost:${k}`, JSON.stringify(v.map((r, i) => ({ id: String(i), created_at: at(0), ...r }))));
  const topics = [["10-minute home workout", "youtube", "Titles"], ["Meal prep under 30 minutes", "instagram", "Captions"], ["Resistance bands for beginners", "youtube", "Description"], ["Morning stretch routine", "instagram", "Reel SEO"], ["Protein breakfast ideas", "instagram", "Hashtags"], ["Fix your squat form", "youtube", "Tags"]];
  const perDay = [3, 2, 4, 1, 3, 5, 2, 0, 3, 4, 2, 1, 3, 2];
  const history = perDay.flatMap((n, d) => Array.from({ length: n }, (_, i) => { const [title, platform, tool] = topics[(d * 2 + i) % topics.length]; return { title, platform, tool, input: {}, output: { sections: [], notes: [] }, created_at: at(d) }; }));
  put("generated_content", history);
  put("projects", topics.slice(0, 5).map(([title, platform, tool]) => ({ title, platform, tool, content_type: "Fitness", content: "", data: null })));
  put("seo_reports", [["10-Minute Home Workout for Beginners", 88], ["Resistance Band Guide: 7 Easy Moves", 81], ["Fix Your Squat Form", 64]].map(([title, score]) => ({ title, score, platform: "youtube", input: {}, report: {} })));
  const plan = [[2, 0, "Published"], [4, 1, "Published"], [6, 3, "Published"], [9, 2, "Ready"], [11, 4, "Ready"], [11, 0, "Draft"], [14, 1, "Ready"], [17, 5, "Draft"], [19, 3, "Draft"], [22, 1, "Idea"], [24, 2, "Idea"], [26, 4, "Idea"]];
  put("content_calendar", plan.map(([d, t, status]) => ({ title: topics[t][0], platform: topics[t][1], content_type: "Fitness", caption: "", status, scheduled_date: day(d) })));
  localStorage.setItem("rankboost:settings", JSON.stringify({ full_name: "Asha" }));
};

const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge" });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 860 }, deviceScaleFactor: 1.5 });
  await page.addInitScript(seed);
  const shot = async (name) => {
    for (const theme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: theme });
    await page.addStyleTag({ content: "p:has(> a[href='/settings/api']) { display: none !important; }" });
    await page.waitForTimeout(400);
    await sharp(await page.screenshot()).webp({ quality: 84 }).toFile(`public/screenshots/${name}${theme === "dark" ? "-dark" : ""}.webp`);
    }
  };
  await page.goto(`${BASE}/dashboard`);
  await page.locator(".recharts-bar-rectangle").first().waitFor();
  await shot("dashboard");
  await page.goto(`${BASE}/calendar`);
  await page.getByText("Meal prep").first().waitFor();
  await shot("calendar");
  await page.goto(`${BASE}/seo-analyzer`);
  await page.getByLabel(/^Main keyword/).fill("home workout");
  await page.getByLabel(/^Video title/).fill("10-Minute Home Workout for Beginners (No Equipment)");
  await page.getByLabel(/^Description/).fill("This home workout takes 10 minutes and needs no equipment.\n\nFollow five simple moves for beginners. Rest when you need to, then repeat.\n\nSubscribe for a new workout every week.");
  await page.getByLabel(/^Tags/).fill("home workout, beginner workout, no equipment workout");
  await page.getByRole("button", { name: "Analyze" }).click();
  await page.waitForTimeout(900);
  await shot("analyzer");
} finally {
  await browser.close();
  server.kill();
}
