import { LIMITS } from "@/lib/limits";
import type { Platform } from "@/lib/types";
import { charCount } from "@/lib/utils";
import { containsPhrase, countPhrase, keyWords, keywordCoverage, splitTags, words } from "./text";

export type Check = { name: string; score: number; max: number; findings: string[] };
export type SeoReport = { score: number; checks: Check[]; recommendations: string[] };
export type SeoInput = { title: string; description: string; tags: string; hashtags: string; keyword: string };

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

/** Heuristic title score out of 100. An estimate, not a platform ranking signal. */
export function scoreTitle(title: string, keyword: string, platform: Platform) {
  const length = charCount(title);
  const max = platform === "youtube" ? LIMITS.youtube.title : LIMITS.instagram.captionVisible;
  const ideal = platform === "youtube" ? LIMITS.youtube.titleVisible : 80;
  let score = 0;
  score += containsPhrase(title, keyword) ? 45 : keywordCoverage(title, keyword) * 32;
  const start = words(title).slice(0, 6).join(" ");
  score += keywordCoverage(start, keyword) * 15;
  score += length > max ? 0 : length < 20 ? 10 : length <= ideal ? 25 : 14;
  if (/\p{N}/u.test(title) || /[?？]/.test(title) || /[:|–(]/.test(title)) score += 10;
  const letters = title.replace(/[^A-Za-z]/g, "");
  const shouting = letters.length > 8 && letters === letters.toUpperCase();
  if (!shouting && !/[!?]{2,}/.test(title)) score += 5;
  return clamp(score, 100);
}

export const relevanceLabel = (text: string, keyword: string) => {
  if (containsPhrase(text, keyword)) return "Exact match";
  const c = keywordCoverage(text, keyword);
  return c >= 0.99 ? "All words" : c > 0 ? "Partial" : "Not present";
};

export function analyzeYouTube(input: SeoInput): SeoReport {
  const { title, description, keyword } = input;
  const tags = splitTags(input.tags);
  const hashtags = splitTags(input.hashtags || (description.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? []).join(" "));
  const rec: string[] = [];
  const checks: Check[] = [];
  const add = (name: string, max: number, score: number, findings: string[]) => checks.push({ name, max, score: clamp(score, max), findings });

  // Keyword placement
  {
    const f: string[] = [];
    let s = 0;
    const opening = description.slice(0, 200);
    if (containsPhrase(title, keyword)) { s += 10; f.push("Main keyword is in the title."); }
    else { s += keywordCoverage(title, keyword) * 6; f.push("The exact main keyword is not in the title."); rec.push(`Add "${keyword}" to the title, close to the start.`); }
    if (containsPhrase(opening, keyword)) { s += 8; f.push("Main keyword is in the first 200 characters of the description."); }
    else { s += keywordCoverage(opening, keyword) * 4; f.push("Main keyword is missing from the description opening."); rec.push(`Mention "${keyword}" in the first two lines of the description.`); }
    if (tags.some((t) => containsPhrase(t, keyword))) { s += 4; f.push("Main keyword is in the tags."); }
    else { f.push("Main keyword is not in the tags."); rec.push(`Add "${keyword}" as the first tag.`); }
    add("Keyword placement", 22, s, f);
  }
  // Title relevance
  {
    const f: string[] = [];
    const n = charCount(title);
    f.push(`Title is ${n} characters (limit ${LIMITS.youtube.title}).`);
    if (n > LIMITS.youtube.title) rec.push(`Shorten the title by ${n - LIMITS.youtube.title} characters. YouTube will reject it.`);
    else if (n > LIMITS.youtube.titleVisible) rec.push("Put the important words first: long titles are cut off in search results.");
    else if (n < 20) rec.push("Make the title more specific. Very short titles rarely explain the benefit.");
    const letters = title.replace(/[^A-Za-z]/g, "");
    if (letters.length > 8 && letters === letters.toUpperCase()) { f.push("Title is in all capitals."); rec.push("Use normal capitalisation in the title."); }
    add("Title relevance", 20, (scoreTitle(title, keyword, "youtube") / 100) * 20, f);
  }
  // Description quality
  {
    const n = charCount(description);
    const f = [`Description is ${n} characters (limit ${LIMITS.youtube.description}).`];
    let s = n === 0 ? 0 : n < 100 ? 4 : n < 250 ? 9 : 13;
    if (n > LIMITS.youtube.description) { s = 4; rec.push("Shorten the description to 5,000 characters or fewer."); }
    else if (n < 250) rec.push("Write at least two or three sentences describing what the viewer will learn or see.");
    if (/subscribe|comment|like|link|follow|सब्सक्राइब|लाइक|कमेंट/i.test(description)) { s += 4; f.push("Contains a call to action."); }
    else if (n) { f.push("No call to action found."); rec.push("Add one clear call to action, such as subscribing or commenting."); }
    if (/\b\d{1,2}:\d{2}\b/.test(description)) { s += 3; f.push("Contains timestamps."); }
    else if (n) rec.push("If the video has distinct parts, add chapters starting at 0:00.");
    add("Description quality", 20, s, f);
  }
  // Keyword consistency
  {
    const f: string[] = [];
    const used = countPhrase(description, keyword);
    const total = words(description).length;
    const density = total ? (used * words(keyword).length) / total : 0;
    let s = used >= 1 ? 6 : 0;
    f.push(`Main keyword appears ${used} time${used === 1 ? "" : "s"} in the description.`);
    if (density > 0.06 && used > 3) { s = 1; f.push("The keyword is repeated too often."); rec.push("Remove some repeats of the main keyword. It reads as keyword stuffing."); }
    const titleTerms = new Set(keyWords(title));
    const shared = [...titleTerms].filter((w) => words(description).includes(w)).length;
    const overlap = titleTerms.size ? shared / titleTerms.size : 0;
    s += overlap * 8;
    f.push(`${Math.round(overlap * 100)}% of the title's key words also appear in the description.`);
    if (overlap < 0.4 && total) rec.push("Use more of the title's key words naturally in the description.");
    add("Keyword consistency", 14, s, f);
  }
  // Readability
  {
    const sentences = description.split(/[.!?।\n]+/).filter((x) => words(x).length > 2);
    const avg = sentences.length ? sentences.reduce((a, x) => a + words(x).length, 0) / sentences.length : 0;
    const f = [sentences.length ? `Average sentence length is ${avg.toFixed(0)} words.` : "No full sentences to measure."];
    let s = !sentences.length ? 0 : avg <= 20 ? 8 : avg <= 28 ? 5 : 2;
    if (avg > 20) rec.push("Break long sentences into shorter ones.");
    if (description.includes("\n")) s += 4;
    else if (charCount(description) > 200) { f.push("Description is one block of text."); rec.push("Split the description into short paragraphs."); }
    else if (sentences.length) s += 2;
    add("Readability", 12, s, f);
  }
  // Completeness
  {
    const f: string[] = [];
    const len = tags.join(",").length;
    let s = (title ? 2 : 0) + (description ? 2 : 0);
    f.push(`${tags.length} tags, ${len} of ${LIMITS.youtube.tags} characters.`);
    if (len > LIMITS.youtube.tags) rec.push("Remove some tags: the total is over 500 characters.");
    else if (tags.length >= 5) s += 4;
    else { s += tags.length * 0.8; rec.push("Add at least five relevant tags, including common misspellings."); }
    f.push(`${hashtags.length} hashtags.`);
    if (hashtags.length > LIMITS.youtube.hashtags) { rec.push(`Use ${LIMITS.youtube.hashtags} hashtags or fewer. YouTube may ignore all of them above that.`); }
    else if (hashtags.length) s += 4;
    else rec.push("Add two or three specific hashtags.");
    add("Metadata completeness", 12, s, f);
  }

  return { score: checks.reduce((a, c) => a + c.score, 0), checks, recommendations: rec };
}
