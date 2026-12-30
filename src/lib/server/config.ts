import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";
import { AppError } from "./errors";
import { CONFIG_FIELDS } from "@/lib/config-fields";

const FILE = path.join(process.cwd(), ".env.local");

/** Status only. Secret values never leave the server. */
export const configStatus = () =>
  CONFIG_FIELDS.map((f) => ({ name: f.name, configured: !!env(f.name), value: f.secret ? undefined : env(f.name) }));

/** Merges values into .env.local, keeping unrelated lines and comments. */
export async function saveConfig(values: Record<string, string>) {
  let text = await readFile(FILE, "utf8").catch(() => "");
  for (const [name, value] of Object.entries(values)) {
    const line = `${name}="${value}"`;
    const re = new RegExp(`^${name}=.*$`, "m");
    text = re.test(text) ? text.replace(re, () => line) : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${line}\n`;
  }
  try {
    await writeFile(FILE, text, { mode: 0o600 });
  } catch {
    throw new AppError(501, "This server's files are read-only. Set these variables in your hosting provider's dashboard and redeploy.", "read_only");
  }
  for (const [name, value] of Object.entries(values)) process.env[name] = value;
}
