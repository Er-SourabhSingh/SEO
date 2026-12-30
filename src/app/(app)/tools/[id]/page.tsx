import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolRunner } from "@/components/tools/tool-runner";
import { PageHeader } from "@/components/ui/card";

const PAGES: Record<string, { tool: string; title: string; text: string }> = {
  titles: { tool: "titles", title: "AI Title Generator", text: "Ten scored variations for YouTube or Instagram." },
  description: { tool: "description", title: "Description Generator", text: "A complete YouTube description with summary, call to action and links." },
  hashtags: { tool: "hashtags", title: "Hashtag Generator", text: "Relevant hashtags, grouped by how specific they are." },
  tags: { tool: "tags", title: "Tag Generator", text: "YouTube tags that fit the 500-character limit." },
  captions: { tool: "captions", title: "Caption Generator", text: "Instagram captions in several lengths and styles." },
  bio: { tool: "ig-bio", title: "Bio Optimizer", text: "Five Instagram bios within 150 characters." },
  hooks: { tool: "hooks", title: "Hook Generator", text: "Opening lines for the first three seconds." },
  ideas: { tool: "ideas", title: "Content Ideas Generator", text: "Thirty ideas for your niche." },
};
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: PAGES[(await params).id]?.title ?? "Page not found" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const page = Object.hasOwn(PAGES, id) ? PAGES[id] : null;
  if (!page) notFound();
  return <><PageHeader title={page.title}>{page.text}</PageHeader><ToolRunner key={id} toolIds={[page.tool]} /></>;
}
