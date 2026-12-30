"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { CalendarItem, NewRow } from "@/lib/data/store";
import { isoDate } from "@/lib/utils";
import { errorMessage } from "./copy";
import { useApp } from "./app-context";
import { useCollection } from "./use-collection";

export type Draft = NewRow<"content_calendar"> & { id?: string };
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function useCalendar() {
  const { settings } = useApp();
  const { rows, loading, error, reload, insert, update, remove } = useCollection("content_calendar", 1000);
  const [view, setView] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState(() => new Date());
  const [platform, setPlatform] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  const days = useMemo(() => {
    const first = view === "month" ? new Date(cursor.getFullYear(), cursor.getMonth(), 1) : cursor;
    const start = addDays(first, -((first.getDay() + 6) % 7)); // weeks start on Monday
    const inMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells = view === "week" ? 7 : Math.ceil((((first.getDay() + 6) % 7) + inMonth) / 7) * 7;
    return Array.from({ length: cells }, (_, i) => {
      const d = addDays(start, i);
      return { date: isoDate(d), day: d.getDate(), weekday: d.toLocaleDateString("en", { weekday: "short" }), outside: view === "month" && d.getMonth() !== cursor.getMonth() };
    });
  }, [cursor, view]);

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const r of rows) if (platform === "all" || r.platform === platform) map.set(r.scheduled_date, [...(map.get(r.scheduled_date) ?? []), r]);
    return map;
  }, [rows, platform]);

  const act = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      toast.success(done);
      setDraft(null);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return {
    days, byDate, loading, error, reload, busy, view, setView, platform, setPlatform, draft, today: isoDate(new Date()),
    label: view === "month" ? cursor.toLocaleDateString("en", { month: "long", year: "numeric" }) : `Week of ${new Date(`${days[0].date}T00:00:00`).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}`,
    move: (n: number) => setCursor((c) => (view === "month" ? new Date(c.getFullYear(), c.getMonth() + n, 1) : addDays(c, n * 7))),
    goToday: () => setCursor(new Date()),
    create: (date: string) => setDraft({ title: "", caption: "", platform: platform === "instagram" ? "instagram" : platform === "youtube" ? "youtube" : settings.default_platform, content_type: "", status: "Idea", scheduled_date: date }),
    edit: ({ id, title, caption, platform: p, content_type, status, scheduled_date }: CalendarItem) => setDraft({ id, title, caption, platform: p, content_type, status, scheduled_date }),
    close: () => setDraft(null),
    save({ id, ...row }: Draft) {
      if (!row.title.trim()) return void toast.error("Enter a title.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.scheduled_date)) return void toast.error("Choose a date.");
      const clean = { ...row, title: row.title.trim(), content_type: row.content_type || "Other" };
      return act(() => (id ? update(id, clean) : insert(clean)), id ? "Entry updated" : "Added to calendar");
    },
    remove: (id: string) => act(() => remove(id), "Entry deleted"),
    reschedule(id: string, date: string) {
      const item = rows.find((r) => r.id === id);
      if (item && item.scheduled_date !== date) return act(() => update(id, { scheduled_date: date }), "Moved");
    },
  };
}
