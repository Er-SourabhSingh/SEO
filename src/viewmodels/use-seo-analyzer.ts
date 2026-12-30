"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { ReportEntry } from "@/lib/data/store";
import { analyzeYouTube, type SeoInput, type SeoReport } from "@/lib/seo/analyzer";
import { copyText, errorMessage } from "./copy";
import { useCollection } from "./use-collection";

const schema = z.object({
  keyword: z.string().trim().min(1, "Main keyword is required").max(100),
  title: z.string().trim().min(1, "Video title is required").max(300),
  description: z.string().max(8000, "Keep this under 8,000 characters"),
  tags: z.string().max(2000),
  hashtags: z.string().max(1000),
});
const empty: SeoInput = { keyword: "", title: "", description: "", tags: "", hashtags: "" };

export function useSeoAnalyzer() {
  const form = useForm<SeoInput>({ resolver: zodResolver(schema), defaultValues: empty });
  const reports = useCollection("seo_reports", 20);
  const [current, setCurrent] = useState<{ input: SeoInput; report: SeoReport; saved: boolean } | null>(null);
  const [saving, setSaving] = useState(false);

  return {
    form, current, reports, saving,
    submit: form.handleSubmit((input) => setCurrent({ input, report: analyzeYouTube(input), saved: false })),
    clear: () => { form.reset(empty); setCurrent(null); },
    open: (r: ReportEntry) => { form.reset(r.input); setCurrent({ input: r.input, report: r.report, saved: true }); },
    copy: () => current && copyText(`Estimated optimization score: ${current.report.score}/100\n\n${current.report.checks.map((c) => `${c.name}: ${c.score}/${c.max}`).join("\n")}\n\nRecommendations\n${current.report.recommendations.map((r) => `- ${r}`).join("\n")}`, "Report copied"),
    async save() {
      if (!current || saving) return;
      setSaving(true);
      try {
        await reports.insert({ title: current.input.title.slice(0, 200), platform: "youtube", score: current.report.score, input: current.input, report: current.report });
        setCurrent({ ...current, saved: true });
        toast.success("Report saved");
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        setSaving(false);
      }
    },
    remove: (id: string) => reports.remove(id).then(() => void toast.success("Report deleted"), (e) => void toast.error(errorMessage(e))),
  };
}
