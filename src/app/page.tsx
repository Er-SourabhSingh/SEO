import { AlignLeft, ArrowRight, Bot, CalendarDays, Gauge, Hash, Image as ImageIcon, Languages, Lightbulb, MessageSquareText, Search, ShieldCheck, Tags, Type, UserRound, Users, Video, Zap } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PlatformIcon } from "@/components/brand/platform";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { PricingCards } from "@/components/marketing/pricing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import analyzerShot from "../../public/screenshots/analyzer.webp";
import calendarShot from "../../public/screenshots/calendar.webp";
import dashboardShot from "../../public/screenshots/dashboard.webp";
import analyzerDark from "../../public/screenshots/analyzer-dark.webp";
import calendarDark from "../../public/screenshots/calendar-dark.webp";
import dashboardDark from "../../public/screenshots/dashboard-dark.webp";

const FEATURES = [
  { icon: Search, title: "Keyword research", text: "Suggestions, questions and long-tail ideas, grouped by topic and intent." },
  { icon: Gauge, title: "SEO analyzer", text: "A clear score and a list of fixes before you publish." },
  { icon: Users, title: "Competitor research", text: "Topics, patterns and gaps from public channels, through official APIs." },
  { icon: CalendarDays, title: "Content calendar", text: "Plan by month or week and drag posts between days." },
  { icon: Bot, title: "Chat assistant", text: "Ask for rewrites and strategy, with YouTube or Instagram context." },
  { icon: Languages, title: "English, Hindi, Hinglish", text: "Natural output in the language your audience speaks, and many others." },
];
const YOUTUBE = [[Type, "10 titles with length, keyword and intent"], [AlignLeft, "Complete descriptions with your chapters and links"], [Tags, "Grouped tags within the 500-character limit"], [Hash, "Broad, niche and specific hashtags"], [Video, "Shorts titles, hooks and pinned comments"]] as const;
const INSTAGRAM = [[MessageSquareText, "Short, long, engaging and searchable captions"], [Hash, "The best 5 hashtags, plus alternatives"], [Zap, "Reel hooks, on-screen text and cover ideas"], [UserRound, "Five bios within 150 characters"], [ImageIcon, "Alt text from a description or image"], [Lightbulb, "30 content ideas at a time"]] as const;
const STEPS = [["Describe your content", "Enter the topic, main keyword, audience and language."], ["Generate and compare", "Get several options with character counts and estimated scores."], ["Save and schedule", "Keep the best ones and place them on your calendar."]] as const;
const FAQ = [
  ["Is it free?", "Yes. The Free plan includes every tool, with a monthly generation limit. Paid plans are not on sale yet."],
  ["Will this guarantee more views?", "No tool can. RankBoost AI helps you write clear, searchable metadata. Results depend on your content and audience."],
  ["Do you show search volume or trending data?", "Only when it comes from a real source. AI estimates are always labelled as estimates."],
  ["Do you need my YouTube or Instagram password?", "No. You never connect your accounts, and nothing is posted for you."],
  ["Which languages work?", "English, Hindi, Hinglish and any other language the AI model supports."],
] as const;
const NAV = [["#features", "Features"], ["#youtube", "YouTube"], ["#instagram", "Instagram"], ["#pricing", "Pricing"], ["#faq", "FAQ"]] as const;

const H2 = ({ children, text }: { children: React.ReactNode; text?: string }) => <div className="mb-10 max-w-2xl"><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{children}</h2>{text && <p className="mt-3 text-lg text-soft">{text}</p>}</div>;
/** Shows the screenshot that matches the theme. The hidden one is lazy, so it is not downloaded. */
const Shot = ({ light, dark, alt, sizes, className }: { light: StaticImageData; dark: StaticImageData; alt: string; sizes: string; className?: string }) => (
  <div className={cn("overflow-hidden rounded-2xl border border-line shadow-2xl shadow-violet/20", className)}>
    <Image src={light} alt={alt} sizes={sizes} className="h-auto w-full dark:hidden" />
    <Image src={dark} alt={alt} sizes={sizes} className="hidden h-auto w-full dark:block" />
  </div>
);

export default function Landing() {
  return (
    <div className="glow overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="RankBoost AI home"><Logo className="max-sm:text-base" /></Link>
          <nav aria-label="Sections" className="hidden gap-7 text-sm font-medium text-soft lg:flex">{NAV.map(([h, l]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}</nav>
          <div className="flex items-center gap-2"><ThemeToggle className="max-sm:hidden" /><Button size="sm" variant="ghost" className="max-sm:hidden" asChild><Link href="/login">Log in</Link></Button><Button size="sm" variant="primary" asChild><Link href="/register">Start Free</Link></Button></div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24">
          <div className="animate-rise max-w-4xl">
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl lg:text-7xl">Grow Your YouTube & Instagram With <span className="brand-text">Smarter AI SEO</span></h1>
            <p className="mt-6 max-w-2xl text-lg text-soft sm:text-xl">Generate powerful titles, captions, hashtags, keywords, and content strategies with one AI-powered creator toolkit.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Button size="lg" variant="primary" asChild><Link href="/register">Start Free <ArrowRight aria-hidden /></Link></Button><Button size="lg" asChild><a href="#features">Explore Features</a></Button></div>
          </div>
          <div className="animate-rise mt-14 [animation-delay:.12s]"><Shot light={dashboardShot} dark={dashboardDark} alt="RankBoost AI dashboard with studios, quick actions and activity chart" sizes="(max-width: 1280px) 100vw, 1232px" /><p className="mt-3 text-center text-xs text-faint">The real dashboard, shown with sample data.</p></div>
        </section>

        <section aria-label="Supported platforms" className="border-y border-line bg-overlay/2"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-14 gap-y-5 px-6 py-8 text-lg font-semibold"><span className="flex items-center gap-3"><PlatformIcon platform="youtube" className="size-9" />YouTube and Shorts</span><span className="flex items-center gap-3"><PlatformIcon platform="instagram" className="size-9" />Instagram and Reels</span></div></section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6">
          <H2 text="Research, write, check and plan without switching apps.">Everything between the idea and the upload</H2>
          <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-violet/15 text-accent"><Icon className="size-6" aria-hidden /></span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-soft">{text}</p></div></div>)}</div>
        </section>

        <section id="youtube" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[2fr_3fr]">
          <div><PlatformIcon platform="youtube" className="mb-5 size-12 rounded-xl" /><h2 className="text-3xl font-bold tracking-tight">YouTube SEO tools</h2><p className="mt-3 text-soft">Fill in one brief. Get every field YouTube asks for.</p><ul className="mt-6 space-y-3.5">{YOUTUBE.map(([Icon, t]) => <li key={t} className="flex gap-3"><Icon className="mt-0.5 size-5 shrink-0 text-youtube" aria-hidden />{t}</li>)}</ul></div>
          <Shot light={analyzerShot} dark={analyzerDark} alt="YouTube SEO Analyzer showing an estimated score and recommendations" sizes="(max-width: 1024px) 100vw, 740px" />
        </section>
        <section id="instagram" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[3fr_2fr]">
          <Shot light={calendarShot} dark={calendarDark} alt="Content calendar with planned YouTube and Instagram posts" sizes="(max-width: 1024px) 100vw, 740px" className="max-lg:order-2" />
          <div><PlatformIcon platform="instagram" className="mb-5 size-12 rounded-xl" /><h2 className="text-3xl font-bold tracking-tight">Instagram SEO tools</h2><p className="mt-3 text-soft">Captions people read and keywords people search, planned on one calendar.</p><ul className="mt-6 space-y-3.5">{INSTAGRAM.map(([Icon, t]) => <li key={t} className="flex gap-3"><Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />{t}</li>)}</ul></div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6"><H2>How it works</H2><ol className="grid gap-8 md:grid-cols-3">{STEPS.map(([t, d], i) => <li key={t} className="border-t border-line pt-6"><span className="brand-text text-4xl font-bold">{i + 1}</span><h3 className="mt-3 text-lg font-semibold">{t}</h3><p className="mt-1 text-soft">{d}</p></li>)}</ol></section>

        <section className="border-y border-line bg-overlay/2"><div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2"><H2 text="Many SEO tools show numbers they cannot support. This one tells you what it knows.">Honest by design</H2><ul className="space-y-6">{[["Limits are checked for you", "Character counts and hashtag caps follow each platform's current rules."], ["Estimates are labelled", "No invented search volume, fake trends or official-looking scores."], ["Your work stays yours", "Saved projects are visible only to your account."]].map(([t, d]) => <li key={t} className="flex gap-4"><ShieldCheck className="size-6 shrink-0 text-good" aria-hidden /><div><h3 className="font-semibold">{t}</h3><p className="text-soft">{d}</p></div></li>)}</ul></div></section>

        <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6"><H2 text="Start on Free. Paid plans are planned and cannot be bought yet.">Pricing</H2><PricingCards action={(p) => p.id === "free" ? <Button variant="primary" className="w-full" asChild><Link href="/register">Start Free</Link></Button> : <p className="py-3 text-center text-sm text-faint">Not on sale yet</p>} /></section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-24 sm:px-6"><H2>Questions</H2><div className="divide-y divide-line border-y border-line">{FAQ.map(([q, a]) => <details key={q}><summary className="py-5 text-lg font-medium">{q}</summary><p className="pb-5 text-soft">{a}</p></details>)}</div></section>
      </main>

      <footer className="border-t border-line"><div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-8 px-4 py-12 sm:px-6"><div><Logo /><p className="mt-3 text-sm text-faint">Create Better. Rank Smarter. Grow Faster.</p></div><nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-soft">{NAV.map(([h, l]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}<Link href="/login" className="hover:text-ink">Log in</Link></nav><ThemeToggle /><p className="w-full text-xs text-faint">RankBoost AI is an independent tool. It is not affiliated with or endorsed by YouTube, Google, Instagram or Meta.</p></div></footer>
    </div>
  );
}
