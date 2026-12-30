import type { Post } from "@/lib/types";
import { charCount } from "@/lib/utils";
import { topTerms } from "./text";

const average = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined);
const present = (v: (number | undefined)[]) => v.filter((x): x is number => x !== undefined);

/** Patterns measured directly from the supplied posts. */
export function analyzePosts(posts: Post[]) {
  const texts = posts.map((p) => p.text);
  const share = (re: RegExp) => (texts.length ? Math.round((texts.filter((t) => re.test(t)).length / texts.length) * 100) : 0);
  const reach = (p: Post) => p.views ?? (p.likes ?? 0) + (p.comments ?? 0);
  const ranked = [...posts].filter((p) => reach(p) > 0).sort((a, b) => reach(b) - reach(a));
  const dates = posts.flatMap((p) => (p.publishedAt ? [new Date(p.publishedAt).getTime()] : [])).sort((a, b) => a - b);
  const span = dates.length > 1 ? (dates[dates.length - 1] - dates[0]) / 864e5 : 0;
  return {
    averageLength: Math.round(average(texts.map(charCount)) ?? 0),
    withNumbers: share(/\p{N}/u),
    withQuestions: share(/[?？]/),
    averageViews: average(present(posts.map((p) => p.views))),
    averageLikes: average(present(posts.map((p) => p.likes))),
    averageComments: average(present(posts.map((p) => p.comments))),
    postsPerWeek: span >= 1 ? ((dates.length - 1) / span) * 7 : undefined,
    topics: topTerms(texts),
    tags: topTerms(posts.map((p) => (p.tags ?? []).join(" ")), 10),
    best: ranked.slice(0, 5),
  };
}
