/** Everything the browser may know about the server's configuration. */
export type PublicConfig = {
  mode: "supabase" | "demo" | "setup";
  supabase: { url: string; anonKey: string } | null;
  google: boolean;
  services: { ai: boolean; youtube: boolean; instagram: boolean };
};
