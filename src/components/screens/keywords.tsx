"use client";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { PlatformTag } from "@/components/brand/platform";
import { KeywordTable } from "@/components/tools/keyword-table";
import { ToolRunner } from "@/components/tools/tool-runner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { ErrorNote } from "@/components/ui/states";
import type { KeywordEntry } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";
import { useKeywordHistory } from "@/viewmodels/use-keywords";

export function KeywordsScreen() {
  const vm = useKeywordHistory();
  const [open, setOpen] = useState<KeywordEntry | null>(null);
  return (
    <>
      <ToolRunner toolIds={["keywords"]} renderResult={(r) => <KeywordTable result={r} />} />
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Recent research</h2><Button size="sm" variant="ghost" onClick={vm.reload}>Refresh</Button></div>
        {vm.error ? <ErrorNote message={vm.error} onRetry={vm.reload} /> : !vm.rows.length ? <p className="text-sm text-faint">{vm.loading ? "Loading…" : "Your keyword searches are listed here."}</p> : (
          <Card className="divide-y divide-line p-0">
            {vm.rows.map((k) => (
              <div key={k.id} className="flex items-center gap-3 px-5 py-3">
                <button type="button" onClick={() => setOpen(k)} className="min-w-0 flex-1 truncate text-left font-medium hover:underline">{k.keyword}</button>
                <PlatformTag platform={k.platform} />
                <span className="hidden text-xs text-faint sm:inline">{formatDate(k.created_at)}</span>
                <Button size="icon" variant="ghost" aria-label={`Delete ${k.keyword}`} onClick={() => vm.remove(k.id)}><Trash2 /></Button>
              </div>
            ))}
          </Card>
        )}
      </section>
      <Dialog open={!!open} onClose={() => setOpen(null)} title={open?.keyword ?? ""}>{open && <KeywordTable result={open.results} />}</Dialog>
    </>
  );
}
