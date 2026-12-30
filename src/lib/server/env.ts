import "server-only";

/** Read at request time. Dynamic access stops Next.js inlining values at build time. */
export const env = (name: string): string | undefined => process.env[name]?.trim() || undefined;

export function supabaseConfig() {
  const url = env("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return url && anonKey ? { url, anonKey } : null;
}

export type Mode = "supabase" | "demo" | "setup";

/** `setup` = production without credentials: the app stays closed instead of running unauthenticated. */
export function appMode(): Mode {
  if (supabaseConfig()) return "supabase";
  return process.env.NODE_ENV !== "production" || env("ALLOW_DEMO_MODE") === "true" ? "demo" : "setup";
}
