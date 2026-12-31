"use client";
import { BookmarkPlus, Copy, Eraser, Plus, ScanSearch, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Field, Input, Segmented, Textarea } from "@/components/ui/form";
import { Empty } from "@/components/ui/states";
import type { TagStatus } from "@/lib/seo/tags";
import { useTagAnalyzer } from "@/viewmodels/use-tag-analyzer";

const STATUS: Record<TagStatus, { label: string; tone: "good" | "warn" | "bad" | "neutral" }> = {
  relevant: { label: "Relevant", tone: "good" }, generic: { label: "Too broad", tone: "warn" }, irrelevant: { label: "Unrelated", tone: "bad" }, spam: { label: "Spammy", tone: "bad" }, duplicate: { label: "Duplicate", tone: "neutral" },
};
const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => <div><dt className="text-xs text-faint">{label}</dt><dd className="text-xl font-bold">{value}</dd></div>;

export function TagAnalyzerScreen() {
  const vm = useTagAnalyzer();
  const { report } = vm;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <Card>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); vm.analyze(); }}>
          <div className="flex flex-wrap gap-2">
            <Segmented label="Platform" value={vm.platform} onChange={vm.setPlatform} options={[{ value: "youtube", label: "YouTube" }, { value: "instagram", label: "Instagram" }]} />
            {vm.platform === "youtube" && <Segmented label="Type" value={vm.kind} onChange={vm.setKind} options={[{ value: "hashtags", label: "Hashtags" }, { value: "tags", label: "Tags" }]} />}
          </div>
          <Field label="Topic or niche" required help="Used to judge relevance">{(p) => <Input {...p} value={vm.topic} maxLength={200} onChange={(e) => vm.setTopic(e.target.value)} placeholder="e.g. home workout for beginners" />}</Field>
          <Field label={vm.kind === "hashtags" ? "Your hashtags" : "Your tags"} required help="Separate with spaces, commas or new lines">{(p) => <Textarea {...p} className="min-h-36" value={vm.input} maxLength={5000} onChange={(e) => vm.setInput(e.target.value)} placeholder={vm.kind === "hashtags" ? "#homeworkout #fitness #beginnerworkout" : "home workout, beginner workout"} />}</Field>
          <div className="flex gap-3"><Button type="submit" variant="primary" className="flex-1"><ScanSearch aria-hidden />Analyze</Button><Button onClick={vm.clear}><Eraser aria-hidden />Clear</Button></div>
        </form>
      </Card>
      <section aria-label="Analysis" className="min-w-0 space-y-4">
        {!report ? <Empty icon={ScanSearch} title="Your analysis will appear here">This check runs on your device. Only AI suggestions use a generation.</Empty> : (
          <>
            <Card>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <Stat label="Estimated score" value={<>{report.score}<span className="text-sm font-normal text-faint"> / 100</span></>} />
                <Stat label="Broad" value={report.broad} /><Stat label="Specific" value={report.specific} /><Stat label="Duplicates" value={report.duplicates} /><Stat label="Unrelated or spammy" value={report.irrelevant} />
              </dl>
              <ul className="mt-4 list-disc space-y-1 border-t border-line pt-4 pl-5 text-sm text-soft">{report.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
              <p className="mt-3 text-xs text-faint">Relevance is judged by words shared with your topic. It does not use platform data.</p>
            </Card>
            <Card>
              <div className="mb-4 flex flex-wrap gap-2">
                <h2 className="mr-auto self-center font-semibold">Your list <span className="text-sm font-normal text-faint">{report.length} characters</span></h2>
                <Button size="sm" onClick={vm.removeFlagged}>Remove flagged</Button>
                <Button size="sm" onClick={vm.copy}><Copy aria-hidden />Copy list</Button>
                <Button size="sm" variant="primary" onClick={vm.save}><BookmarkPlus aria-hidden />Save</Button>
              </div>
              <ul className="space-y-2">
                {report.tags.map((t, i) => (
                  <li key={`${t.text}-${i}`} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <Input aria-label={`Replace ${t.text}`} defaultValue={t.text} className="h-9 min-w-0 flex-1 basis-40" onBlur={(e) => e.target.value !== t.text && vm.replace(i, e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
                    <span title={t.reason} className="flex gap-1.5"><Badge tone={STATUS[t.status].tone}>{STATUS[t.status].label}</Badge><Badge>{t.scope === "broad" ? "Broad" : "Specific"}</Badge></span>
                    <Button size="icon" variant="ghost" aria-label={`Remove ${t.text}`} onClick={() => vm.remove(i)}><X /></Button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-faint">Edit any entry to replace it.</p>
            </Card>
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Suggested replacements</h2><Button size="sm" loading={vm.suggesting} onClick={vm.suggest}>{!vm.suggesting && <Sparkles aria-hidden />}Suggest with AI</Button></div>
              {vm.ideas.length > 0 ? <ul className="mt-4 flex flex-wrap gap-2">{vm.ideas.map((t) => <li key={t}><Button size="sm" onClick={() => vm.add(t)}><Plus aria-hidden />{t}</Button></li>)}</ul>
                : <p className="mt-2 text-sm text-faint">{vm.aiReady ? "Get alternatives for your topic and add the ones you like." : "Needs an AI key. Add your free Gemini key in Settings."}</p>}
            </Card>
          </>
        )}
      </section>
    </div>
  );
}
