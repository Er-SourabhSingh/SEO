import { LIMITS } from "@/lib/limits";
import type { Platform } from "@/lib/types";
import { keyWords, splitTags, words } from "./text";

const BROAD = new Set(
  "love instagood viral fyp foryou foryoupage explore explorepage trending reels reel reelsinstagram instagram insta youtube shorts youtubeshorts shortsfeed video videos photo photography fashion beautiful happy cute art nature travel style music food fitness gaming motivation life lifestyle business education fun funny comedy tech india usa world photooftheday picoftheday follow like gym workout vlog tutorial entertainment".split(" "),
);
const SPAM = /(follow4follow|followforfollow|f4f|like4like|likeforlike|l4l|followme|followback|sub4sub|gainfollowers|spam|tagsforlikes|likeforfollow)/i;

export type TagStatus = "relevant" | "generic" | "irrelevant" | "spam" | "duplicate";
export type TagInfo = { text: string; status: TagStatus; scope: "broad" | "specific"; reason: string };
export type TagReport = {
  tags: TagInfo[];
  score: number;
  broad: number;
  specific: number;
  duplicates: number;
  irrelevant: number;
  length: number;
  suggestions: string[];
};

const compact = (t: string) => words(t.replace(/^#/, "").replace(/([\p{Ll}])([\p{Lu}])/gu, "$1 $2")).join("");

export function analyzeTags(input: string | string[], topic: string, platform: Platform, kind: "hashtags" | "tags"): TagReport {
  const list = Array.isArray(input) ? input : splitTags(input);
  const topicWords = keyWords(topic);
  // Light stemming so "workouts" matches "workout" and "training" matches "train".
  const stems = topicWords.map((w) => (w.length > 5 ? w.replace(/(ing|es|s)$/, "") : w));
  const seen = new Set<string>();

  const tags = list.map((text): TagInfo => {
    const key = compact(text);
    const matches = stems.some((s) => (s.length >= 3 ? key.includes(s) : key === s || words(text.replace("#", "")).includes(s)));
    const scope = BROAD.has(key) || key.length <= 5 ? "broad" : "specific";
    let status: TagStatus;
    let reason: string;
    if (seen.has(key)) [status, reason] = ["duplicate", "Already in the list."];
    else if (SPAM.test(key)) [status, reason] = ["spam", "Engagement-bait tag. It attracts the wrong audience."];
    else if (matches) [status, reason] = ["relevant", "Matches your topic."];
    else if (BROAD.has(key)) [status, reason] = ["generic", "Very broad. It does not describe this content."];
    else [status, reason] = ["irrelevant", "No word in common with your topic. Keep it only if it is a synonym."];
    seen.add(key);
    return { text, status, scope, reason };
  });

  const count = (s: TagStatus) => tags.filter((t) => t.status === s).length;
  const n = tags.length || 1;
  const broad = tags.filter((t) => t.scope === "broad").length;
  const duplicates = count("duplicate");
  const irrelevant = count("irrelevant") + count("spam");
  const length = list.join(",").length;
  const suggestions: string[] = [];
  let score = (count("relevant") / n) * 70 + (1 - duplicates / n) * 10 + (1 - count("spam") / n) * 10 + (broad / n <= 0.4 ? 10 : 3);

  if (duplicates) suggestions.push(`Remove ${duplicates} duplicate${duplicates > 1 ? "s" : ""}.`);
  if (count("spam")) suggestions.push("Remove engagement-bait tags.");
  if (broad / n > 0.4) suggestions.push("Swap some broad tags for ones that name your exact topic or audience.");
  if (count("irrelevant")) suggestions.push("Check the tags marked as unrelated. Replace any that are not synonyms of your topic.");
  if (kind === "hashtags" && tags.length > LIMITS[platform].hashtags) {
    score -= 15;
    suggestions.push(platform === "instagram" ? "Keep your best 5. Instagram limits posts and Reels to 5 hashtags." : "Keep 15 or fewer. YouTube may ignore all hashtags above that.");
  }
  if (kind === "tags" && length > LIMITS.youtube.tags) {
    score -= 15;
    suggestions.push("Shorten the list: YouTube allows 500 characters of tags in total.");
  }
  if (!suggestions.length) suggestions.push("This list is focused and free of repeats.");

  return { tags, score: tags.length ? Math.max(0, Math.min(100, Math.round(score))) : 0, broad, specific: tags.length - broad, duplicates, irrelevant, length, suggestions };
}
