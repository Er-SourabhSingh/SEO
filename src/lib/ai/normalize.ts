import { z } from "zod";
import { LIMITS } from "@/lib/limits";
import { relevanceLabel, scoreTitle } from "@/lib/seo/analyzer";
import { splitTags, toHashtag } from "@/lib/seo/text";
import type { Platform, ResultItem, ResultSection, ToolResult } from "@/lib/types";

const item = z.union([
  z.string().transform((text): ResultItem => ({ text })),
  z.object({ text: z.string(), meta: z.record(z.string(), z.unknown()).nullish() }).transform(({ text, meta }): ResultItem => ({
    text,
    meta: meta ? Object.fromEntries(Object.entries(meta).filter(([, v]) => v != null && v !== "").map(([k, v]) => [k.slice(0, 40), String(v).slice(0, 300)])) : undefined,
  })),
]);
const output = z.object({
  sections: z.array(z.object({ title: z.string(), items: z.array(item) })).min(1),
  notes: z.array(z.string()).nullish(),
});

export function parseModelJson(raw: string) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON in the model output");
  return output.parse(JSON.parse(raw.slice(start, end + 1)));
}

/** "#home workout" is one hashtag written with a space, while "#home #workout" is two. */
const hashtagsIn = (text: string) =>
  ((text.match(/#/g)?.length ?? 0) > 1 ? splitTags(text) : text.split(/[,\n]+/)).map((t) => toHashtag(t.replaceAll("_", " ")));

const dedupe = (seen: Set<string>) => (i: ResultItem) => {
  const key = i.text.toLowerCase();
  if (!i.text || seen.has(key)) return false;
  seen.add(key);
  return true;
};

/** Applies platform rules in code. Counts, scores and limits never come from the model. */
export function normalize(raw: string, action: string, platform: Platform, values: Record<string, string | undefined>): ToolResult {
  const parsed = parseModelJson(raw);
  const notes = [...(parsed.notes ?? [])].slice(0, 3);
  const keyword = values.keyword ?? values.topic ?? "";
  const seen = new Set<string>();

  const sections = parsed.sections
    // No live trend source feeds the model, so a "trending" group cannot be verified.
    .filter((s) => !/trend/i.test(s.title))
    .map((s) => ({ ...s, title: s.title.replaceAll("_", " ").trim() }))
    .map((s): ResultSection => {
      const base = s.items.map((i) => ({ ...i, text: i.text.trim() })).filter((i) => i.text);
      const isHashtags = action === "hashtags" || /hashtag/i.test(s.title) || (action === "tagImprove" && values.kind === "hashtags");
      if (isHashtags) {
        const cap = platform === "instagram" && (s.title === "Recommended set" || action === "reel") ? LIMITS.instagram.hashtags : Infinity;
        // The recommended set repeats in its category on purpose, so it is not deduplicated against them.
        const scope = s.title === "Recommended set" ? new Set<string>() : seen;
        const items = base.flatMap((i) => hashtagsIn(i.text)).map((text) => ({ text })).filter(dedupe(scope));
        return { title: s.title, kind: "tags", items: items.slice(0, cap) };
      }
      if (action === "tags" || action === "tagImprove")
        return { title: s.title, kind: "tags", items: base.flatMap((i) => i.text.split(",")).map((t) => ({ text: t.replace(/^[\s#]+/, "").trim() })).filter(dedupe(seen)) };
      if (/keywords/i.test(s.title) && action !== "keywords") return { title: s.title, kind: "tags", items: base.map(({ text }) => ({ text })) };

      if (action === "titles")
        return {
          title: s.title, kind: "list", limit: platform === "youtube" ? LIMITS.youtube.title : undefined,
          items: base.slice(0, 10).map((i) => ({
            text: i.text,
            meta: { "Est. score": `${scoreTitle(i.text, keyword, platform)}/100`, Keyword: relevanceLabel(i.text, keyword), ...i.meta },
          })),
        };
      const limit =
        action === "description" && /description/i.test(s.title) ? LIMITS.youtube.description
        : action === "bio" && /bio/i.test(s.title) ? LIMITS.instagram.bio
        : /caption/i.test(s.title) ? LIMITS.instagram.caption
        : action === "shorts" && /title/i.test(s.title) ? LIMITS.youtube.title
        : undefined;
      return { title: s.title, kind: base.length === 1 ? "text" : "list", items: base, limit };
    })
    .filter((s) => s.items.length);

  if (!sections.length) throw new Error("The model returned no usable content");

  if (action === "titles") notes.push("Scores are estimates based on keyword use, length and clarity. They are not YouTube or Instagram ranking scores.");
  if (action === "tags") {
    const total = sections.flatMap((s) => s.items.map((i) => i.text)).join(",").length;
    notes.push(`All tags together: ${total} of ${LIMITS.youtube.tags} characters${total > LIMITS.youtube.tags ? ". Remove some before pasting" : ""}.`);
  }
  if (action === "hashtags") {
    notes.push("Hashtags are AI suggestions, not trending data.");
    notes.push(platform === "instagram" ? "Instagram allows up to 5 hashtags on a post or Reel. Use the recommended set or pick your own 5." : "Use 15 or fewer on YouTube. The first three show with your title.");
  }
  if (action === "keywords") notes.push("AI-generated suggestions. Difficulty and competition are AI estimates, not measured search data.");
  if (action === "ideas") notes.push("There is no trending category because no verified trend source is connected.");
  return { sections, notes };
}
