/** A user's own Gemini key (R-KEY-1). Kept in their browser, sent with AI requests, never stored by the server. */
export const OWN_KEY_HEADER = "x-gemini-key";
export const isKeyShaped = (key: string) => /^[\w.-]{20,200}$/.test(key);

const PREFIX = "rankboost:gemini-key:";
const CHANGED = "rankboost:gemini-key";

export function readOwnKey(userId: string): string {
  try {
    return localStorage.getItem(PREFIX + userId) ?? "";
  } catch {
    return "";
  }
}

/** An empty key removes it. Returns false when the browser refuses to store data. */
export function writeOwnKey(userId: string, key: string): boolean {
  try {
    if (key) localStorage.setItem(PREFIX + userId, key);
    else localStorage.removeItem(PREFIX + userId);
  } catch {
    return false;
  }
  dispatchEvent(new Event(CHANGED));
  return true;
}

export function watchOwnKey(cb: () => void) {
  addEventListener(CHANGED, cb);
  addEventListener("storage", cb);
  return () => { removeEventListener(CHANGED, cb); removeEventListener("storage", cb); };
}
