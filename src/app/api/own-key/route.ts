import { complete, ownKey, requireProvider } from "@/lib/ai/provider";
import { requireAccess } from "@/lib/server/auth";
import { AppError, route } from "@/lib/server/errors";

export const maxDuration = 120;

/** Checks a user's own Gemini key without storing it (R-KEY-1). */
export const POST = route(async (req) => {
  await requireAccess(req, 5);
  const key = ownKey(req);
  if (!key) throw new AppError(400, "Enter a Gemini key.", "own_key_invalid");
  await complete({ system: "Reply with the single word OK.", messages: [{ role: "user", content: "Ping" }] }, requireProvider(key));
  return { ok: true };
});
