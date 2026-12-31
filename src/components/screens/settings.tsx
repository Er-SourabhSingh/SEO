"use client";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { OwnKeyCard } from "./own-key-card";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { LANGUAGES } from "@/lib/tools/registry";
import { useAccount } from "@/viewmodels/use-account";

export function SettingsScreen() {
  const vm = useAccount();
  const { register, control, formState: { errors, isDirty, isSubmitting } } = vm.form;
  const [password, setPassword] = useState("");
  return (
    <div className="grid items-start gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Profile and preferences</h2>
          <form noValidate className="space-y-4" onSubmit={vm.submit}>
            <Field label="Name" error={errors.full_name?.message}>{(p) => <Input {...p} autoComplete="name" {...register("full_name")} />}</Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Default language" error={errors.default_language?.message}>{(p) => <Controller control={control} name="default_language" render={({ field }) => <Select {...p} value={field.value} onChange={field.onChange}>{[...new Set([...LANGUAGES, field.value])].map((l) => <option key={l}>{l}</option>)}</Select>} />}</Field>
              <Field label="Default platform">{(p) => <Select {...p} {...register("default_platform")}><option value="youtube">YouTube</option><option value="instagram">Instagram</option></Select>}</Field>
            </div>
            <Field label="Your niche" help="Pre-fills every tool" error={errors.niche?.message}>{(p) => <Input {...p} {...register("niche")} />}</Field>
            <Field label="Your audience" error={errors.audience?.message}>{(p) => <Input {...p} {...register("audience")} />}</Field>
            <Button type="submit" variant="primary" disabled={!isDirty} loading={isSubmitting}>Save settings</Button>
          </form>
        </Card>
        <OwnKeyCard />
      </div>
      <div className="space-y-6">
        <Card>
          <h2 className="mb-1 text-lg font-semibold">Appearance</h2>
          <p className="mb-4 text-sm text-soft">System follows this device&apos;s light or dark setting.</p>
          <ThemeToggle labels className="w-full" />
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Account</h2>
          {vm.mode === "demo" ? <p className="text-sm text-soft">You are in demo mode. Clearing this browser&apos;s data deletes your saved work.</p> : <p className="text-sm wrap-anywhere text-soft">{vm.user?.email}</p>}
          {vm.usage && <p className="mt-2 text-sm text-soft">Plan: <span className="font-semibold text-ink capitalize">{vm.usage.plan}</span></p>}
          {vm.canConfigure && <Button size="sm" className="mt-4" asChild><Link href="/settings/api"><KeyRound aria-hidden />API Configuration</Link></Button>}
        </Card>
        {vm.mode === "supabase" && (
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Change password</h2>
            <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await vm.changePassword(password)) setPassword(""); }}>
              <Field label="New password" help="At least 8 characters">{(p) => <Input {...p} type="password" autoComplete="new-password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />}</Field>
              <Button type="submit" loading={vm.changing}>Change password</Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
