import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoadingScreen, LogoMark } from "@/components/brand/logo";
import { AppShell } from "@/components/layout/app-shell";
import { canSeeConfig, currentUser } from "@/lib/server/auth";
import { publicConfig } from "@/lib/server/public-config";
import { AppProvider } from "@/viewmodels/app-context";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const config = publicConfig();
  if (config.mode === "setup") return (
    <main className="glow grid min-h-dvh place-content-center justify-items-center px-6 text-center">
      <LogoMark size={64} /><h1 className="mt-6 text-2xl font-bold">Setup is not finished</h1>
      <p className="mt-2 max-w-md text-soft">Add the Supabase URL and anonymous key to the server environment, then restart. README.md has the steps.</p>
    </main>
  );
  const user = config.mode === "supabase" ? await currentUser() : null;
  if (config.mode === "supabase" && !user) redirect("/login");
  const canConfigure = await canSeeConfig((await headers()).get("host"), user);
  return <AppProvider canConfigure={canConfigure} config={config} user={user ? { id: user.id, email: user.email ?? "" } : null} loading={<LoadingScreen />}><AppShell>{children}</AppShell></AppProvider>;
}
