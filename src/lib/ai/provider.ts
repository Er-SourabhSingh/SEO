import "server-only";
import { isKeyShaped, OWN_KEY_HEADER } from "@/lib/own-key";
import { env } from "@/lib/server/env";
import { AppError } from "@/lib/server/errors";

export type ChatMessage = { role: "user" | "assistant"; content: string };
type Request = { system: string; messages: ChatMessage[]; json?: boolean; image?: string };
export type ProviderName = "gemini" | "openai";
/** `ownKey` is the signed-in user's Gemini key. Without it, the owner's key from the environment is used. */
export type Provider = { name: ProviderName; ownKey?: string };

const TIMEOUT_MS = 90_000;
const MAX_TOKENS = 16_384;
export const DEFAULT_MODELS: Record<ProviderName, string> = { gemini: "gemini-3.8-flash", openai: "gpt-6.1-terra" };

export function activeProvider(): ProviderName | null {
  const has = { gemini: !!env("GEMINI_API_KEY"), openai: !!env("OPENAI_API_KEY") };
  const choice = env("AI_PROVIDER");
  if (choice === "gemini" || choice === "openai") return has[choice] ? choice : null;
  return has.gemini ? "gemini" : has.openai ? "openai" : null;
}

async function post(name: string, url: string, headers: Record<string, string>, body: unknown) {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (e) {
    const timedOut = e instanceof Error && e.name === "TimeoutError";
    throw new AppError(timedOut ? 504 : 502, timedOut ? `${name} took too long to respond. Try again.` : `Could not reach ${name}. Check the server's connection.`, "ai_unreachable");
  }
  const data = await res.json().catch(() => null);
  if (res.ok) return data;
  const detail = String(data?.error?.message ?? "").slice(0, 300);
  console.error(`[ai] ${name} ${res.status}: ${detail}`);
  if (res.status === 401 || res.status === 403 || /api key/i.test(detail)) throw new AppError(502, `${name} rejected the app's API key. The app owner needs to check it. You can add your own key in Settings.`, "ai_key_invalid");
  if (res.status === 404) throw new AppError(502, `${name} does not offer the configured model. The app owner needs to change it. You can add your own Gemini key in Settings.`, "ai_model_missing");
  if (res.status === 429) throw new AppError(429, `${name} rate limit or quota reached. Wait a minute, or check billing with the provider.`, "ai_quota");
  if (res.status >= 500) throw new AppError(503, `${name} is very busy right now. Wait a minute and try again.`, "ai_busy");
  throw new AppError(502, `${name} returned an error (${res.status}). Try again.`, "ai_error");
}

/** No new attempt starts after this, so one last full-length call still fits the routes' 120 s limit. */
const RETRY_WINDOW_MS = 25_000;

/** Free-tier quotas are counted per model, so spare models keep free users working (R-COST-1). */
const GEMINI_FALLBACKS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

async function gemini(req: Request, ownKey?: string) {
  // The owner's model choice may not exist for a user's key.
  const chosen = ownKey ? undefined : env("GEMINI_MODEL");
  const models = chosen ? [chosen] : [DEFAULT_MODELS.gemini, ...GEMINI_FALLBACKS];
  const started = Date.now();
  let last: unknown;
  // Busy spells are usually short, so try each model again after a pause.
  for (const pause of [0, 1500, 4000]) {
    if (pause) await new Promise((r) => setTimeout(r, pause));
    let busy = false;
    for (const model of models) {
      if (last && Date.now() - started > RETRY_WINDOW_MS) throw last;
      try {
        return await geminiCall(req, model, ownKey ?? env("GEMINI_API_KEY")!);
      } catch (e) {
        last = e;
        if (!(e instanceof AppError) || !["ai_quota", "ai_model_missing", "ai_busy"].includes(e.code)) throw e;
        busy ||= e.code === "ai_busy";
      }
    }
    if (!busy) break;
  }
  throw last;
}

async function geminiCall({ system, messages, json, image }: Request, model: string, key: string) {
  const base = env("GEMINI_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta";
  const contents = messages.map((m, i) => {
    const parts: unknown[] = [{ text: m.content }];
    const match = image && i === messages.length - 1 ? image.match(/^data:([^;]+);base64,(.+)$/) : null;
    if (match) parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    return { role: m.role === "assistant" ? "model" : "user", parts };
  });
  const data = await post("Gemini", `${base}/models/${encodeURIComponent(model)}:generateContent`, { "x-goog-api-key": key }, {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: { maxOutputTokens: MAX_TOKENS, ...(json && { responseMimeType: "application/json" }) },
  });
  const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
  return parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
}

async function openai({ system, messages, json, image }: Request) {
  const base = env("OPENAI_BASE_URL") || "https://api.openai.com/v1";
  const data = await post("OpenAI", `${base}/chat/completions`, { Authorization: `Bearer ${env("OPENAI_API_KEY")}` }, {
    model: env("OPENAI_MODEL") || DEFAULT_MODELS.openai,
    max_completion_tokens: MAX_TOKENS,
    messages: [
      { role: "system", content: system },
      ...messages.map((m, i) => ({
        role: m.role,
        content: image && i === messages.length - 1 ? [{ type: "text", text: m.content }, { type: "image_url", image_url: { url: image } }] : m.content,
      })),
    ],
    ...(json && { response_format: { type: "json_object" } }),
  });
  return String(data?.choices?.[0]?.message?.content ?? "");
}

/** The user's own key from the request, if they sent one. */
export function ownKey(req: globalThis.Request) {
  const key = req.headers.get(OWN_KEY_HEADER)?.trim();
  if (key && !isKeyShaped(key)) throw new AppError(400, "Your Gemini key is not valid. Check it in Settings.", "own_key_invalid");
  return key || undefined;
}

/** Rewords errors that the user can fix with their own key instead of pointing at the owner's settings. */
function explainOwnKey(e: unknown) {
  const code = e instanceof AppError ? e.code : "";
  if (code === "ai_key_invalid") return new AppError(400, "Google did not accept your Gemini key. Check it in Settings.", "own_key_invalid");
  if (code === "ai_model_missing") return new AppError(400, "Your Gemini key cannot use the models this app needs. Create a new key in Google AI Studio.", "own_key_invalid");
  if (code === "ai_quota") return new AppError(429, "Your own Gemini key has reached its limit. Wait for it to reset, or change it in Settings.", "own_key_quota");
  return e;
}

export function requireProvider(ownKey?: string): Provider {
  if (ownKey) return { name: "gemini", ownKey };
  const p = activeProvider();
  if (!p) throw new AppError(503, "AI is not configured. Add your free Gemini key in Settings.", "ai_not_configured");
  return { name: p };
}

export async function complete(req: Request, provider = requireProvider()) {
  const text = await (provider.name === "openai" ? openai(req) : provider.ownKey ? gemini(req, provider.ownKey).catch((e) => { throw explainOwnKey(e); }) : gemini(req));
  if (!text.trim()) throw new AppError(502, "The AI returned an empty answer. It may have declined this topic. Reword it and try again.", "ai_empty");
  return text;
}
