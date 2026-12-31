import { afterEach, describe, expect, it, vi } from "vitest";
import { activeProvider, complete } from "@/lib/ai/provider";
import { fetchInstagramProfile, fetchYouTubeChannel } from "@/lib/server/platforms";

// External services are replaced with responses in their documented format.
type Call = { url: string; init: RequestInit };
function mockFetch(...replies: [status: number, body: unknown][]) {
  const calls: Call[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), init });
    const [status, body] = replies[Math.min(calls.length, replies.length) - 1];
    return new Response(JSON.stringify(body), { status });
  });
  return calls;
}
const ask = { system: "sys", messages: [{ role: "user" as const, content: "hi" }], json: true };
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("AI providers", () => {
  it("chooses a provider from the keys that exist", () => {
    expect(activeProvider()).toBeNull();
    vi.stubEnv("OPENAI_API_KEY", "k");
    expect(activeProvider()).toBe("openai");
    vi.stubEnv("GEMINI_API_KEY", "k");
    expect(activeProvider()).toBe("gemini");
    vi.stubEnv("AI_PROVIDER", "openai");
    expect(activeProvider()).toBe("openai");
  });
  it("talks to OpenAI, including images and custom addresses", async () => {
    vi.stubEnv("OPENAI_API_KEY", "k");
    vi.stubEnv("OPENAI_BASE_URL", "http://localhost:11434/v1");
    const calls = mockFetch([200, { choices: [{ message: { content: "{}" } }] }]);
    expect(await complete({ ...ask, image: "data:image/png;base64,AAAA" })).toBe("{}");
    expect(calls[0].url).toBe("http://localhost:11434/v1/chat/completions");
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.messages[1].content[1]).toEqual({ type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } });
    expect(body.response_format).toEqual({ type: "json_object" });
  });
  it("explains provider errors and uses the second free Gemini model", async () => {
    vi.stubEnv("GEMINI_API_KEY", "k");
    const calls = mockFetch([429, { error: { message: "quota" } }], [200, { candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: "ok" }] } }] }]);
    expect(await complete(ask)).toBe("ok");
    expect(calls.map((c) => c.url.match(/models\/(.+):/)![1])).toEqual(["gemini-3.8-flash", "gemini-3.5-flash-lite"]);
    const busy = mockFetch([503, {}], [503, {}], [200, { candidates: [{ content: { parts: [{ text: "later" }] } }] }]);
    expect(await complete(ask)).toBe("later");
    expect(busy).toHaveLength(3);
    mockFetch([401, { error: { message: "bad" } }]);
    await expect(complete(ask)).rejects.toThrow(/rejected the API key/);
    mockFetch([200, { candidates: [] }]);
    await expect(complete(ask)).rejects.toThrow(/empty answer/);
  });
});

describe("R-COMP-1 platform lookups", () => {
  it("reads a YouTube channel", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "secret");
    const calls = mockFetch(
      [200, { items: [{ id: "UC1", snippet: { title: "Fit", customUrl: "@fit" }, statistics: { subscriberCount: "1500", videoCount: "2", viewCount: "9" }, contentDetails: { relatedPlaylists: { uploads: "UU1" } } }] }],
      [200, { items: [{ contentDetails: { videoId: "v1" } }] }],
      [200, { items: [{ snippet: { title: "Video", publishedAt: "2026-01-01T00:00:00Z" }, statistics: { viewCount: "100" } }] }]);
    const p = await fetchYouTubeChannel({ handle: "fit" });
    expect(p).toMatchObject({ name: "Fit", followers: 1500, posts: [{ text: "Video", views: 100, tags: [] }] });
    expect(p.posts[0].likes).toBeUndefined();
    expect(calls.every((c) => !c.url.includes("secret"))).toBe(true);
    mockFetch([200, {}]);
    await expect(fetchYouTubeChannel({ handle: "none" })).rejects.toThrow(/No YouTube channel found/);
  });
  it("reads an Instagram business profile", async () => {
    vi.stubEnv("INSTAGRAM_ACCESS_TOKEN", "secret");
    vi.stubEnv("INSTAGRAM_BUSINESS_ACCOUNT_ID", "17");
    const calls = mockFetch([200, { business_discovery: { username: "nasa", followers_count: 5, media_count: 1, media: { data: [{ caption: "Hi #space", like_count: 3, timestamp: "2026-01-01T00:00:00+0000" }, { like_count: 1 }] } } }]);
    expect(await fetchInstagramProfile("nasa")).toMatchObject({ handle: "@nasa", followers: 5, posts: [{ text: "Hi #space", likes: 3, tags: ["#space"] }] });
    expect(calls[0].url).not.toContain("secret");
  });
});
