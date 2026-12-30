"use client";
import { ArrowRight, Bot, Gauge, Hash, Lightbulb, MessageSquareText, Search, Type, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { PlatformIcon, PlatformTag } from "@/components/brand/platform";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { ErrorNote, Skeleton } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";
import { useDashboard } from "@/viewmodels/use-dashboard";

const ActivityChart = dynamic(() => import("./activity-chart"), { ssr: false, loading: () => <div className="h-60 animate-pulse rounded-xl bg-white/5" /> });

const QUICK = [
  { href: "/tools/titles", label: "Write titles", icon: Type }, { href: "/tools/captions", label: "Write captions", icon: MessageSquareText },
  { href: "/tools/hashtags", label: "Find hashtags", icon: Hash }, { href: "/keywords", label: "Research keywords", icon: Search },
  { href: "/tools/hooks", label: "Write hooks", icon: Zap }, { href: "/tools/ideas", label: "Get ideas", icon: Lightbulb },
  { href: "/seo-analyzer", label: "Check SEO", icon: Gauge }, { href: "/assistant", label: "Ask the assistant", icon: Bot },
];
const STUDIOS = [
  { platform: "youtube" as const, href: "/youtube", title: "YouTube SEO Studio", text: "Titles, descriptions, tags, hashtags and Shorts from one brief." },
  { platform: "instagram" as const, href: "/instagram", title: "Instagram SEO Studio", text: "Captions, Reels, bio, alt text and a month of ideas." },
];

export function DashboardScreen() {
  const { data, error, reload, activity, split, usage, name } = useDashboard();
  const total = split.youtube + split.instagram;
  const share = total ? Math.round((split.youtube / total) * 100) : 0;
  return (
    <>
      <PageHeader title={`Welcome back, ${name}`} actions={<Button variant="primary" asChild><Link href="/youtube">Create content <ArrowRight aria-hidden /></Link></Button>}>Pick a tool, or continue where you left off.</PageHeader>
      {error && <div className="mb-6"><ErrorNote message={error} onRetry={reload} /></div>}
      <div className="grid gap-4 md:grid-cols-2">
        {STUDIOS.map((s) => (
          <Link key={s.href} href={s.href} className="glass group flex items-center gap-4 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-violet/60">
            <PlatformIcon platform={s.platform} className="size-12 rounded-xl" />
            <span className="min-w-0 flex-1"><span className="block font-semibold">{s.title}</span><span className="block text-sm text-soft">{s.text}</span></span>
            <ArrowRight className="size-5 shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
          </Link>
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {QUICK.map(({ href, label, icon: Icon }) => <li key={href}><Link href={href} className="glass flex h-full flex-col gap-3 rounded-2xl p-4 text-sm font-medium transition hover:-translate-y-0.5 hover:border-violet/60"><Icon className="size-5 text-[#b79bff]" aria-hidden />{label}</Link></li>)}
      </ul>

      {!data ? !error && <div className="mt-6"><Skeleton rows={3} /></div> : (
        <>
          <Card className="mt-6">
            <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {([["Content generated", data.generated], ["Saved projects", data.saved], ["Calendar entries", data.planned], ["SEO reports", data.reports]] as const).map(([k, v]) => <div key={k}><dt className="text-sm text-faint">{k}</dt><dd className="mt-1 text-3xl font-bold">{v.toLocaleString("en")}</dd></div>)}
            </dl>
            {usage && <p className="mt-5 border-t border-line pt-4 text-sm text-soft">{usage.used} of {usage.limit} AI generations used {usage.demo ? "today" : "this month"}.</p>}
          </Card>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Your generations, last 14 days</h2><div className="flex gap-4"><PlatformTag platform="youtube" /><PlatformTag platform="instagram" /></div></div>
              {activity.some((d) => d.youtube + d.instagram) ? <ActivityChart data={activity} /> : <p className="grid h-60 place-items-center text-center text-sm text-faint">Generate something and your activity will show here.</p>}
            </Card>
            <Card>
              <h2 className="mb-4 font-semibold">Platform distribution</h2>
              {total ? (
                <>
                  <div className="flex h-4 gap-0.5 overflow-hidden rounded-md" role="img" aria-label={`YouTube ${share}%, Instagram ${100 - share}%`}>{split.youtube > 0 && <span className="bg-youtube" style={{ width: `${share}%` }} />}{split.instagram > 0 && <span className="flex-1 bg-instagram" />}</div>
                  <dl className="mt-5 space-y-3">{(["youtube", "instagram"] as const).map((p) => <div key={p} className="flex items-center justify-between"><dt><PlatformTag platform={p} /></dt><dd className="font-semibold tabular-nums">{split[p]} <span className="text-sm font-normal text-faint">({p === "youtube" ? share : 100 - share}%)</span></dd></div>)}</dl>
                  <p className="mt-5 text-xs text-faint">Based on your {total === 500 ? "latest 500" : total} generation{total === 1 ? "" : "s"}.</p>
                </>
              ) : <p className="text-sm text-faint">No generations yet.</p>}
            </Card>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-2 font-semibold">Recent activity</h2>
              {data.history.length ? <ul className="divide-y divide-line">{data.history.slice(0, 6).map((g) => <li key={g.id} className="flex items-center gap-3 py-2.5"><PlatformIcon platform={g.platform} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{g.title}</span><span className="text-xs text-faint">{g.tool}</span></span><span className="text-xs text-faint">{formatDate(g.created_at)}</span></li>)}</ul> : <p className="text-sm text-faint">Nothing generated yet.</p>}
            </Card>
            <Card>
              <div className="mb-2 flex justify-between"><h2 className="font-semibold">Recent SEO reports</h2><Link href="/seo-analyzer" className="text-sm text-soft hover:underline">Open analyzer</Link></div>
              {data.recentReports.length ? <ul className="divide-y divide-line">{data.recentReports.map((r) => <li key={r.id} className="flex items-center gap-3 py-2.5"><span className="w-14 text-sm"><b>{r.score}</b><span className="text-faint">/100</span></span><span className="min-w-0 flex-1 truncate text-sm">{r.title}</span><span className="text-xs text-faint">{formatDate(r.created_at)}</span></li>)}</ul> : <p className="text-sm text-faint">Saved reports from the SEO Analyzer appear here.</p>}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
