import { PageHeader } from "@/components/ui/card";
import { KeywordsScreen } from "@/components/screens/keywords";

export const metadata = { title: "Keyword Research" };

export default function Page() {
  return <><PageHeader title="Keyword Research">Keyword ideas grouped by type, topic and intent. All results are AI suggestions, not measured search data.</PageHeader><KeywordsScreen /></>;
}
