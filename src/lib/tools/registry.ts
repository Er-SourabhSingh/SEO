import { z } from "zod";
import type { Platform } from "@/lib/types";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "image";
  required?: boolean;
  max?: number;
  options?: readonly string[];
  /** Allows a value outside `options` (typed by the user). */
  custom?: boolean;
  placeholder?: string;
  help?: string;
};

export const LANGUAGES = ["English", "Hindi", "Hinglish", "Spanish", "Portuguese", "French", "German", "Arabic", "Bengali", "Tamil", "Telugu", "Marathi", "Indonesian", "Japanese"] as const;
const TONES = ["Friendly", "Professional", "Energetic", "Funny", "Inspirational", "Educational", "Dramatic", "Calm"] as const;
export const YT_TYPES = ["YouTube Long Videos", "YouTube Shorts", "Gaming Videos", "Fitness Videos", "Educational Videos", "Vlogs", "Tutorials", "Motivation Videos", "Entertainment", "Tech Videos", "Custom Content"] as const;
export const IG_TYPES = ["Instagram Reels", "Instagram Posts", "Carousels", "Stories", "Fitness", "Motivation", "Gaming", "Lifestyle", "Business", "Education", "Entertainment"] as const;
const PLATFORMS = ["YouTube", "Instagram"] as const;

const text = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", max: 200, ...extra });
const area = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "textarea", max: 2000, ...extra });
const select = (name: string, label: string, options: readonly string[], extra: Partial<Field> = {}): Field => ({ name, label, type: "select", options, required: true, max: 60, ...extra });

const topic = text("topic", "Topic", { required: true, placeholder: "e.g. 10-minute home workout for beginners" });
const keyword = text("keyword", "Main keyword", { required: true, max: 100, placeholder: "e.g. home workout" });
const audience = text("audience", "Target audience", { placeholder: "e.g. busy beginners aged 20–35" });
const language = select("language", "Content language", LANGUAGES, { custom: true });
const tone = select("tone", "Tone", TONES);
const niche = text("niche", "Niche", { placeholder: "e.g. home fitness" });
const instructions = area("instructions", "Additional instructions", { max: 1000, placeholder: "Anything the output must include or avoid" });
const platform = select("platform", "Platform", PLATFORMS);
const anyType = select("contentType", "Content type", [...YT_TYPES, ...IG_TYPES.filter((t) => t !== "Entertainment")]);

const YT_FIELDS: Field[] = [
  { ...topic, label: "Video topic" },
  keyword,
  text("secondaryKeywords", "Secondary keywords", { max: 400, placeholder: "Comma separated" }),
  select("contentType", "Content type", YT_TYPES),
  text("category", "Video category", { max: 100, placeholder: "e.g. Sports, Howto & Style" }),
  audience,
  language,
  text("duration", "Video duration", { max: 40, placeholder: "e.g. 12:30" }),
  tone,
  { ...niche, label: "Channel niche" },
  text("competitorTitle", "Competitor title (optional)"),
  area("summary", "Video summary", { placeholder: "What happens in the video" }),
  instructions,
];
const chapters = area("chapters", "Chapters / timestamps (optional)", { placeholder: "0:00 Intro\n1:20 Warm-up", help: "Chapters are added only if you supply them." });
const IG_FIELDS: Field[] = [
  topic,
  keyword,
  niche,
  audience,
  language,
  select("contentType", "Content type", IG_TYPES),
  tone,
  text("duration", "Reel duration", { max: 40, placeholder: "e.g. 30 seconds" }),
  area("summary", "Video or post summary"),
  instructions,
];

export type Tool = { id: string; action: string; label: string; description: string; platform?: Platform; fields: Field[] };

const tool = (id: string, action: string, label: string, description: string, fields: Field[], p?: Platform): Tool => ({ id, action, label, description, fields, platform: p });

export const TOOLS: Tool[] = [
  tool("yt-titles", "titles", "Titles", "10 titles with length, keyword and intent.", YT_FIELDS, "youtube"),
  tool("yt-description", "description", "Description", "A complete description ready to paste.", [...YT_FIELDS, chapters], "youtube"),
  tool("yt-tags", "tags", "Tags", "Grouped tags within the 500-character limit.", YT_FIELDS, "youtube"),
  tool("yt-hashtags", "hashtags", "Hashtags", "Broad, niche and specific hashtags.", YT_FIELDS, "youtube"),
  tool("yt-shorts", "shorts", "Shorts SEO", "Titles, hooks, hashtags and pinned comments for Shorts.", YT_FIELDS, "youtube"),
  tool("ig-captions", "captions", "Captions", "Short, long, engaging and searchable captions.", IG_FIELDS, "instagram"),
  tool("ig-hashtags", "hashtags", "Hashtags", "Categorised hashtags plus the best 5 to post.", [...IG_FIELDS, text("location", "Location (optional)", { max: 100, placeholder: "e.g. Mumbai" })], "instagram"),
  tool("ig-reel", "reel", "Reel SEO", "Hooks, on-screen text, cover, caption and keywords.", IG_FIELDS, "instagram"),
  tool("ig-bio", "bio", "Bio", "Five bios within 150 characters.", [
    area("currentBio", "Current bio", { max: 500 }),
    { ...niche, name: "topic", label: "Account niche", required: true },
    { ...audience, required: true },
    text("goal", "Main goal", { required: true, placeholder: "e.g. get coaching enquiries" }),
    language, tone, instructions,
  ], "instagram"),
  tool("ig-alt", "alt", "Alt text", "Accessible image descriptions.", [
    { name: "image", label: "Image (optional)", type: "image", help: "JPEG, PNG or WebP up to 20 MB. Large photos are made smaller first. Sent to your AI provider for this request and not stored." },
    area("topic", "Image description", { help: "Required if no image is uploaded." }),
    text("keyword", "Keyword to include if it fits (optional)", { max: 100 }),
    language,
  ], "instagram"),
  tool("ig-ideas", "ideas", "30 ideas", "30 content ideas across five categories.", IG_FIELDS, "instagram"),

  tool("titles", "titles", "AI Title Generator", "10 scored title variations for YouTube or Instagram.", [platform, topic, keyword, audience, language, tone, anyType]),
  tool("description", "description", "Description Generator", "SEO-friendly YouTube descriptions with chapters, CTA and links.", [topic, keyword, text("secondaryKeywords", "Secondary keywords", { max: 400 }), audience, language, tone, area("summary", "Video summary"), chapters, instructions], "youtube"),
  tool("hashtags", "hashtags", "Hashtag Generator", "Relevant hashtags, grouped by how specific they are.", [platform, topic, keyword, niche, text("location", "Location (optional)", { max: 100 }), language, instructions]),
  tool("tags", "tags", "Tag Generator", "YouTube tags with running length against the 500-character limit.", [topic, keyword, text("secondaryKeywords", "Secondary keywords", { max: 400 }), niche, language, instructions], "youtube"),
  tool("captions", "captions", "Caption Generator", "Instagram captions in several lengths and styles.", [topic, keyword, niche, audience, select("contentType", "Content type", IG_TYPES), language, tone, area("summary", "What is in the post?"), instructions], "instagram"),
  tool("hooks", "hooks", "Hook Generator", "Opening lines that earn the first three seconds.", [platform, topic, audience, language, tone, anyType, text("duration", "Duration", { max: 40 }), instructions]),
  tool("ideas", "ideas", "Content Ideas Generator", "30 ideas for your niche, ready to plan.", [platform, { ...topic, label: "Niche or theme" }, audience, language, tone, instructions]),
  tool("keywords", "keywords", "Keyword Research", "Keyword groups, questions, intent and difficulty estimates.", [platform, { ...topic, name: "topic", label: "Seed keyword or topic" }, niche, audience, language]),
  tool("tag-improve", "tagImprove", "Tag suggestions", "Replacement suggestions for a tag list.", [platform, topic, select("kind", "Type", ["hashtags", "tags"]), area("existing", "Existing tags", { required: true })]),
  tool("content-gaps", "gaps", "Content gaps", "Content gap ideas from competitor posts.", [platform, topic, text("niche", "Your niche"), language, area("posts", "Competitor posts", { required: true, max: 12000 })]),
];

export const getTool = (id: string) => TOOLS.find((t) => t.id === id);

/** What a user may pick. The browser shrinks it before sending. */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
/** What the server accepts. */
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

/** One schema drives the browser form and the API route. */
export function buildSchema(t: Tool) {
  const shape: Record<string, z.ZodType<string | undefined>> = {};
  for (const f of t.fields) {
    if (f.type === "image") {
      shape[f.name] = z.string().max(Math.ceil(MAX_IMAGE_BYTES * 1.4), "Image is too large")
        .refine((v) => !v || IMAGE_RE.test(v), "Use a JPEG, PNG or WebP image").optional();
      continue;
    }
    let s = z.string().trim().max(f.max ?? 200, `Keep this under ${f.max ?? 200} characters`);
    if (f.required) s = s.min(1, `${f.label} is required`);
    if (f.options && !f.custom) s = s.refine((v) => f.options!.includes(v), "Choose an option");
    shape[f.name] = f.required ? s : s.optional();
  }
  return z.object(shape).superRefine((v, ctx) => {
    if (t.action === "alt" && !v.image && !v.topic) ctx.addIssue({ code: "custom", path: ["topic"], message: "Describe the image or upload one" });
  });
}

export const platformOf = (t: Tool, values: Record<string, string | undefined>): Platform =>
  t.platform ?? (values.platform === "Instagram" ? "instagram" : "youtube");
