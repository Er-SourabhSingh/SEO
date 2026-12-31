import "server-only";
import type { CompetitorProfile } from "@/lib/types";
import { env } from "./env";
import { AppError } from "./errors";

const YT = "https://www.googleapis.com/youtube/v3";
const IG = "https://graph.facebook.com/v26.0";
const num = (v: unknown) => (v === undefined || v === null || Number.isNaN(Number(v)) ? undefined : Number(v));

/* eslint-disable @typescript-eslint/no-explicit-any -- third-party API payloads */
async function getJson(url: string, name: string, headers: Record<string, string>): Promise<any> {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000), cache: "no-store" }).catch(() => {
    throw new AppError(502, `Could not reach ${name}. Try again.`, "platform_unreachable");
  });
  const data: any = await res.json().catch(() => ({}));
  if (res.ok) return data;
  console.error(`[${name}] ${res.status}`, String(data?.error?.message ?? "").slice(0, 200));
  const reason = data?.error?.errors?.[0]?.reason;
  if (reason === "quotaExceeded") throw new AppError(429, "The YouTube API daily quota is used up. It resets at midnight Pacific time.", "platform_quota");
  if (data?.error?.code === 110 || data?.error?.error_subcode === 2207013)
    throw new AppError(404, "No public Business or Creator account has that username. Personal and private accounts are not available.", "not_found");
  throw new AppError(502, `${name} rejected the request. The app owner needs to check its credentials.`, "platform_error");
}

export const youtubeGet = (path: string, params: Record<string, string>) => {
  const key = env("YOUTUBE_API_KEY");
  if (!key) throw new AppError(503, "The YouTube Data API key is not configured.", "youtube_not_configured");
  return getJson(`${YT}/${path}?${new URLSearchParams(params)}`, "YouTube", { "X-Goog-Api-Key": key });
};

export async function fetchYouTubeChannel(ref: { id?: string; handle?: string }): Promise<CompetitorProfile> {
  const data = await youtubeGet("channels", { part: "snippet,statistics,contentDetails", ...(ref.id ? { id: ref.id } : { forHandle: `@${ref.handle}` }) });
  const ch = data.items?.[0];
  if (!ch) throw new AppError(404, "No YouTube channel found. Use the channel's @handle or /channel/ link.", "not_found");
  const uploads = ch.contentDetails?.relatedPlaylists?.uploads;
  let videos: any[] = [];
  if (uploads && Number(ch.statistics?.videoCount) > 0) {
    const list = await youtubeGet("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: "30" });
    const ids = (list.items ?? []).map((i: any) => i.contentDetails.videoId).join(",");
    if (ids) videos = (await youtubeGet("videos", { part: "snippet,statistics", id: ids })).items ?? [];
  }
  return {
    platform: "youtube",
    name: ch.snippet.title,
    handle: ch.snippet.customUrl ?? ch.id,
    url: `https://www.youtube.com/channel/${ch.id}`,
    description: ch.snippet.description ?? "",
    followers: ch.statistics.hiddenSubscriberCount ? undefined : num(ch.statistics.subscriberCount),
    postCount: num(ch.statistics.videoCount),
    totalViews: num(ch.statistics.viewCount),
    posts: videos.map((v) => ({
      text: v.snippet.title, tags: v.snippet.tags ?? [], publishedAt: v.snippet.publishedAt,
      views: num(v.statistics?.viewCount), likes: num(v.statistics?.likeCount), comments: num(v.statistics?.commentCount),
    })),
  };
}

export async function fetchInstagramProfile(username: string): Promise<CompetitorProfile> {
  const token = env("INSTAGRAM_ACCESS_TOKEN");
  const account = env("INSTAGRAM_BUSINESS_ACCOUNT_ID");
  if (!token || !account) throw new AppError(503, "Instagram API credentials are not configured.", "instagram_not_configured");
  const fields = `business_discovery.username(${username}){username,name,biography,followers_count,media_count,media.limit(30){caption,like_count,comments_count,timestamp}}`;
  const data = await getJson(`${IG}/${encodeURIComponent(account)}?${new URLSearchParams({ fields })}`, "Instagram", { Authorization: `Bearer ${token}` });
  const p = data.business_discovery;
  return {
    platform: "instagram", name: p.name || p.username, handle: `@${p.username}`, url: `https://www.instagram.com/${p.username}/`,
    description: p.biography ?? "", followers: num(p.followers_count), postCount: num(p.media_count),
    posts: (p.media?.data ?? []).filter((m: any) => m.caption).map((m: any) => ({
      text: m.caption, likes: num(m.like_count), comments: num(m.comments_count), publishedAt: m.timestamp, tags: m.caption.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? [],
    })),
  };
}
