import { PageHeader } from "@/components/ui/card";
import { ProjectsScreen } from "@/components/screens/projects";

export const metadata = { title: "Saved Projects" };

export default function Page() {
  return <><PageHeader title="Saved Projects">Everything you have saved, ready to edit and reuse.</PageHeader><ProjectsScreen /></>;
}
