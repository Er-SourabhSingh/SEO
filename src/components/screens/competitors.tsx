"use client";
import { BookmarkPlus, ExternalLink, Search, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { PlatformTag } from "@/components/brand/platform";
import { ResultView } from "@/components/tools/result-view";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Segmented, Textarea } from "@/components/ui/form";
import { Empty, ErrorNote } from "@/components/ui/states";
import type { Platform } from "@/lib/types";
import { compactNumber } from "@/lib/utils";
import { useCompetitor } from "@/viewmodels/use-competitor";

const Stat = ({ label, value }: { label: string; value?: number | string }) => <div><dt className="text-xs text-faint">{label}</dt><dd className="text-lg font-bold">{value === undefined ? "Not available" : typeof value === "number" ? compactNumber(value) : value}</dd></div>;

export function CompetitorsScreen() {
  const vm = useCompetitor();
  const [mode, setMode] = useState<"link" | "manual">("link");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [name, setName] = useState("");
  const [posts, setPosts] = useState("");
  const [niche, setNiche] = useState(vm.niche);
  const { profile, analysis } = vm;
  const missing = [!vm.services.youtube && "YouTube", !vm.services.instagram && "Instagram"].filter(Boolean).join(" and ");

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <Segmented label="Source" value={mode} onChange={setMode} options={[{ value: "link", label: "Profile link" }, { value: "manual", label: "Enter manually" }]} />
        {mode === "link" ? (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void vm.lookup(url); }}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input aria-label="Channel or profile link" value={url} onChange={(e) => setUrl(e.target.value)} maxLength={300} placeholder="youtube.com/@channel or instagram.com/username" />
              <Button type="submit" variant="primary" loading={vm.loading}>{!vm.loading && <Search aria-hidden />}Analyze</Button>
            </div>
            {missing && <p className="text-sm text-warn">{missing} lookups need API credentials. Use manual entry, or add them in API Configuration.</p>}
            <p className="text-xs text-faint">Uses official APIs only. Instagram returns data for public Business and Creator accounts. Personal and private accounts are not available.</p>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); vm.manual(platform, name, posts); }}>
            <Segmented label="Platform" value={platform} onChange={setPlatform} options={[{ value: "youtube", label: "YouTube" }, { value: "instagram", label: "Instagram" }]} />
            <Field label="Competitor name" required>{(p) => <Input {...p} value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />}</Field>
            <Field label="Titles or captions, one per line" required help="Optional: add views after a bar, e.g. My video title | 12500">{(p) => <Textarea {...p} className="min-h-40" value={posts} maxLength={20000} onChange={(e) => setPosts(e.target.value)} />}</Field>
            <Button type="submit" variant="primary"><Search aria-hidden />Analyze</Button>
          </form>
        )}
        {vm.error && <ErrorNote message={vm.error}><Button size="sm" onClick={() => setMode("manual")}>Enter manually</Button></ErrorNote>}
      </Card>

      {!profile || !analysis ? !vm.loading && <Empty icon={Users} title="No competitor loaded">See topics, title patterns, engagement and gaps you can fill.</Empty> : (
        <>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><h2 className="text-xl font-bold">{profile.name}</h2><p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-faint"><PlatformTag platform={profile.platform} />{profile.handle}{profile.url && <a href={profile.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-soft hover:underline">Open <ExternalLink className="size-3" aria-hidden /></a>}</p></div>
              <Button size="sm" onClick={vm.clear}>Clear</Button>
            </div>
            {profile.description && <p className="mt-3 line-clamp-3 text-sm text-soft">{profile.description}</p>}
            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Stat label={profile.platform === "youtube" ? "Subscribers" : "Followers"} value={profile.followers} /><Stat label="Posts" value={profile.postCount ?? profile.posts.length} />
              <Stat label="Average views" value={analysis.averageViews} /><Stat label="Average likes" value={analysis.averageLikes} />
              <Stat label="Average comments" value={analysis.averageComments} /><Stat label="Posts per week" value={analysis.postsPerWeek?.toFixed(1)} />
              <Stat label="With a number" value={`${analysis.withNumbers}%`} /><Stat label="With a question" value={`${analysis.withQuestions}%`} />
            </dl>
            <p className="mt-4 text-xs text-faint">Averages cover the {profile.posts.length} posts loaded. Average length is {analysis.averageLength} characters.</p>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card><h3 className="mb-3 font-semibold">Repeated topics</h3>{analysis.topics.length ? <ul className="flex flex-wrap gap-2">{analysis.topics.map((t) => <li key={t.term} className="rounded-lg bg-overlay/6 px-3 py-1.5 text-sm">{t.term} <span className="text-xs text-faint">{t.count} posts</span></li>)}</ul> : <p className="text-sm text-faint">No word appears in more than one post.</p>}
              {analysis.tags.length > 0 && <><h3 className="mt-5 mb-3 font-semibold">Repeated tags</h3><ul className="flex flex-wrap gap-2">{analysis.tags.map((t) => <li key={t.term} className="rounded-lg bg-overlay/6 px-3 py-1.5 text-sm">{t.term} <span className="text-xs text-faint">{t.count}</span></li>)}</ul></>}
            </Card>
            <Card><h3 className="mb-3 font-semibold">Best performing posts</h3>{analysis.best.length ? <ol className="divide-y divide-line">{analysis.best.map((p, i) => <li key={i} className="flex gap-3 py-2.5 text-sm first:pt-0"><span className="line-clamp-2 min-w-0 flex-1">{p.text}</span><span className="shrink-0 text-faint tabular-nums">{p.views !== undefined ? `${compactNumber(p.views)} views` : `${compactNumber((p.likes ?? 0) + (p.comments ?? 0))} interactions`}</span></li>)}</ol> : <p className="text-sm text-faint">No engagement numbers were supplied.</p>}</Card>
          </div>
          <Card>
            <h3 className="font-semibold">Content gaps</h3><p className="mb-4 text-sm text-faint">AI compares these posts with your niche to suggest themes, keywords and gaps.</p>
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); void vm.findGaps(niche); }}><Input aria-label="Your niche" placeholder="Your niche" value={niche} maxLength={200} onChange={(e) => setNiche(e.target.value)} /><Button type="submit" variant="primary" loading={vm.gapLoading} disabled={!profile.posts.length}>{!vm.gapLoading && <Sparkles aria-hidden />}Find gaps</Button></form>
          </Card>
          {vm.gaps && <><div className="flex justify-end"><Button size="sm" variant="primary" onClick={vm.saveGaps}><BookmarkPlus aria-hidden />Save gaps</Button></div><ResultView result={vm.gaps} /></>}
        </>
      )}
    </div>
  );
}
