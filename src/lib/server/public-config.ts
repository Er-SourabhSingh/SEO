import "server-only";
import { activeProvider } from "@/lib/ai/provider";
import type { PublicConfig } from "@/lib/public-config";
import { appMode, env, supabaseConfig } from "./env";

export const publicConfig = (): PublicConfig => ({
  mode: appMode(),
  supabase: supabaseConfig(),
  google: env("GOOGLE_AUTH_ENABLED") === "true",
  services: {
    ai: !!activeProvider(),
    youtube: !!env("YOUTUBE_API_KEY"),
    instagram: !!env("INSTAGRAM_ACCESS_TOKEN") && !!env("INSTAGRAM_BUSINESS_ACCOUNT_ID"),
  },
});
