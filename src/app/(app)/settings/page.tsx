import { PageHeader } from "@/components/ui/card";
import { SettingsScreen } from "@/components/screens/settings";

export const metadata = { title: "Settings" };

export default function Page() {
  return <><PageHeader title="Settings">Your profile and the defaults used in every tool.</PageHeader><SettingsScreen /></>;
}
