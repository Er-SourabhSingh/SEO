"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { parseProfileUrl } from "@/lib/competitor-url";
import { analyzePosts } from "@/lib/seo/competitor";
import { formatResult } from "@/lib/tools/format";
import { getTool } from "@/lib/tools/registry";
import { PLATFORM_LABEL, type CompetitorProfile, type Platform, type Post, type ToolResult } from "@/lib/types";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";
import { useGenerate } from "./use-tool";

/** One post per line, optionally "text | views". */
export const parseManualPosts = (text: string): Post[] =>
  text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 100).map((line) => {
    const m = line.match(/^(.*\S)\s*\|\s*([\d,]+)$/);
    return m ? { text: m[1], views: Number(m[2].replace(/,/g, "")) } : { text: line };
  });

export function useCompetitor() {
  const { config, settings, store } = useApp();
  const generate = useGenerate();
  const [profile, setProfile] = useState<CompetitorProfile | null>(null);
  const [gaps, setGaps] = useState<ToolResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [gapLoading, setGapLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const analysis = useMemo(() => (profile ? analyzePosts(profile.posts) : null), [profile]);
  const show = (p: CompetitorProfile) => { setProfile(p); setGaps(null); setError(null); };

  return {
    services: config.services, profile, analysis, gaps, loading, gapLoading, error, niche: settings.niche,
    async lookup(url: string) {
      if (!parseProfileUrl(url)) return void setError("Enter a YouTube channel or Instagram profile link, such as youtube.com/@handle.");
      setLoading(true);
      setError(null);
      try {
        show((await api<{ profile: CompetitorProfile }>("/api/competitor", { url })).profile);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    },
    manual(platform: Platform, name: string, text: string) {
      const posts = parseManualPosts(text);
      if (!name.trim()) return void toast.error("Enter the competitor's name.");
      if (posts.length < 3) return void toast.error("Paste at least three titles or captions, one per line.");
      show({ platform, name: name.trim(), handle: "Entered by you", url: "", description: "", posts });
    },
    async findGaps(niche: string) {
      if (!profile) return;
      setGapLoading(true);
      try {
        setGaps(await generate(getTool("content-gaps")!, {
          platform: PLATFORM_LABEL[profile.platform], topic: profile.name.slice(0, 200), niche, language: settings.default_language,
          posts: profile.posts.map((p) => `- ${p.text.slice(0, 300)}`).join("\n").slice(0, 12000),
        }));
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        setGapLoading(false);
      }
    },
    saveGaps: () => profile && gaps && store.insert("projects", { title: `Content gaps: ${profile.name}`.slice(0, 200), platform: profile.platform, content_type: "Other", tool: "Competitor Research", content: formatResult(gaps), data: gaps })
      .then(() => void toast.success("Saved to your projects"), (e) => void toast.error(errorMessage(e))),
    clear: () => { setProfile(null); setGaps(null); setError(null); },
  };
}
