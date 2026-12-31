"use client";
import * as Tabs from "@radix-ui/react-tabs";
import { domAnimation, LazyMotion, m, MotionConfig } from "framer-motion";
import { BookmarkCheck, BookmarkPlus, Copy, RefreshCw, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Empty, ErrorNote, Skeleton } from "@/components/ui/states";
import type { ToolResult } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { copyText } from "@/viewmodels/copy";
import { useLiveHashtags, useTool } from "@/viewmodels/use-tool";
import { ResultView } from "./result-view";
import { ToolForm } from "./tool-form";

function LiveHashtagsCard({ topic }: { topic: () => string }) {
  const vm = useLiveHashtags();
  if (!vm.available) return null;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="font-semibold">Seen in recent top videos</h3><p className="text-sm text-faint">Live YouTube data: most-viewed videos on this topic from the last 14 days.</p></div>
        <Button size="sm" loading={vm.loading} onClick={() => vm.load(topic())}>{vm.data ? "Refresh" : "Check YouTube"}</Button>
      </div>
      {vm.data && (vm.data.hashtags.length ? (
        <>
          <ul className="mt-4 flex flex-wrap gap-2">{vm.data.hashtags.map((h) => <li key={h.tag}><button type="button" onClick={() => copyText(h.tag)} className="rounded-lg border border-line bg-overlay/5 px-3 py-1.5 text-sm hover:border-violet">{h.tag} <span className="text-xs text-faint">{h.count} videos</span></button></li>)}</ul>
          <p className="mt-3 text-xs text-faint">From {vm.data.videos} videos published since {formatDate(vm.data.since)}.</p>
        </>
      ) : <p className="mt-3 text-sm text-soft">No hashtag appeared in more than one recent video.</p>)}
    </Card>
  );
}

export function ToolRunner({ toolIds, renderResult }: { toolIds: string[]; renderResult?: (r: ToolResult) => React.ReactNode }) {
  const vm = useTool(toolIds);
  const { run, tool } = vm;

  const body = (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <ToolForm key={tool.id} tool={tool} form={vm.form} loading={run.loading} hasResult={!!run.result} onSubmit={vm.submit} onClear={vm.clear} />
      <section aria-label="Results" aria-busy={!!run.loading} className="min-w-0 space-y-4">
        {!vm.aiReady && (
          <ErrorNote message="AI is not configured yet. Add a free Gemini API key to start generating.">
            <Button size="sm" asChild><Link href="/settings#gemini-key">Add API key</Link></Button>
          </ErrorNote>
        )}
        {run.error && <ErrorNote message={run.error.message} onRetry={vm.regenerate}>{run.error.code === "quota" && <Button size="sm" asChild><Link href="/billing">See plans</Link></Button>}{/^(ai_quota|own_key_)/.test(run.error.code) && <Button size="sm" asChild><Link href="/settings#gemini-key">My Gemini key</Link></Button>}</ErrorNote>}
        {run.loading ? <Skeleton label="Generating" /> : run.result ? (
          <LazyMotion features={domAnimation} strict>
            <MotionConfig reducedMotion="user">
              <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="mr-auto text-lg font-semibold">Results <Badge tone="violet">AI-generated</Badge></h2>
                  <Button size="sm" onClick={vm.copyAll}><Copy aria-hidden />Copy all</Button>
                  <Button size="sm" onClick={vm.regenerate}><RefreshCw aria-hidden />Regenerate</Button>
                  <Button size="sm" variant="primary" onClick={vm.save} disabled={run.saved} loading={run.saving}>{run.saved ? <BookmarkCheck aria-hidden /> : <BookmarkPlus aria-hidden />}{run.saved ? "Saved" : "Save"}</Button>
                </div>
                {renderResult ? renderResult(run.result) : <ResultView result={run.result} />}
              </m.div>
            </MotionConfig>
          </LazyMotion>
        ) : !run.error && <Empty icon={Sparkles} title={`${tool.label} will appear here`}>{tool.description}</Empty>}
        {tool.action === "hashtags" && vm.platform === "youtube" && <LiveHashtagsCard topic={() => vm.form.getValues("topic")} />}
      </section>
    </div>
  );

  if (vm.tools.length === 1) return body;
  return (
    <Tabs.Root value={tool.id} onValueChange={vm.select}>
      <Tabs.List aria-label="Tools" className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-line bg-field p-1">
        {vm.tools.map((t) => <Tabs.Trigger key={t.id} value={t.id} className="rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap text-faint transition hover:text-ink data-[state=active]:bg-violet/25 data-[state=active]:text-ink">{t.label}</Tabs.Trigger>)}
      </Tabs.List>
      <Tabs.Content value={tool.id} tabIndex={-1}>{body}</Tabs.Content>
    </Tabs.Root>
  );
}
