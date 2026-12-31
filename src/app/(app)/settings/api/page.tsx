import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/card";
import { ApiConfigScreen } from "@/components/screens/api-config";
import { canSeeConfig } from "@/lib/server/auth";

const allowed = async () => canSeeConfig((await headers()).get("host"));

// The title would otherwise reveal the hidden page.
export const generateMetadata = async () => ({ title: (await allowed()) ? "API Configuration" : "Page not found" });

export default async function Page() {
  if (!(await allowed())) notFound();
  return <><PageHeader title="API Configuration">Connect the services that power RankBoost AI.</PageHeader><ApiConfigScreen /></>;
}
