import type { EmailOtpType } from "@supabase/supabase-js";
import { safePath } from "@/lib/safe-path";
import { serverSupabase } from "@/lib/server/auth";

/** Finishes email confirmation, password reset and Google sign-in. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const db = await serverSupabase();
  let ok = false;
  if (db && code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  else if (db && tokenHash && type) ok = !(await db.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  // A relative address keeps the visitor on the same host, including behind a proxy.
  return new Response(null, { status: 303, headers: { Location: ok ? safePath(params.get("next")) : "/login?error=link" } });
}
