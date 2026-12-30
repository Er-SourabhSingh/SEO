"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Project } from "@/lib/data/store";
import { copyText, errorMessage } from "./copy";
import { useCollection } from "./use-collection";

export function useProjects() {
  const { rows, loading, error, reload, update, remove } = useCollection("projects", 1000);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("all");
  const [type, setType] = useState("all");
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);

  const types = useMemo(() => [...new Set(rows.map((r) => r.content_type))].sort(), [rows]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => (platform === "all" || r.platform === platform) && (type === "all" || r.content_type === type) && (!q || `${r.title} ${r.tool} ${r.content}`.toLowerCase().includes(q)));
  }, [rows, search, platform, type]);

  const act = async (work: () => Promise<void>, done: string, after: () => void) => {
    setBusy(true);
    try {
      await work();
      toast.success(done);
      after();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return {
    projects: visible, total: rows.length, types, loading, error, reload, busy,
    search, setSearch, platform, setPlatform, type, setType,
    editing, edit: setEditing, deleting, askDelete: setDeleting,
    copy: (p: Project) => copyText(p.content),
    saveEdit(title: string, content: string) {
      if (!editing) return;
      if (!title.trim()) return void toast.error("Enter a title.");
      return act(() => update(editing.id, { title: title.trim(), content }), "Project updated", () => setEditing(null));
    },
    confirmDelete: () => deleting && act(() => remove(deleting.id), "Project deleted", () => setDeleting(null)),
  };
}
