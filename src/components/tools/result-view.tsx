"use client";
import { Copy, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { sectionText } from "@/lib/tools/format";
import type { ResultSection, ToolResult } from "@/lib/types";
import { charCount, cn } from "@/lib/utils";
import { copyText } from "@/viewmodels/copy";

const Count = ({ text, limit }: { text: string; limit?: number }) => {
  const n = charCount(text);
  const over = !!limit && n > limit;
  return <Badge tone={over ? "bad" : "neutral"} className="tabular-nums">{n}{limit ? ` / ${limit}` : ""} characters{over ? ", too long" : ""}</Badge>;
};

function Section({ s }: { s: ResultSection }) {
  const isHash = s.kind === "tags" && s.items.every((i) => i.text.startsWith("#"));
  return (
    <Card className={cn(s.title === "Recommended set" && "border-violet/50")}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold">{s.title} <span className="text-sm font-normal text-faint">{s.items.length > 1 && s.items.length}</span></h3>
        <Button size="sm" variant="ghost" onClick={() => copyText(sectionText(s), `${s.title} copied`)} aria-label={`Copy ${s.title}`}><Copy aria-hidden />Copy</Button>
      </div>
      {s.kind === "tags" ? (
        <>
          <ul className="flex flex-wrap gap-2">
            {s.items.map((i) => (
              <li key={i.text}>
                <button type="button" title="Copy" onClick={() => copyText(i.text)} className="rounded-lg border border-line bg-overlay/5 px-3 py-1.5 text-sm wrap-anywhere transition hover:border-violet hover:bg-violet/15">
                  {i.text}{!isHash && <span className="ml-2 text-xs text-faint tabular-nums">{charCount(i.text)}</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-faint tabular-nums">{sectionText(s).length} characters in total</p>
        </>
      ) : (
        <ul className="divide-y divide-line">
          {s.items.map((i, n) => (
            <li key={n} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="leading-relaxed wrap-anywhere whitespace-pre-wrap">{i.text}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Count text={i.text} limit={s.limit} />
                  {Object.entries(i.meta ?? {}).filter(([, v]) => v.length <= 40).map(([k, v]) => <Badge key={k} tone={k === "Est. score" ? "violet" : "neutral"}>{k}: {v}</Badge>)}
                </div>
                {Object.entries(i.meta ?? {}).filter(([, v]) => v.length > 40).map(([k, v]) => <p key={k} className="mt-1.5 text-sm text-faint">{k}: {v}</p>)}
              </div>
              <Button size="icon" variant="ghost" aria-label="Copy this" onClick={() => copyText(i.text)}><Copy /></Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export const Notes = ({ notes }: { notes: string[] }) => notes.length > 0 && (
  <ul className="space-y-1 rounded-2xl border border-blue/25 bg-blue/10 p-4 text-sm text-soft">
    {notes.map((n) => <li key={n} className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden />{n}</li>)}
  </ul>
);

export const ResultView = ({ result }: { result: ToolResult }) => (
  <div className="space-y-4">
    <Notes notes={result.notes} />
    {result.sections.map((s) => <Section key={s.title} s={s} />)}
  </div>
);
