import { z } from "zod";
import { requireAccess } from "@/lib/server/auth";
import { readJson, route } from "@/lib/server/errors";
import { youtubeGet } from "@/lib/server/platforms";

/** Hashtags found in the most-viewed videos published in the last 14 days for a topic. */
export const POST = route(async (req) => {
  await requireAccess(req, 5);
  const { topic } = z.object({ topic: z.string().trim().min(1).max(200) }).parse(await readJson(req));
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const search = await youtubeGet("search", { part: "id", type: "video", order: "viewCount", maxResults: "50", q: topic, publishedAfter: since });
  const ids = (search.items ?? []).map((i: { id: { videoId: string } }) => i.id.videoId).join(",");
  const videos: { snippet: { title: string; description: string } }[] = ids ? (await youtubeGet("videos", { part: "snippet", id: ids })).items ?? [] : [];
  const counts = new Map<string, number>();
  for (const v of videos)
    for (const tag of new Set(`${v.snippet.title} ${v.snippet.description}`.toLowerCase().match(/#[\p{L}\p{M}\p{N}_]{2,40}/gu) ?? []))
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const hashtags = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([tag, count]) => ({ tag, count }));
  return { hashtags, videos: videos.length, since };
});
