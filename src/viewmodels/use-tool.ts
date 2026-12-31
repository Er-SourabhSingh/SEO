"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { copyAllText, formatResult } from "@/lib/tools/format";
import { buildSchema, getTool, platformOf, type Tool } from "@/lib/tools/registry";
import type { Settings } from "@/lib/data/store";
import { PLATFORM_LABEL, type ToolResult, type Usage } from "@/lib/types";
import { useApp } from "./app-context";
import { copyText, errorMessage } from "./copy";
import { useAi } from "./use-own-key";

export type Values = Record<string, string>;
type Run = { result?: ToolResult; values?: Values; loading?: boolean; saved?: boolean; saving?: boolean; error?: { message: string; code: string } };

function defaults(tools: Tool[], s: Settings): Values {
  const v: Values = {};
  for (const f of tools.flatMap((t) => t.fields)) v[f.name] ??= f.type === "select" ? f.options![0] : "";
  if ("language" in v) v.language = s.default_language;
  if ("niche" in v) v.niche = s.niche;
  if ("audience" in v) v.audience = s.audience;
  if ("platform" in v) v.platform = PLATFORM_LABEL[s.default_platform];
  return v;
}

/** Request, history logging and usage tracking shared by every AI feature. */
export function useGenerate() {
  const { store, setUsage } = useApp();
  const ai = useAi();
  return async (tool: Tool, values: Values) => {
    const known = Object.fromEntries(tool.fields.map((f) => [f.name, values[f.name] ?? ""]));
    if (!known.image) delete known.image;
    const { result, usage } = await ai.call<{ result: ToolResult; usage: Usage }>("/api/generate", { tool: tool.id, values: known });
    setUsage(usage);
    const platform = platformOf(tool, values);
    const title = (values.topic || tool.label).slice(0, 200);
    const { image, ...input } = known;
    const log = store.insert("generated_content", { title, platform, tool: tool.label, input: image ? { ...input, image: "(uploaded)" } : input, output: result });
    const keyword = tool.action === "keywords" ? store.insert("keyword_history", { keyword: title, platform, source: "ai", results: result }) : null;
    // History is a convenience. Losing an entry must not hide a finished result.
    await Promise.all([log, keyword]).catch((e) => toast.warning(`Result not added to history: ${errorMessage(e)}`));
    return result;
  };
}

export function useTool(toolIds: string[]) {
  const { store, settings } = useApp();
  const ai = useAi();
  const generate = useGenerate();
  const tools = toolIds.map((id) => getTool(id)!);
  const [activeId, setActiveId] = useState(toolIds[0]);
  const [runs, setRuns] = useState<Record<string, Run>>({});
  const tool = tools.find((t) => t.id === activeId)!;
  const run = runs[activeId] ?? {};
  const form = useForm<Values>({
    resolver: zodResolver(buildSchema(tool)) as unknown as Resolver<Values>,
    defaultValues: defaults(tools, settings),
  });
  const patch = (id: string, next: Run) => setRuns((r) => ({ ...r, [id]: { ...r[id], ...next } }));

  async function start(values: Values) {
    const id = activeId;
    patch(id, { loading: true, error: undefined });
    try {
      const result = await generate(tool, values);
      patch(id, { result, values, saved: false });
      toast.success(`${tool.label} ready`);
    } catch (e) {
      patch(id, { values, error: { message: errorMessage(e), code: e instanceof ApiError ? e.code : "unknown" } });
    } finally {
      patch(id, { loading: false });
    }
  }

  return {
    tools, tool, form, run,
    platform: platformOf(tool, run.values ?? {}),
    aiReady: ai.ready,
    select: (id: string) => { form.clearErrors(); setActiveId(id); },
    submit: form.handleSubmit((values) => start({ ...form.getValues(), ...values })),
    regenerate: () => (run.values ? start(run.values) : undefined),
    clear: () => { form.reset(defaults(tools, settings)); setRuns({}); },
    copyAll: () => (run.result ? copyText(copyAllText(run.result), "All results copied") : undefined),
    async save() {
      if (!run.result || !run.values || run.saving) return;
      const id = activeId;
      patch(id, { saving: true });
      try {
        await store.insert("projects", {
          title: `${run.values.topic || tool.label}`.slice(0, 200),
          platform: platformOf(tool, run.values), content_type: run.values.contentType || "Other",
          tool: tool.label, content: formatResult(run.result), data: run.result,
        });
        patch(id, { saved: true });
        toast.success("Saved to your projects");
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        patch(id, { saving: false });
      }
    },
  };
}

export type LiveHashtags = { hashtags: { tag: string; count: number }[]; videos: number; since: string };
export function useLiveHashtags() {
  const { config } = useApp();
  const [data, setData] = useState<LiveHashtags | null>(null);
  const [loading, setLoading] = useState(false);
  return {
    available: config.services.youtube, data, loading,
    async load(topic: string) {
      if (!topic.trim()) return void toast.error("Enter a topic first.");
      setLoading(true);
      try {
        setData(await api<LiveHashtags>("/api/youtube-hashtags", { topic: topic.trim() }));
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        setLoading(false);
      }
    },
  };
}
