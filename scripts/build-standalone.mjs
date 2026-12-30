// Small self-hosting build: everything needed ends up in .next/standalone.
import { spawnSync } from "node:child_process";
import { cpSync } from "node:fs";

const run = spawnSync("npx next build", { stdio: "inherit", shell: true, env: { ...process.env, STANDALONE: "1" } });
if (run.status) process.exit(run.status);
cpSync("public", ".next/standalone/public", { recursive: true });
cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
console.log("Ready. Start with: node .next/standalone/server.js");
