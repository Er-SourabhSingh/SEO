import { PageHeader } from "@/components/ui/card";
import { ApiConfigScreen } from "@/components/screens/api-config";

export const metadata = { title: "API Configuration" };

export default function Page() {
  return <><PageHeader title="API Configuration">Connect the services that power RankBoost AI.</PageHeader><ApiConfigScreen /></>;
}
