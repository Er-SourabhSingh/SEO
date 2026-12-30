import { PageHeader } from "@/components/ui/card";
import { SeoAnalyzerScreen } from "@/components/screens/seo-analyzer";

export const metadata = { title: "YouTube SEO Analyzer" };

export default function Page() {
  return <><PageHeader title="YouTube SEO Analyzer">Check a video&apos;s metadata before you publish.</PageHeader><SeoAnalyzerScreen /></>;
}
