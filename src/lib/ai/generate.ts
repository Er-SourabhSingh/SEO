import "server-only";
import type { KeywordProvider } from "@/lib/keywords";
import { AppError } from "@/lib/server/errors";
import { platformOf, type Tool } from "@/lib/tools/registry";
import type { Platform, ToolResult } from "@/lib/types";
import { normalize } from "./normalize";
import { buildPrompt } from "./prompts";
import { complete, requireProvider, type Provider } from "./provider";

type Values = Record<string, string | undefined>;

async function runModel(action: string, platform: Platform, values: Values, provider: Provider): Promise<ToolResult> {
  const { system, user } = buildPrompt(action, platform, values);
  // Models occasionally return malformed JSON. One silent retry fixes most cases.
  for (let attempt = 0; ; attempt++) {
    const raw = await complete({ system, messages: [{ role: "user", content: user }], json: true, image: values.image || undefined }, provider);
    try {
      return normalize(raw, action, platform, values);
    } catch (e) {
      console.error("[ai] unusable output:", e instanceof Error ? e.message.slice(0, 200) : e);
      if (attempt) throw new AppError(502, "The AI's answer could not be read. Try again.", "ai_bad_output");
    }
  }
}

const aiKeywords = (provider: Provider): KeywordProvider => ({
  id: "ai",
  measured: false,
  research: ({ platform, values }) => runModel("keywords", platform, values, provider),
});

export function generate(tool: Tool, values: Values, provider = requireProvider()) {
  const platform = platformOf(tool, values);
  return tool.action === "keywords" ? aiKeywords(provider).research({ platform, values }) : runModel(tool.action, platform, values, provider);
}
