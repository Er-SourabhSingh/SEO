"use client";
import { BookmarkCheck, BookmarkPlus, Check, Copy, Eraser, Gauge, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Empty, ErrorNote } from "@/components/ui/states";
import { charCount, cn, formatDate } from "@/lib/utils";
import { useSeoAnalyzer } from "@/viewmodels/use-seo-analyzer";

const tone = (pct: number) => (pct >= 75 ? { bar: "bg-good", text: "text-good", label: "Strong" } : pct >= 50 ? { bar: "bg-warn", text: "text-warn", label: "Fair" } : { bar: "bg-bad", text: "text-bad", label: "Needs work" });

export function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const t = tone(score);
  return (
    <div className={cn("relative size-36 shrink-0", t.text)} role="img" aria-label={`Estimated optimization score ${score} out of 100, ${t.label}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90"><circle cx="60" cy="60" r={r} fill="none" strokeWidth="9" className="stroke-overlay/10" /><circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} className="transition-[stroke-dashoffset] duration-700" /></svg>
      <div className="absolute inset-0 grid place-content-center text-center"><span className="text-4xl font-bold text-ink">{score}</span><span className="text-xs text-soft">{t.label}</span></div>
    </div>
  );
}

export function SeoAnalyzerScreen() {
  const vm = useSeoAnalyzer();
  const { register, formState: { errors } } = vm.form;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card>
          <form noValidate className="space-y-4" onSubmit={vm.submit}>
            <Field label="Main keyword" required error={errors.keyword?.message}>{(p) => <Input {...p} placeholder="e.g. home workout" {...register("keyword")} />}</Field>
            <Field label="Video title" required error={errors.title?.message}>{(p) => <Input {...p} {...register("title")} />}</Field>
            <Field label="Description" error={errors.description?.message}>{(p) => <Textarea {...p} className="min-h-40" {...register("description")} />}</Field>
            <Field label="Tags" help="Comma separated" error={errors.tags?.message}>{(p) => <Textarea {...p} {...register("tags")} />}</Field>
            <Field label="Hashtags" help="Leave empty to use the hashtags in the description" error={errors.hashtags?.message}>{(p) => <Input {...p} {...register("hashtags")} />}</Field>
            <div className="flex gap-3"><Button type="submit" variant="primary" className="flex-1"><Gauge aria-hidden />Analyze</Button><Button onClick={vm.clear}><Eraser aria-hidden />Clear</Button></div>
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Saved reports</h2>
          {vm.reports.error ? <ErrorNote message={vm.reports.error} onRetry={vm.reports.reload} /> : !vm.reports.rows.length ? <p className="text-sm text-faint">{vm.reports.loading ? "Loading…" : "Reports you save are listed here."}</p> : (
            <ul className="divide-y divide-line">{vm.reports.rows.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2.5">
                <span className="w-8 font-bold tabular-nums">{r.score}</span>
                <button type="button" onClick={() => vm.open(r)} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-medium hover:underline">{r.title}</span><span className="text-xs text-faint">{formatDate(r.created_at)}</span></button>
                <Button size="icon" variant="ghost" aria-label={`Delete report ${r.title}`} onClick={() => vm.remove(r.id)}><Trash2 /></Button>
              </li>))}</ul>
          )}
        </Card>
      </div>
      <section aria-label="Report" aria-live="polite" className="min-w-0 space-y-4">
        {!vm.current ? <Empty icon={Gauge} title="Your report will appear here">This check runs on your device. It needs no API key and uses no generations.</Empty> : (
          <>
            <Card className="flex flex-wrap items-center gap-6">
              <ScoreRing score={vm.current.report.score} />
              <div className="min-w-0 flex-1 basis-60">
                <h2 className="text-lg font-semibold">Estimated optimization score</h2>
                <p className="mt-1 text-sm text-soft">Based on common metadata best practices. This is not an official YouTube ranking score.</p>
                <p className="mt-2 truncate text-sm text-faint">{vm.current.input.title} · {charCount(vm.current.input.title)} characters</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" onClick={vm.copy}><Copy aria-hidden />Copy report</Button>
                  <Button size="sm" variant="primary" onClick={vm.save} disabled={vm.current.saved} loading={vm.saving}>{vm.current.saved ? <BookmarkCheck aria-hidden /> : <BookmarkPlus aria-hidden />}{vm.current.saved ? "Saved" : "Save report"}</Button>
                </div>
              </div>
            </Card>
            <Card>
              <h2 className="mb-3 font-semibold">What to improve</h2>
              {vm.current.report.recommendations.length ? <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed marker:text-faint">{vm.current.report.recommendations.map((r) => <li key={r}>{r}</li>)}</ol>
                : <p className="flex items-center gap-2 text-sm text-good"><Check className="size-4" aria-hidden />No issues found.</p>}
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              {vm.current.report.checks.map((c) => {
                const pct = (c.score / c.max) * 100;
                return (
                  <Card key={c.name}>
                    <div className="mb-2 flex items-baseline justify-between"><h3 className="font-semibold">{c.name}</h3><span className="text-sm text-soft tabular-nums">{c.score} / {c.max}</span></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-overlay/10"><div className={cn("h-full rounded-full", tone(pct).bar)} style={{ width: `${pct}%` }} /></div>
                    <ul className="mt-3 space-y-1.5 text-sm text-soft">{c.findings.map((f) => <li key={f}>{f}</li>)}</ul>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
