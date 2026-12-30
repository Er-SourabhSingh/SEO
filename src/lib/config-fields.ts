export type ConfigField = { name: string; label: string; secret: boolean; group: string; help: string; placeholder?: string; options?: string[] };

export const CONFIG_GROUPS = [
  { id: "ai", title: "AI provider", description: "One key is enough. It powers every generator and the assistant.", test: "ai" },
  { id: "supabase", title: "Supabase", description: "Accounts, saved projects and usage limits.", test: "supabase" },
  { id: "youtube", title: "YouTube Data API", description: "Optional. Competitor channel lookups and hashtags from recent videos.", test: "youtube" },
  { id: "instagram", title: "Instagram Graph API", description: "Optional. Public data for Business and Creator accounts.", test: "instagram" },
] as const;

export const CONFIG_FIELDS: ConfigField[] = [
  { name: "AI_PROVIDER", label: "Provider", secret: false, group: "ai", help: "Auto uses whichever key is set, Gemini first.", options: ["auto", "gemini", "openai"] },
  { name: "GEMINI_API_KEY", label: "Gemini API key", secret: true, group: "ai", help: "Create one at aistudio.google.com/apikey." },
  { name: "GEMINI_MODEL", label: "Gemini model", secret: false, group: "ai", help: "Leave empty for the default.", placeholder: "gemini-3.8-flash" },
  { name: "OPENAI_API_KEY", label: "OpenAI API key", secret: true, group: "ai", help: "Create one at platform.openai.com/api-keys." },
  { name: "OPENAI_MODEL", label: "OpenAI model", secret: false, group: "ai", help: "Leave empty for the default.", placeholder: "gpt-6.1-terra" },
  { name: "OPENAI_BASE_URL", label: "OpenAI-compatible address", secret: false, group: "ai", help: "Optional. Point this at any compatible service, such as a local Ollama server, to run without a paid key.", placeholder: "http://localhost:11434/v1" },
  { name: "NEXT_PUBLIC_SUPABASE_URL", label: "Project URL", secret: false, group: "supabase", help: "Supabase dashboard, Project Settings, API.", placeholder: "https://xxxx.supabase.co" },
  { name: "NEXT_PUBLIC_SUPABASE_ANON_KEY", label: "Anonymous (publishable) key", secret: false, group: "supabase", help: "Safe for browsers. Row Level Security protects the data." },
  { name: "SUPABASE_SERVICE_ROLE_KEY", label: "Service role (secret) key", secret: true, group: "supabase", help: "Optional. Returns the generation to the user when an AI call fails." },
  { name: "YOUTUBE_API_KEY", label: "YouTube Data API key", secret: true, group: "youtube", help: "Google Cloud Console: enable YouTube Data API v3, then create an API key." },
  { name: "INSTAGRAM_BUSINESS_ACCOUNT_ID", label: "Your Instagram business account ID", secret: false, group: "instagram", help: "The numeric ID of the professional account linked to your Facebook Page." },
  { name: "INSTAGRAM_ACCESS_TOKEN", label: "Access token", secret: true, group: "instagram", help: "Needs instagram_basic, instagram_manage_insights and pages_read_engagement." },
];
