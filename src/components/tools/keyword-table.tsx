"use client";
import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/form";
import type { ToolResult } from "@/lib/types";
import { copyText } from "@/viewmodels/copy";
import { toKeywordRows, type KeywordRow } from "@/viewmodels/use-keywords";
import { Notes } from "./result-view";

const Level = ({ v }: { v: string }) => <Badge tone={/low/i.test(v) ? "good" : /medium/i.test(v) ? "warn" : /high/i.test(v) ? "bad" : "neutral"}>{v}</Badge>;

export function KeywordTable({ result }: { result: ToolResult }) {
  const [by, setBy] = useState<"section" | "group" | "intent">("section");
  const rows = useMemo(() => toKeywordRows(result), [result]);
  const groups = useMemo(() => {
    const m = new Map<string, KeywordRow[]>();
    for (const r of rows) m.set(r[by], [...(m.get(r[by]) ?? []), r]);
    return [...m];
  }, [rows, by]);
  return (
    <div className="space-y-4">
      <Notes notes={result.notes} />
      <Segmented label="Group keywords by" value={by} onChange={setBy} options={[{ value: "section", label: "By type" }, { value: "group", label: "By topic" }, { value: "intent", label: "By intent" }]} />
      {groups.map(([name, list]) => (
        <Card key={name} className="p-0">
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
            <h3 className="font-semibold">{name} <span className="text-sm font-normal text-faint">{list.length}</span></h3>
            <Button size="sm" variant="ghost" aria-label={`Copy ${name}`} onClick={() => copyText(list.map((r) => r.keyword).join(", "), `${name} copied`)}><Copy aria-hidden />Copy</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-xl text-left text-sm">
              <thead className="text-xs text-faint"><tr><th className="px-5 py-2 font-medium">Keyword</th><th className="px-3 py-2 font-medium">Intent</th><th className="px-3 py-2 font-medium">Difficulty (AI estimate)</th><th className="px-5 py-2 font-medium">Competition (AI estimate)</th></tr></thead>
              <tbody>{list.map((r, i) => <tr key={i} className="border-t border-line"><td className="px-5 py-2.5 font-medium">{r.keyword}</td><td className="px-3 py-2.5 text-soft">{r.intent}</td><td className="px-3 py-2.5"><Level v={r.difficulty} /></td><td className="px-5 py-2.5"><Level v={r.competition} /></td></tr>)}</tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}
