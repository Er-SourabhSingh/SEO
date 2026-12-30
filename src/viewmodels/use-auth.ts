"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { createBrowserClient } from "@supabase/ssr";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { PublicConfig } from "@/lib/public-config";
import { safePath } from "@/lib/safe-path";

export type AuthMode = "login" | "register" | "forgot" | "reset";
type AuthValues = { name: string; email: string; password: string; confirm: string };

const email = z.email("Enter a valid email address");
const password = z.string().min(8, "Use at least 8 characters").max(72, "Use 72 characters or fewer");
const any = z.string();
const SCHEMAS = {
  login: z.object({ name: any, email, password: z.string().min(1, "Enter your password"), confirm: any }),
  register: z.object({ name: z.string().trim().min(1, "Enter your name").max(120), email, password, confirm: any }),
  forgot: z.object({ name: any, email, password: any, confirm: any }),
  reset: z.object({ name: any, email: any, password, confirm: any }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords do not match" }),
};

const friendly = (message: string) =>
  /invalid login/i.test(message) ? "The email or password is incorrect."
  : /not confirmed/i.test(message) ? "Confirm your email first. Check your inbox for the link."
  : /session missing/i.test(message) ? "This reset link has expired. Request a new one."
  : /rate limit|security purposes/i.test(message) ? "Too many attempts. Wait a minute and try again."
  : /fetch/i.test(message) ? "Could not reach the login service. Check your connection."
  : message;

export function useAuth(mode: AuthMode, config: PublicConfig, next?: string) {
  const supabase = useMemo(() => (config.supabase ? createBrowserClient(config.supabase.url, config.supabase.anonKey) : null), [config.supabase]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const form = useForm<AuthValues>({ resolver: zodResolver(SCHEMAS[mode]), defaultValues: { name: "", email: "", password: "", confirm: "" } });
  const target = safePath(next);
  const callback = (path: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(path)}`;
  const go = () => window.location.assign(mode === "reset" ? "/dashboard" : target);

  return {
    form, error, sent, enabled: !!supabase,
    submit: form.handleSubmit(async (v) => {
      if (!supabase) return;
      setError(null);
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: v.email, password: v.password });
        return error ? setError(friendly(error.message)) : go();
      }
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({ email: v.email, password: v.password, options: { data: { full_name: v.name }, emailRedirectTo: callback("/dashboard") } });
        if (error) return setError(friendly(error.message));
        return data.session ? go() : setSent(`We sent a confirmation link to ${v.email}. Open it in this browser to finish.`);
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(v.email, { redirectTo: callback("/reset-password") });
        return error ? setError(friendly(error.message)) : setSent(`If an account exists for ${v.email}, a reset link is on its way. Open it in this browser.`);
      }
      const { error } = await supabase.auth.updateUser({ password: v.password });
      return error ? setError(friendly(error.message)) : go();
    }),
    google: async () => {
      const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(target) } });
      if (error) setError(friendly(error.message));
    },
  };
}
