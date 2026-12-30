"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Generation, Project, ReportEntry } from "@/lib/data/store";
import { isoDate } from "@/lib/utils";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";

type Data = { generated: number; saved: number; planned: number; reports: number; history: Generation[]; projects: Project[]; recentReports: ReportEntry[] };

/** Every number here comes from the user's own records (R-DASH-1). */
export function useDashboard() {
  const { store, settings, user, usage, startupError } = useApp();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => Promise.all([
    store.count("generated_content"), store.count("projects"), store.count("content_calendar"), store.count("seo_reports"),
    store.list("generated_content", 500), store.list("projects", 5), store.list("seo_reports", 5),
  ]).then(([generated, saved, planned, reports, history, projects, recentReports]) => {
    setData({ generated, saved, planned, reports, history, projects, recentReports });
    setError(null);
  }, (e) => setError(errorMessage(e))), [store]);
  useEffect(() => { void load(); }, [load]);

  const activity = useMemo(() => {
    const now = new Date();
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + i);
      return { key: isoDate(d), label: d.toLocaleDateString("en", { day: "numeric", month: "short" }), youtube: 0, instagram: 0 };
    });
    const index = new Map(days.map((d) => [d.key, d]));
    for (const g of data?.history ?? []) {
      const d = index.get(isoDate(new Date(g.created_at)));
      if (d) d[g.platform]++;
    }
    return days;
  }, [data]);

  const split = useMemo(() => {
    const h = data?.history ?? [];
    return { youtube: h.filter((g) => g.platform === "youtube").length, instagram: h.filter((g) => g.platform === "instagram").length };
  }, [data]);

  return { data, error: error ?? startupError, reload: load, activity, split, usage, name: settings.full_name.split(" ")[0] || user?.email.split("@")[0] || "creator" };
}
