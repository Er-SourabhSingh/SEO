import type { Platform } from "@/lib/types";

export type ProfileRef = { platform: Platform; id?: string; handle?: string };

/** Extracts an identifier only. The URL itself is never fetched. */
export function parseProfileUrl(input: string): ProfileRef | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean).map((p) => {
    try { return decodeURIComponent(p); } catch { return p; }
  });
  if (host === "youtube.com") {
    if (parts[0] === "channel" && /^UC[\w-]{22}$/.test(parts[1] ?? "")) return { platform: "youtube", id: parts[1] };
    const handle = parts[0]?.startsWith("@") ? parts[0].slice(1) : ["c", "user"].includes(parts[0]) ? parts[1] : undefined;
    return handle && /^[\p{L}\p{M}\p{N}._·-]{3,30}$/u.test(handle) ? { platform: "youtube", handle } : null;
  }
  if (host === "instagram.com" && /^[A-Za-z0-9._]{1,30}$/.test(parts[0] ?? "") && !["p", "reel", "reels", "explore", "stories", "accounts"].includes(parts[0]))
    return { platform: "instagram", handle: parts[0] };
  return null;
}
