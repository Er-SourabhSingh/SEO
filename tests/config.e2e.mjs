// Checks the API Configuration page in development. Writes .env.local, so it refuses to run if one exists.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { chromium } from "playwright-core";
import { startStub } from "./stub-ai.mjs";

if (existsSync(".env.local")) throw new Error("Move .env.local away before running this test");
const BASE = "http://localhost:3105";
const stub = await startStub(3198);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "3105"], { env: { ...process.env, GEMINI_BASE_URL: "http://127.0.0.1:3198" }, stdio: "ignore" });
let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); };
const save = (values, origin = BASE) => fetch(`${BASE}/api/config`, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify({ values }) });
let browser;
try {
  for (let i = 0; i < 400; i++) { try { await fetch(`${BASE}/api/config`); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
  check("blocks other sites", (await save({ GEMINI_API_KEY: "x" }, "https://evil.com")).status === 403);
  check("blocks unknown variables", (await save({ NODE_OPTIONS: "x" })).status === 400);
  check("blocks line injection", (await save({ GEMINI_API_KEY: 'a"\nADMIN_EMAILS="x' })).status === 400);
  browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge" });
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  await page.goto(`${BASE}/tools/titles`);
  await page.getByText("AI is not configured yet").waitFor();
  check("missing key is explained in tools", true);
  await page.goto(`${BASE}/settings/api`);
  await page.getByLabel("Gemini API key").fill("test-key");
  await page.locator("form").first().getByRole("button", { name: "Save" }).click();
  await page.getByText("Saved to .env.local").waitFor();
  check("key written to .env.local", readFileSync(".env.local", "utf8").includes('GEMINI_API_KEY="test-key"'));
  await page.locator("form").first().getByRole("button", { name: "Test connection" }).click();
  await page.getByText("Gemini answered.").waitFor();
  check("connection test works", true);
  check("secret is not sent back", !(await page.content()).includes("test-key") && !(await (await fetch(`${BASE}/api/config`)).text()).includes("test-key"));
  await page.goto(`${BASE}/tools/titles`);
  await page.getByRole("heading", { name: "AI Title Generator", exact: true }).waitFor();
  check("tools notice the new key", (await page.getByText("AI is not configured yet").count()) === 0);
} catch (e) {
  check(`finished: ${e.message.slice(0, 300)}`, false);
} finally {
  await browser?.close();
  server.kill();
  stub.close();
  rmSync(".env.local", { force: true });
}
process.exit(failed ? 1 : 0);
