"use client";
import { toast } from "sonner";
import type { ToolResult } from "@/lib/types";
import { errorMessage } from "./copy";
import { useCollection } from "./use-collection";

export type KeywordRow = { keyword: string; section: string; intent: string; group: string; difficulty: string; competition: string };

export const toKeywordRows = (r: ToolResult): KeywordRow[] =>
  r.sections.flatMap((s) => s.items.map((i) => ({
    keyword: i.text, section: s.title, intent: i.meta?.Intent ?? "–", group: i.meta?.Group ?? "Other", difficulty: i.meta?.Difficulty ?? "–", competition: i.meta?.Competition ?? "–",
  })));

export function useKeywordHistory() {
  const history = useCollection("keyword_history", 20);
  return { ...history, remove: (id: string) => history.remove(id).then(() => void toast.success("Removed from history"), (e) => void toast.error(errorMessage(e))) };
}
