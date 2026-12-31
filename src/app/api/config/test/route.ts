import { z } from "zod";
import { complete, requireProvider } from "@/lib/ai/provider";
import { isOwner, serverSupabase } from "@/lib/server/auth";
import { env } from "@/lib/server/env";
import { AppError, readJson, route } from "@/lib/server/errors";
import { fetchInstagramProfile, youtubeGet } from "@/lib/server/platforms";

export const POST = route(async (req) => {
  if (!(await isOwner(req.headers.get("host")))) throw new AppError(403, "Only the application owner can run this.", "forbidden");
  const body = z.object({ service: z.enum(["ai", "supabase", "youtube", "instagram"]), username: z.string().regex(/^[A-Za-z0-9._]{1,30}$/).optional() }).parse(await readJson(req));
  switch (body.service) {
    case "ai": {
      const provider = requireProvider();
      await complete({ system: "Reply with the single word OK.", messages: [{ role: "user", content: "Ping" }] }, provider);
      return { message: `${provider.name === "gemini" ? "Gemini" : "OpenAI"} answered.` };
    }
    case "supabase": {
      const db = await serverSupabase();
      if (!db) throw new AppError(503, "Supabase is not configured.", "supabase_not_configured");
      // Signed-out visitors have no table grants, so "permission denied" (42501) proves the table exists.
      const { error } = await db.from("projects").select("id").limit(1);
      if (error && error.code !== "42501") throw new AppError(502, /find the table|does not exist/i.test(error.message) ? "Connected, but the tables are missing. Apply the migration in supabase/migrations." : "Supabase rejected the request. Check the URL and key.", "supabase_error");
      return { message: "Supabase is connected and the tables exist." };
    }
    case "youtube":
      await youtubeGet("videoCategories", { part: "snippet", regionCode: "US" });
      return { message: "The YouTube Data API key works." };
    case "instagram":
      if (!env("INSTAGRAM_ACCESS_TOKEN")) throw new AppError(503, "Instagram is not configured.", "instagram_not_configured");
      await fetchInstagramProfile(body.username ?? "instagram");
      return { message: "The Instagram credentials work." };
  }
});
