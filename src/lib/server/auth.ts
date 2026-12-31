import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Usage } from "@/lib/types";
import { appMode, env, supabaseConfig } from "./env";
import { AppError } from "./errors";

export async function serverSupabase() {
  const cfg = supabaseConfig();
  if (!cfg) return null;
  const jar = await cookies();
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

export async function currentUser() {
  const db = await serverSupabase();
  return db ? (await db.auth.getUser()).data.user : null;
}

/** Fixed-window limiter. Per instance, so it softens bursts; monthly limits live in the database. */
const windows = new Map<string, { start: number; count: number }>();
function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (windows.size > 5000) for (const [k, w] of windows) if (now - w.start > 864e5) windows.delete(k);
  const w = windows.get(key);
  if (!w || now - w.start > windowMs) return void windows.set(key, { start: now, count: 1 });
  if (++w.count > max) throw new AppError(429, "Too many requests. Wait a moment and try again.", "rate_limited");
}

const DEMO_DAILY = 200;
let demo = { day: "", used: 0 };
const demoUsage = () => {
  const day = new Date().toISOString().slice(0, 10);
  if (demo.day !== day) demo = { day, used: 0 };
  return demo;
};

/** Blocks anonymous use when accounts are enabled, and limits bursts. */
export async function requireAccess(req: Request, perMinute = 20) {
  const mode = appMode();
  // Counted per route, so page loads never use up the allowance for generating.
  const path = new URL(req.url).pathname;
  if (mode === "setup") throw new AppError(503, "The app is not set up yet. Add Supabase credentials.", "setup_required");
  if (mode === "demo") {
    rateLimit(`demo:${path}:${req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"}`, perMinute, 60_000);
    return { id: "demo", demo: true };
  }
  const user = await currentUser();
  if (!user) throw new AppError(401, "Your session has ended. Log in again.", "unauthenticated");
  rateLimit(`${user.id}:${path}`, perMinute, 60_000);
  return { id: user.id, demo: false };
}

/** Reserves one generation, runs the work, and returns the unit if the work fails. */
export async function withQuota<T>(tool: string, work: () => Promise<T>): Promise<{ value: T; usage: Usage }> {
  const db = await serverSupabase();
  if (!db) {
    const d = demoUsage();
    if (d.used >= DEMO_DAILY) throw new AppError(429, "Today's demo limit is used up. Configure Supabase for full accounts.", "quota");
    d.used++;
    try {
      return { value: await work(), usage: { plan: "demo", used: d.used, limit: DEMO_DAILY, demo: true } };
    } catch (e) {
      d.used--;
      throw e;
    }
  }
  const { data, error } = await db.rpc("consume_generation", { p_tool: tool });
  if (error) {
    console.error("[quota]", error.message);
    throw new AppError(503, "Could not check your usage. Make sure the database migration has been applied.", "quota_check");
  }
  if (!data.allowed) throw new AppError(402, `You have used all ${data.limit} generations on the ${data.plan} plan this month.`, "quota");
  try {
    return { value: await work(), usage: { plan: data.plan, used: data.used, limit: data.limit } };
  } catch (e) {
    const cfg = supabaseConfig();
    const key = env("SUPABASE_SERVICE_ROLE_KEY");
    if (cfg && key) {
      const { error: refund } = await createClient(cfg.url, key, { auth: { persistSession: false } }).from("usage_history").delete().eq("id", data.usage_id);
      if (refund) console.error("[quota] refund failed", refund.message);
    }
    throw e;
  }
}

export async function getUsage(): Promise<Usage> {
  const db = await serverSupabase();
  if (!db) return { plan: "demo", used: demoUsage().used, limit: DEMO_DAILY, demo: true };
  const { data, error } = await db.rpc("usage_summary");
  if (error) throw new AppError(503, "Could not load usage. Make sure the database migration has been applied.", "usage");
  return data;
}

/** Owner = localhost in development, or a signed-in ADMIN_EMAILS address. */
export async function isOwner(host: string | null, known?: User | null) {
  const name = host?.replace(/:\d+$/, "");
  if (process.env.NODE_ENV === "development" && (name === "localhost" || name === "127.0.0.1")) return true;
  const admins = (env("ADMIN_EMAILS") ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  if (!admins.length) return false;
  const user = known ?? await currentUser();
  return !!user?.email && !!user.email_confirmed_at && admins.includes(user.email.toLowerCase());
}

/** The API Configuration page is for the owner. Demo mode has no accounts, so it shows the setup status. */
export const canSeeConfig = async (host: string | null, known?: User | null) => appMode() === "demo" || isOwner(host, known);
