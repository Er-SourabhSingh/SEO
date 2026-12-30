import type { ResultSection, ToolResult } from "@/lib/types";

export const sectionText = (s: ResultSection) =>
  s.kind === "tags" ? s.items.map((i) => i.text).join(s.items.every((i) => i.text.startsWith("#")) ? " " : ", ") : s.items.map((i) => i.text).join("\n\n");

/** Readable plain text for saving. */
export const formatResult = (r: ToolResult) => r.sections.map((s) => (r.sections.length > 1 ? `${s.title}\n${sectionText(s)}` : sectionText(s))).join("\n\n");

/** Tag lists copy as one flat list that can be pasted straight into YouTube. */
export const copyAllText = (r: ToolResult) => {
  const flat = r.sections.every((s) => s.kind === "tags") && !r.sections.some((s) => s.title === "Recommended set");
  return flat ? sectionText({ title: "", kind: "tags", items: r.sections.flatMap((s) => s.items) }) : formatResult(r);
};
