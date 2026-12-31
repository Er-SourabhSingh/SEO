import { z } from "zod";
import { activeProvider } from "@/lib/ai/provider";
import { CONFIG_FIELDS } from "@/lib/config-fields";
import { canSeeConfig, isOwner } from "@/lib/server/auth";
import { configStatus, saveConfig } from "@/lib/server/config";
import { AppError, readJson, route } from "@/lib/server/errors";
import { appMode, env } from "@/lib/server/env";

export const GET = route(async (req) => {
  const host = req.headers.get("host");
  if (!(await canSeeConfig(host))) throw new AppError(403, "Only the application owner can see this.", "forbidden");
  const owner = await isOwner(host);
  const services = { ai: activeProvider(), supabase: appMode() === "supabase", youtube: !!env("YOUTUBE_API_KEY"), instagram: !!env("INSTAGRAM_ACCESS_TOKEN") && !!env("INSTAGRAM_BUSINESS_ACCOUNT_ID") };
  // Vercel's files are read-only, so the page shows where to set values instead of a form.
  return { owner, editable: !env("VERCEL"), services, fields: owner ? configStatus() : [] };
});

const allowed = new Map(CONFIG_FIELDS.map((f) => [f.name, f]));

export const POST = route(async (req) => {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || new URL(origin).host !== host) throw new AppError(403, "Cross-site request blocked.", "forbidden");
  if (!(await isOwner(host))) throw new AppError(403, "Only the application owner can change this.", "forbidden");
  const { values } = z.object({ values: z.record(z.string(), z.string().trim().max(2000)) }).parse(await readJson(req));
  for (const [name, value] of Object.entries(values)) {
    const field = allowed.get(name);
    if (!field) throw new AppError(400, `${name} cannot be set here.`, "invalid_input");
    if (/["\\\r\n$`]/.test(value)) throw new AppError(400, `${field.label} contains a character that is not allowed.`, "invalid_input");
    if (field.options && value && !field.options.includes(value)) throw new AppError(400, `Choose a valid ${field.label.toLowerCase()}.`, "invalid_input");
    if (name === "NEXT_PUBLIC_SUPABASE_URL" && value && !/^https?:\/\/[^\s/]+\/?$/.test(value)) throw new AppError(400, "Enter the Supabase project URL, such as https://xxxx.supabase.co.", "invalid_input");
  }
  await saveConfig(values);
  return { ok: true };
});
