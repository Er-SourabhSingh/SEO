import { PageHeader } from "@/components/ui/card";
import { CompetitorsScreen } from "@/components/screens/competitors";

export const metadata = { title: "Competitor Research" };

export default function Page() {
  return <><PageHeader title="Competitor Research">Study what a public channel or profile posts and where you can stand out.</PageHeader><CompetitorsScreen /></>;
}
