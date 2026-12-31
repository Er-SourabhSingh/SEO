import Link from "next/link";
import { Logo, LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="glow grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col p-6 sm:p-10"><div className="flex items-center justify-between gap-4"><Link href="/" aria-label="RankBoost AI home"><Logo /></Link><ThemeToggle /></div><div className="m-auto w-full max-w-md py-10">{children}</div></main>
      <aside className="brand-gradient relative m-4 hidden flex-col justify-end overflow-hidden rounded-3xl p-12 lg:flex">
        <LogoMark size={420} className="absolute -top-16 -right-20 rotate-6 opacity-25" />
        <p className="relative text-4xl leading-tight font-bold">Create Better.<br />Rank Smarter.<br />Grow Faster.</p>
        <p className="relative mt-4 max-w-sm text-white/80">One toolkit for YouTube and Instagram titles, captions, hashtags and plans.</p>
      </aside>
    </div>
  );
}
