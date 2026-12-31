import { describe, expect, it } from "vitest";
import { normalize } from "@/lib/ai/normalize";
import { parseProfileUrl } from "@/lib/competitor-url";
import { PLANS } from "@/lib/plans";
import { safePath } from "@/lib/safe-path";
import { analyzeYouTube, scoreTitle } from "@/lib/seo/analyzer";
import { analyzePosts } from "@/lib/seo/competitor";
import { analyzeTags } from "@/lib/seo/tags";
import { containsPhrase, countPhrase, splitTags, toHashtag } from "@/lib/seo/text";
import { copyAllText } from "@/lib/tools/format";
import { buildSchema, getTool, TOOLS } from "@/lib/tools/registry";

describe("text helpers", () => {
  it("handles Hindi words with vowel signs", () => {
    expect(containsPhrase("घर पर व्यायाम कैसे करें", "घर पर व्यायाम")).toBe(true);
    expect(toHashtag("घर का खाना")).toBe("#घरकाखाना");
  });
  it("matches whole words only", () => {
    expect(containsPhrase("Smart home tour", "art")).toBe(false);
    expect(countPhrase("home workout home workout", "home workout")).toBe(2);
  });
  it("splits every common tag format", () => {
    expect(splitTags("#a #b\n#c,#d")).toEqual(["#a", "#b", "#c", "#d"]);
    expect(splitTags("home workout, gym tips")).toEqual(["home workout", "gym tips"]);
    expect(splitTags("#one#two")).toEqual(["#one", "#two"]);
    expect(splitTags("  ")).toEqual([]);
  });
});

describe("R-SEO-1 analyzer", () => {
  const good = {
    keyword: "home workout", title: "10-Minute Home Workout for Beginners (No Equipment)",
    description: "This home workout for beginners takes 10 minutes and needs no equipment.\n\nFollow along with five simple moves. Each one trains your whole body. Rest when you need to and repeat the circuit twice.\n\n0:00 Intro\n1:00 Squats\n\nSubscribe for a new workout every week. Tell me in the comments how it went!",
    tags: "home workout, beginner workout, no equipment workout, 10 minute workout, full body workout", hashtags: "#homeworkout #beginnerfitness",
  };
  it("separates strong from weak metadata and stays within 0-100", () => {
    const strong = analyzeYouTube(good).score;
    const weak = analyzeYouTube({ keyword: "home workout", title: "VIDEO", description: "", tags: "", hashtags: "" }).score;
    expect(strong).toBeGreaterThan(80);
    expect(weak).toBeLessThan(25);
    expect(analyzeYouTube(good).checks.reduce((a, c) => a + c.max, 0)).toBe(100);
  });
  it("flags stuffing and over-long titles", () => {
    const r = analyzeYouTube({ ...good, title: "home workout ".repeat(12), description: "home workout ".repeat(30) }).recommendations.join(" ");
    expect(r).toMatch(/stuffing/);
    expect(r).toMatch(/Shorten the title/);
  });
  it("scores titles that contain the keyword higher", () => {
    expect(scoreTitle("Home Workout: 5 Easy Moves", "home workout", "youtube")).toBeGreaterThan(scoreTitle("Five easy moves to try", "home workout", "youtube"));
  });
});

describe("R-HT-1 tag analyzer", () => {
  it("classifies each kind of hashtag", () => {
    const r = analyzeTags("#HomeWorkout #homeworkout #love #follow4follow #carRepair", "home workout", "instagram", "hashtags");
    expect(r.tags.map((t) => t.status)).toEqual(["relevant", "duplicate", "generic", "spam", "irrelevant"]);
  });
  it("warns above the Instagram limit of 5", () => {
    const r = analyzeTags("#workout1 #workout2 #workout3 #workout4 #workout5 #workout6", "workout", "instagram", "hashtags");
    expect(r.suggestions.join(" ")).toMatch(/limits posts and Reels to 5/);
  });
});

describe("AI output normalisation", () => {
  const json = (sections: unknown) => "```json\n" + JSON.stringify({ sections }) + "\n```";
  it("computes title facts in code", () => {
    const r = normalize(json([{ title: "Titles", items: [{ text: "Home workout in 10 minutes", meta: { "Search intent": "How-to" } }] }]), "titles", "youtube", { keyword: "home workout" });
    expect(r.sections[0].items[0].meta).toMatchObject({ Keyword: "Exact match", "Search intent": "How-to" });
    expect(r.sections[0].limit).toBe(100);
  });
  it("caps the Instagram recommended set at 5 and drops trending claims", () => {
    const r = normalize(json([{ title: "Recommended set", items: ["#a1", "#b1", "#c1", "#d1", "#e1", "#f1"] }, { title: "Trending hashtags", items: ["#x"] }, { title: "Broad", items: ["a1", "g 1", "G1"] }]), "hashtags", "instagram", {});
    expect(r.sections.map((s) => s.title)).toEqual(["Recommended set", "Broad"]);
    expect(r.sections[0].items).toHaveLength(5);
    expect(r.sections[1].items.map((i) => i.text)).toEqual(["#a1", "#g1"]);
  });
  it("keeps a hashtag written with spaces or underscores in one piece", () => {
    const r = normalize(json([{ title: "Content_based", items: ["#home workout", "#10_minute_workout", "#a1 #b1"] }]), "hashtags", "instagram", {});
    expect(r.sections[0]).toMatchObject({ title: "Content based", items: [{ text: "#homeworkout" }, { text: "#10minuteworkout" }, { text: "#a1" }, { text: "#b1" }] });
  });
  it("rejects output it cannot read", () => {
    expect(() => normalize("sorry", "titles", "youtube", {})).toThrow();
    expect(() => normalize('{"sections":[]}', "titles", "youtube", {})).toThrow();
  });
  it("copies tags as one comma-separated list", () => {
    const r = normalize(json([{ title: "Primary tags", items: ["home workout", "#gym"] }, { title: "Niche tags", items: ["hiit"] }]), "tags", "youtube", {});
    expect(copyAllText(r)).toBe("home workout, gym, hiit");
  });
});

describe("input validation", () => {
  it("requires topic and keyword, and rejects unknown options", () => {
    const s = buildSchema(getTool("titles")!);
    const ok = { platform: "YouTube", topic: "x", keyword: "y", language: "Klingon", tone: "Friendly", contentType: "Vlogs" };
    expect(s.safeParse(ok).success).toBe(true);
    expect(s.safeParse({ ...ok, topic: " " }).success).toBe(false);
    expect(s.safeParse({ ...ok, tone: "Evil" }).success).toBe(false);
  });
  it("needs an image or a description for alt text", () => {
    const s = buildSchema(getTool("ig-alt")!);
    expect(s.safeParse({ language: "English" }).success).toBe(false);
    expect(s.safeParse({ language: "English", image: "data:image/png;base64,AAAA" }).success).toBe(true);
    expect(s.safeParse({ language: "English", image: "data:text/html;base64,AAAA" }).success).toBe(false);
  });
  it("has unique tool ids", () => expect(new Set(TOOLS.map((t) => t.id)).size).toBe(TOOLS.length));
});

describe("links", () => {
  it("reads only official profile addresses", () => {
    expect(parseProfileUrl("youtube.com/@MrBeast")).toEqual({ platform: "youtube", handle: "MrBeast" });
    expect(parseProfileUrl("https://www.instagram.com/nasa/?hl=en")).toEqual({ platform: "instagram", handle: "nasa" });
    for (const bad of ["https://evil.com/@x", "https://youtube.com.evil.com/@abc", "instagram.com/p/abc", "http://127.0.0.1/", "youtube.com/watch?v=1", ""]) expect(parseProfileUrl(bad)).toBeNull();
  });
  it("blocks open redirects", () => {
    expect(safePath("/projects")).toBe("/projects");
    for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "", null]) expect(safePath(bad)).toBe("/dashboard");
  });
});

it("measures competitor posts", () => {
  const r = analyzePosts([
    { text: "5 home workout tips", views: 100, publishedAt: "2026-01-01" }, { text: "Best home workout?", views: 300, publishedAt: "2026-01-08" }, { text: "Meal prep", publishedAt: "2026-01-15" }]);
  expect(r.averageViews).toBe(200);
  expect(r.postsPerWeek).toBeCloseTo(1);
  expect(r.topics[0]).toEqual({ term: "home workout", count: 2 });
  expect(r.best[0].views).toBe(300);
});

it("plans have limits", () => expect(PLANS.map((p) => p.generations)).toEqual([300, 2000, 10000]));
