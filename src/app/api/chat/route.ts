import { z } from "zod";
import { chatSystem } from "@/lib/ai/prompts";
import { complete, ownKey, requireProvider } from "@/lib/ai/provider";
import { requireAccess, withQuota } from "@/lib/server/auth";
import { readJson, route } from "@/lib/server/errors";

export const maxDuration = 120;

const schema = z.object({
  platform: z.enum(["youtube", "instagram"]),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) })).min(1).max(21)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "The conversation must start and end with a user message"),
});

export const POST = route(async (req) => {
  await requireAccess(req);
  const { platform, messages } = schema.parse(await readJson(req, 200_000));
  const provider = requireProvider(ownKey(req));
  const { value, usage } = await withQuota("chat", () => complete({ system: chatSystem(platform), messages }, provider));
  return { reply: value, usage };
});
