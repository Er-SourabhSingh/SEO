import { z } from "zod";
import { generate } from "@/lib/ai/generate";
import { ownKey, requireProvider } from "@/lib/ai/provider";
import { requireAccess, withQuota } from "@/lib/server/auth";
import { AppError, readJson, route } from "@/lib/server/errors";
import { buildSchema, getTool } from "@/lib/tools/registry";

export const maxDuration = 120;

export const POST = route(async (req) => {
  await requireAccess(req);
  const body = z.object({ tool: z.string(), values: z.record(z.string(), z.unknown()) }).parse(await readJson(req, 6_000_000));
  const tool = getTool(body.tool);
  if (!tool) throw new AppError(404, "Unknown tool.", "unknown_tool");
  const values = buildSchema(tool).parse(body.values);
  const provider = requireProvider(ownKey(req));
  const { value, usage } = await withQuota(tool.id, () => generate(tool, values, provider));
  return { result: value, usage };
});
