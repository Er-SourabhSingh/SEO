import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="glow grid min-h-dvh place-content-center justify-items-center px-6 text-center">
      <LogoMark size={64} />
      <p className="brand-text mt-8 text-8xl font-bold tracking-tighter">404</p>
      <h1 className="mt-3 text-2xl font-bold">This page does not rank anywhere</h1>
      <p className="mt-2 max-w-md text-soft">The address is wrong or the page has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Button variant="primary" asChild><Link href="/dashboard">Go to dashboard</Link></Button><Button asChild><Link href="/">Home page</Link></Button></div>
    </main>
  );
}
