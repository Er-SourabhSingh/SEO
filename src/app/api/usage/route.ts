import { getUsage, requireAccess } from "@/lib/server/auth";
import { route } from "@/lib/server/errors";

export const GET = route(async (req) => {
  await requireAccess(req, 120);
  return getUsage();
});
