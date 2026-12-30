import { PageHeader } from "@/components/ui/card";
import { ToolRunner } from "@/components/tools/tool-runner";

export const metadata = { title: "YouTube SEO Studio" };

export default function Page() {
  return <><PageHeader title="YouTube SEO Studio">Fill in one brief, then generate each part of your video&apos;s metadata.</PageHeader><ToolRunner toolIds={["yt-titles", "yt-description", "yt-tags", "yt-hashtags", "yt-shorts"]} /></>;
}
