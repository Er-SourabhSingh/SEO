"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { analyzeTags } from "@/lib/seo/tags";
import { splitTags, toHashtag } from "@/lib/seo/text";
import { getTool } from "@/lib/tools/registry";
import { PLATFORM_LABEL, type Platform } from "@/lib/types";
import { useApp } from "./app-context";
import { copyText, errorMessage } from "./copy";
import { useAi } from "./use-own-key";
import { useGenerate } from "./use-tool";

export type TagKind = "hashtags" | "tags";

export function useTagAnalyzer() {
  const { settings, store } = useApp();
  const ai = useAi();
  const generate = useGenerate();
  const [platform, setPlatformState] = useState<Platform>(settings.default_platform);
  const [kind, setKind] = useState<TagKind>("hashtags");
  const [topic, setTopic] = useState(settings.niche);
  const [input, setInput] = useState("");
  const [list, setList] = useState<string[] | null>(null);
  const [ideas, setIdeas] = useState<string[]>([]);
  const [suggesting, setSuggesting] = useState(false);

  const report = useMemo(() => (list ? analyzeTags(list, topic, platform, kind) : null), [list, topic, platform, kind]);
  const clean = (t: string) => (kind === "hashtags" ? toHashtag(t) : t.replace(/^#+/, "").trim());
  const output = (list ?? []).join(kind === "hashtags" ? " " : ", ");

  return {
    platform, kind, topic, input, report, ideas, suggesting, aiReady: ai.ready,
    setTopic, setInput,
    setKind: (k: TagKind) => { setKind(k); setList(null); setIdeas([]); },
    // Instagram has hashtags only.
    setPlatform: (p: Platform) => { setPlatformState(p); if (p === "instagram" && kind === "tags") { setKind("hashtags"); setList(null); } setIdeas([]); },
    analyze() {
      const parsed = splitTags(input).map(clean).filter(Boolean).slice(0, 100);
      if (!topic.trim()) return void toast.error("Enter your topic so relevance can be checked.");
      if (!parsed.length) return void toast.error("Paste at least one hashtag or tag.");
      setList(parsed);
      setIdeas([]);
    },
    replace(index: number, value: string) {
      const next = clean(value);
      setList((l) => l && (next ? l.map((t, i) => (i === index ? next : t)) : l.filter((_, i) => i !== index)));
    },
    remove: (index: number) => setList((l) => l && l.filter((_, i) => i !== index)),
    add: (tag: string) => { setList((l) => [...(l ?? []), clean(tag)]); setIdeas((x) => x.filter((t) => t !== tag)); },
    removeFlagged: () => setList((l) => l && l.filter((_, i) => !["duplicate", "spam", "irrelevant"].includes(report!.tags[i].status))),
    async suggest() {
      setSuggesting(true);
      try {
        const r = await generate(getTool("tag-improve")!, { platform: PLATFORM_LABEL[platform], topic, kind, existing: output.slice(0, 2000) });
        const have = new Set((list ?? []).map((t) => t.toLowerCase()));
        setIdeas(r.sections.flatMap((s) => s.items.map((i) => i.text)).filter((t) => !have.has(t.toLowerCase())));
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        setSuggesting(false);
      }
    },
    copy: () => copyText(output, "List copied"),
    save: () => store.insert("projects", { title: `${topic} ${kind}`.slice(0, 200), platform, content_type: "Other", tool: "Tag Analyzer", content: output, data: null })
      .then(() => void toast.success("Saved to your projects"), (e) => void toast.error(errorMessage(e))),
    clear: () => { setInput(""); setList(null); setIdeas([]); },
  };
}
