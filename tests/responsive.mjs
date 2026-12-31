// Checks every route for sideways scrolling and cut-off controls at common screen widths. Run `npm run build` first.
import { spawn } from "node:child_process";
import { chromium, devices, webkit } from "playwright-core";
const BASE = "http://localhost:3107", OUT = process.env.E2E_OUT;
const ROUTES = ["/", "/dashboard", "/youtube", "/instagram", "/tools/titles", "/tools/bio", "/keywords", "/seo-analyzer", "/tag-analyzer", "/competitors", "/projects", "/calendar", "/assistant", "/settings", "/settings/api", "/billing", "/help", "/login", "/register"];
const SIZES = [[320, 640], [360, 740], [768, 1024], [1024, 768], [1920, 1080], [740, 360]];
const MOBILE = ["iPhone SE", "iPhone 15 Pro Max", "iPad Mini", "Galaxy S24"];
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3107"], { env: { ...process.env, ALLOW_DEMO_MODE: "true", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" }, stdio: "ignore" });
let failed = 0, browser, safari;
try {
  for (let i = 0; i < 200; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
  browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge" });
  // Safari's engine: npx playwright-core install webkit
  safari = process.env.E2E_WEBKIT ? await webkit.launch() : null;
  const jobs = [...SIZES.map(([width, height]) => ({ name: `${width}x${height}`, engine: browser, options: { viewport: { width, height } } })),
    ...MOBILE.map((name) => ({ name, engine: devices[name].defaultBrowserType === "webkit" ? safari : browser, options: devices[name] }))].filter((j) => j.engine);
  await Promise.all([0, 1].map(async () => {
    while (jobs.length) {
      const { name, engine, options } = jobs.shift();
      const page = await engine.newPage(options);
      page.on("pageerror", (e) => { failed++; console.log(`FAIL  ${name}: ${e.message}`); });
      let bad = 0;
      for (const r of ROUTES) {
        await page.goto(BASE + r);
        await page.locator("h1").first().waitFor();
        const issues = await page.evaluate(() => {
          const out = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push(`page scrolls ${document.documentElement.scrollWidth - innerWidth}px`);
          for (const el of document.querySelectorAll("button, a, input, select, textarea, h1, h2")) {
            const b = el.getBoundingClientRect();
            if (!b.width || !el.checkVisibility() || el.closest(".sr-only, .overflow-x-auto") || el.classList.contains("sr-only")) continue;
            if (b.right > innerWidth + 1 || b.left < -1) out.push(`cut off: ${(el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 30)}`);
          }
          return out;
        });
        if (issues.length) { bad++; failed++; console.log(`FAIL  ${name} ${r}: ${issues.slice(0, 3).join("; ")}`); }
        if (OUT && ["/dashboard", "/calendar", "/youtube"].includes(r)) await page.screenshot({ path: `${OUT}/${name.replaceAll(" ", "-")}${r.replace("/", "_")}.png` });
      }
      if (options.hasTouch) {
        // The main touch flows: menu, form, calendar entry, moving it by date.
        try {
          page.setDefaultTimeout(20000);
          await page.goto(BASE + "/seo-analyzer");
          const small = await page.evaluate(() => [...document.querySelectorAll("input, textarea, select")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length);
          if (small) throw new Error(`${small} fields would make iOS zoom`);
          await page.getByLabel(/^Main keyword/).fill("yoga"); await page.getByLabel(/^Video title/).fill("Yoga for beginners");
          await page.getByRole("button", { name: "Analyze" }).tap(); await page.getByRole("img", { name: /Estimated optimization score/ }).waitFor();
          const menu = page.getByRole("button", { name: "Open menu" });
          if (await menu.isVisible()) { await menu.tap(); await page.getByRole("dialog").getByRole("link", { name: "Content Calendar" }).tap(); } else await page.goto(BASE + "/calendar");
          await page.getByRole("button", { name: "Add content", exact: true }).tap(); await page.getByLabel(/^Title or idea/).fill("Touch test"); await page.getByRole("button", { name: "Add to calendar" }).tap();
          const entry = page.getByRole("button", { name: /Touch test/ }); await entry.tap();
          const first = await page.locator("[data-date]").nth(10).getAttribute("data-date");
          await page.getByLabel(/^Date/).fill(first); await page.getByRole("button", { name: "Save changes" }).tap();
          await page.locator(`[data-date="${first}"]`).getByRole("button", { name: /Touch test/ }).waitFor();
          console.log(`${name}: touch flow works`);
        } catch (e) { failed++; console.log(`FAIL  ${name} touch flow: ${e.message.slice(0, 250)}`); }
      }
      console.log(`${name}: ${ROUTES.length - bad} of ${ROUTES.length} pages fine`);
      await page.close();
    }
  }));
} finally { await browser?.close(); await safari?.close(); server.kill(); }
process.exit(failed ? 1 : 0);
