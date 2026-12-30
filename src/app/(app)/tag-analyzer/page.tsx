import { PageHeader } from "@/components/ui/card";
import { TagAnalyzerScreen } from "@/components/screens/tag-analyzer";

export const metadata = { title: "Hashtag and Tag Analyzer" };

export default function Page() {
  return <><PageHeader title="Hashtag and Tag Analyzer">Find repeats, unrelated tags and better replacements.</PageHeader><TagAnalyzerScreen /></>;
}
