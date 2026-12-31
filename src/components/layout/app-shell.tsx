"use client";
import * as D from "@radix-ui/react-dialog";
import { LogOut, Menu, PanelLeft, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useApp } from "@/viewmodels/app-context";
import { useSignOut } from "@/viewmodels/use-account";
import { NAV } from "./nav";
import { ThemeToggle } from "./theme-toggle";

const KEY = "rankboost:sidebar";
const subscribe = (cb: () => void) => { window.addEventListener(KEY, cb); return () => window.removeEventListener(KEY, cb); };
const isCollapsed = () => localStorage.getItem(KEY) === "1";

function NavLinks({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const { canConfigure } = useApp();
  return (
    <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV.map((g) => (
        <div key={g.title}>
          {collapsed ? <div className="mx-2 mb-2 border-t border-line" /> : <p className="mb-1.5 px-3 text-xs font-semibold text-faint">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.filter((i) => canConfigure || !i.ownerOnly).map(({ href, label, icon: Icon }) => {
              const active = path === href;
              return (
                <li key={href}>
                  <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}
                    className={cn("flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition", collapsed && "justify-center", active ? "bg-violet/20 text-ink" : "text-soft hover:bg-overlay/6 hover:text-ink")}>
                    <Icon className={cn("size-4.5 shrink-0", active && "text-accent")} aria-hidden />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Account({ collapsed }: { collapsed?: boolean }) {
  const { usage, user, config } = useApp();
  const signOut = useSignOut();
  return (
    <div className="space-y-3 border-t border-line p-4">
      {usage && !collapsed && (
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-soft"><span>{usage.demo ? "Today" : "This month"}</span><span className="tabular-nums">{usage.used} / {usage.limit}</span></div>
          <div role="progressbar" aria-label="AI generations used" aria-valuenow={usage.used} aria-valuemin={0} aria-valuemax={usage.limit} className="h-1.5 overflow-hidden rounded-full bg-overlay/10">
            <div className="brand-gradient h-full rounded-full" style={{ width: `${Math.min(100, (usage.used / usage.limit) * 100)}%` }} />
          </div>
        </div>
      )}
      <ThemeToggle vertical={collapsed} className={collapsed ? "mx-auto" : "w-full"} />
      {config.mode === "supabase" && (
        <div className="flex items-center justify-between gap-2">
          {!collapsed && <span className="truncate text-xs text-faint">{user?.email}</span>}
          <Button variant="ghost" size="icon" aria-label="Log out" title="Log out" onClick={signOut}><LogOut /></Button>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { config } = useApp();
  const [open, setOpen] = useState(false);
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false);
  const toggle = () => { localStorage.setItem(KEY, collapsed ? "0" : "1"); window.dispatchEvent(new Event(KEY)); };

  return (
    <div className="glow flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-lg bg-violet px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-bg/80 transition-[width] lg:flex", collapsed ? "w-20" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-line px-4", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && <Link href="/dashboard" aria-label="RankBoost AI dashboard"><Logo className="text-base" /></Link>}
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <LogoMark size={28} /> : <PanelLeft />}</Button>
        </div>
        <NavLinks collapsed={collapsed} />
        <Account collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur lg:hidden">
          <Link href="/dashboard" aria-label="RankBoost AI dashboard"><Logo className="text-base" /></Link>
          <D.Root open={open} onOpenChange={setOpen}>
            <D.Trigger asChild><Button variant="ghost" size="icon" aria-label="Open menu"><Menu className="size-5!" /></Button></D.Trigger>
            <D.Portal>
              <D.Overlay className="fixed inset-0 z-40 bg-black/55" />
              <D.Content aria-describedby={undefined} className="animate-drawer fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-line bg-bg">
                <div className="flex h-16 items-center justify-between border-b border-line px-4">
                  <D.Title><Logo className="text-base" /></D.Title>
                  <D.Close asChild><Button variant="ghost" size="icon" aria-label="Close menu"><X /></Button></D.Close>
                </div>
                <NavLinks onNavigate={() => setOpen(false)} />
                <Account />
              </D.Content>
            </D.Portal>
          </D.Root>
        </header>
        {config.mode === "demo" && (
          <p className="border-b border-warn/20 bg-warn/10 px-4 py-2 text-center text-xs text-warn sm:text-sm">
            Demo mode: no account, and your work is saved only in this browser. <Link href="/settings/api" className="font-semibold underline">Connect Supabase</Link> to enable accounts.
          </p>
        )}
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
