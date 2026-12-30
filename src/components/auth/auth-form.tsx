"use client";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { ErrorNote } from "@/components/ui/states";
import type { PublicConfig } from "@/lib/public-config";
import { useAuth, type AuthMode } from "@/viewmodels/use-auth";

const COPY = {
  login: { title: "Log in", text: "Continue to your creator toolkit.", action: "Log in" },
  register: { title: "Create your account", text: "Free, with no card required.", action: "Create account" },
  forgot: { title: "Reset your password", text: "We will email you a reset link.", action: "Send reset link" },
  reset: { title: "Choose a new password", text: "Use at least 8 characters.", action: "Save password" },
} satisfies Record<AuthMode, unknown>;

export function AuthForm({ mode, config, next, notice }: { mode: AuthMode; config: PublicConfig; next?: string; notice?: string }) {
  const vm = useAuth(mode, config, next);
  const { register, formState: { errors, isSubmitting } } = vm.form;
  const copy = COPY[mode];

  if (vm.sent) return <div className="text-center" role="status"><MailCheck className="mx-auto size-10 text-good" aria-hidden /><h1 className="mt-4 text-2xl font-bold">Check your email</h1><p className="mt-2 text-soft">{vm.sent}</p><Button className="mt-6" asChild><Link href="/login">Back to login</Link></Button></div>;

  return (
    <>
      <h1 className="text-2xl font-bold">{copy.title}</h1>
      <p className="mt-1.5 text-soft">{copy.text}</p>
      {!vm.enabled ? (
        <div className="mt-6 space-y-4 rounded-2xl border border-warn/25 bg-warn/10 p-5 text-sm leading-relaxed">
          <p>Accounts are off because Supabase is not configured.{config.mode === "demo" ? " You can use every tool in demo mode, with your work saved in this browser." : " Add the credentials listed in README.md."}</p>
          {config.mode === "demo" && <Button variant="primary" className="w-full" asChild><Link href="/dashboard">Continue in demo mode</Link></Button>}
        </div>
      ) : (
        <form noValidate className="mt-6 space-y-4" onSubmit={vm.submit}>
          {(vm.error ?? notice) && <ErrorNote message={(vm.error ?? notice)!} />}
          {mode === "register" && <Field label="Name" required error={errors.name?.message}>{(p) => <Input {...p} autoComplete="name" {...register("name")} />}</Field>}
          {mode !== "reset" && <Field label="Email" required error={errors.email?.message}>{(p) => <Input {...p} type="email" autoComplete="email" {...register("email")} />}</Field>}
          {mode !== "forgot" && <Field label={mode === "reset" ? "New password" : "Password"} required error={errors.password?.message}>{(p) => <Input {...p} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} {...register("password")} />}</Field>}
          {mode === "reset" && <Field label="Repeat password" required error={errors.confirm?.message}>{(p) => <Input {...p} type="password" autoComplete="new-password" {...register("confirm")} />}</Field>}
          {mode === "login" && <p className="text-right text-sm"><Link href="/forgot-password" className="text-soft hover:text-ink hover:underline">Forgot password?</Link></p>}
          <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>{copy.action}</Button>
          {config.google && (mode === "login" || mode === "register") && <><p className="text-center text-xs text-faint">or</p><Button className="w-full" onClick={vm.google}>Continue with Google</Button></>}
        </form>
      )}
      <p className="mt-6 text-center text-sm text-soft">
        {mode === "login" ? <>New here? <Link href="/register" className="font-semibold text-ink hover:underline">Create an account</Link></> : <>Already have an account? <Link href="/login" className="font-semibold text-ink hover:underline">Log in</Link></>}
      </p>
    </>
  );
}
