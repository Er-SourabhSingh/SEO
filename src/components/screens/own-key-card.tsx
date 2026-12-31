"use client";
import { CircleCheck, KeyRound, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { useOwnKey } from "@/viewmodels/use-own-key";

export function OwnKeyCard() {
  const vm = useOwnKey();
  const [value, setValue] = useState("");
  return (
    <Card id="gemini-key">
      <h2 className="mb-1 text-lg font-semibold">My Gemini key</h2>
      <p className="mb-4 text-sm text-soft">
        {vm.shared ? "Optional. Without it, you share the app's free limit with everyone else. With your own free key, you get your own limit." : "Add your own free key to use the AI tools."}{" "}
        <a className="text-ink underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Create a free key</a>
      </p>
      {vm.saved && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-field px-4 py-3 text-sm">
          <CircleCheck className="size-4 text-good" aria-hidden />
          <span className="mr-auto">Using your key ending in <span className="font-semibold">{vm.hint}</span></span>
          <Button size="sm" onClick={vm.remove}><Trash2 aria-hidden />Remove key</Button>
        </div>
      )}
      <form noValidate className="space-y-4" onSubmit={async (e) => { e.preventDefault(); if (await vm.save(value)) setValue(""); }}>
        <Field label={vm.saved ? "Replace key" : "Gemini API key"} error={vm.error}>
          {(p) => <Input {...p} type="password" autoComplete="off" spellCheck={false} maxLength={220} value={value} onChange={(e) => { setValue(e.target.value); vm.clearError(); }} />}
        </Field>
        <Button type="submit" disabled={!value.trim()} loading={vm.saving}><KeyRound aria-hidden />Test and save key</Button>
      </form>
      <p className="mt-4 text-xs text-faint">Saved in this browser only and removed when you log out. It passes through our server to Google with each AI request, and we do not store it. Your plan&apos;s monthly generation limit still applies.</p>
    </Card>
  );
}
