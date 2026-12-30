import { z } from "zod";
import { parseProfileUrl } from "@/lib/competitor-url";
import { requireAccess } from "@/lib/server/auth";
import { AppError, readJson, route } from "@/lib/server/errors";
import { fetchInstagramProfile, fetchYouTubeChannel } from "@/lib/server/platforms";

export const POST = route(async (req) => {
  await requireAccess(req, 10);
  const { url } = z.object({ url: z.string().min(1).max(300) }).parse(await readJson(req));
  const ref = parseProfileUrl(url);
  if (!ref) throw new AppError(400, "Enter a YouTube channel or Instagram profile link, such as youtube.com/@handle.", "invalid_url");
  return { profile: await (ref.platform === "youtube" ? fetchYouTubeChannel(ref) : fetchInstagramProfile(ref.handle!)) };
});
