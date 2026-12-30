"use client";
import { CircleCheck, CircleDashed, PlugZap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { ErrorNote, Skeleton } from "@/components/ui/states";
import { CONFIG_FIELDS, CONFIG_GROUPS } from "@/lib/config-fields";
import { useConfig } from "@/viewmodels/use-config";

type VM = ReturnType<typeof useConfig>;

function Group({ vm, group }: { vm: VM; group: (typeof CONFIG_GROUPS)[number] }) {
  const status = vm.status!;
  const fields = CONFIG_FIELDS.filter((f) => f.group === group.id);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [username, setUsername] = useState("");
  const ready = !!status.services[group.id];
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold">{group.title}</h2><p className="text-sm text-faint">{group.description}</p></div>
        <Badge tone={ready ? "good" : "neutral"}>{ready ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleDashed className="size-3.5" aria-hidden />}{ready ? "Configured" : "Not configured"}</Badge>
      </div>
      {status.owner && (
        <form className="space-y-4" autoComplete="off" onSubmit={async (e) => { e.preventDefault(); if (await vm.save(group.id, draft)) setDraft({}); }}>
          {fields.map((f) => {
            const saved = status.fields.find((s) => s.name === f.name);
            const value = draft[f.name] ?? (f.secret ? "" : saved?.value ?? "");
            const set = (v: string) => setDraft((d) => ({ ...d, [f.name]: v }));
            return (
              <Field key={f.name} label={f.label} help={f.help}>
                {(p) => f.options ? <Select {...p} value={value || f.options[0]} onChange={(e) => set(e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</Select>
                  : <Input {...p} type={f.secret ? "password" : "text"} autoComplete={f.secret ? "new-password" : "off"} spellCheck={false} value={value} placeholder={f.secret && saved?.configured ? "Saved. Type to replace it" : f.placeholder} onChange={(e) => set(e.target.value)} />}
              </Field>
            );
          })}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" disabled={!Object.keys(draft).length} loading={vm.busy === `save:${group.id}`}>Save</Button>
            {group.id === "instagram" && ready && <Input aria-label="Business username to test with" className="w-56" placeholder="Business username to test" value={username} onChange={(e) => setUsername(e.target.value)} />}
            <Button disabled={!ready} loading={vm.busy === `test:${group.test}`} onClick={() => vm.test(group.test, username)}><PlugZap aria-hidden />Test connection</Button>
          </div>
        </form>
      )}
    </Card>
  );
}

export function ApiConfigScreen() {
  const vm = useConfig();
  if (vm.error) return <ErrorNote message={vm.error} onRetry={vm.reload} />;
  if (!vm.status) return <Skeleton />;
  return (
    <div className="space-y-6">
      <Card className="text-sm leading-relaxed text-soft">
        {vm.status.owner
          ? <p>Values are written to <code className="text-ink">.env.local</code> on this server. Saved secrets are never sent back to the browser. On hosts with read-only files, such as Vercel, set the same names in the hosting dashboard.</p>
          : <p>Only the application owner can change these. Add the owner&apos;s email to <code className="text-ink">ADMIN_EMAILS</code> in the server environment.</p>}
      </Card>
      <div className="grid items-start gap-6 xl:grid-cols-2">{CONFIG_GROUPS.map((g) => <Group key={g.id} vm={vm} group={g} />)}</div>
    </div>
  );
}
