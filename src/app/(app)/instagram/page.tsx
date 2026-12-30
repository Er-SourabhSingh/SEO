import { PageHeader } from "@/components/ui/card";
import { ToolRunner } from "@/components/tools/tool-runner";

export const metadata = { title: "Instagram SEO Studio" };

export default function Page() {
  return <><PageHeader title="Instagram SEO Studio">One brief for captions, hashtags, Reels, bio, alt text and ideas.</PageHeader><ToolRunner toolIds={["ig-captions", "ig-hashtags", "ig-reel", "ig-bio", "ig-alt", "ig-ideas"]} /></>;
}
