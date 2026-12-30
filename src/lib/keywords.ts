import type { Platform, ToolResult } from "@/lib/types";

/**
 * Contract for keyword sources. The AI source is the only one shipped. To add a
 * provider with measured data, implement this on the server, set `measured` to
 * true, and select it in /api/generate for the `keywords` action.
 */
export interface KeywordProvider {
  id: string;
  /** True only when numbers come from a real data source. */
  measured: boolean;
  research(input: { platform: Platform; values: Record<string, string | undefined> }): Promise<ToolResult>;
}
