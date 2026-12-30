export type Platform = "youtube" | "instagram";
export const PLATFORM_LABEL: Record<Platform, string> = { youtube: "YouTube", instagram: "Instagram" };

export type ResultItem = { text: string; meta?: Record<string, string> };
export type ResultSection = {
  title: string;
  kind: "list" | "text" | "tags";
  items: ResultItem[];
  /** Per-item character limit. */
  limit?: number;
  /** Combined character limit across the section. */
  totalLimit?: number;
};
export type ToolResult = { sections: ResultSection[]; notes: string[] };

export type Usage = { plan: string; used: number; limit: number; projects?: number; projectLimit?: number; demo?: boolean };

export type Post = { text: string; views?: number; likes?: number; comments?: number; publishedAt?: string; tags?: string[] };
export type CompetitorProfile = {
  platform: Platform;
  name: string;
  handle: string;
  url: string;
  description: string;
  followers?: number;
  postCount?: number;
  totalViews?: number;
  posts: Post[];
};
