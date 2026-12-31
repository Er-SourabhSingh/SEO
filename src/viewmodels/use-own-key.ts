"use client";
import { useCallback, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { isKeyShaped, OWN_KEY_HEADER, readOwnKey, watchOwnKey, writeOwnKey } from "@/lib/own-key";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";

/** Every AI call goes through here, so the user's own key is used whenever there is one. */
export function useAi() {
  const { user, config } = useApp();
  const userId = user?.id ?? "demo";
  const key = useSyncExternalStore(watchOwnKey, useCallback(() => readOwnKey(userId), [userId]), () => "");
  return {
    userId, key,
    ready: config.services.ai || !!key,
    call: <T,>(path: string, body: unknown) => api<T>(path, body, key ? { [OWN_KEY_HEADER]: key } : undefined),
  };
}

export function useOwnKey() {
  const { userId, key } = useAi();
  const { config } = useApp();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  return {
    saving, error, saved: !!key, hint: key.slice(-4), shared: config.services.ai,
    clearError: () => setError(undefined),
    async save(input: string) {
      const next = input.trim();
      if (!isKeyShaped(next)) return void setError("This does not look like a Gemini key. Copy the whole key from Google AI Studio.");
      setSaving(true);
      setError(undefined);
      let message = "Your Gemini key works and is now in use";
      try {
        await api("/api/own-key", {}, { [OWN_KEY_HEADER]: next });
      } catch (e) {
        // A busy service or a used-up limit says nothing against the key itself.
        if (!(e instanceof ApiError) || !["ai_busy", "own_key_quota"].includes(e.code)) {
          setSaving(false);
          return void setError(errorMessage(e));
        }
        message = "Key saved. Gemini is busy or its limit is used up, so it could not be tested yet";
      }
      setSaving(false);
      if (!writeOwnKey(userId, next)) return void setError("This browser does not allow saving data. Turn off private browsing and try again.");
      toast.success(message);
      return true;
    },
    remove() {
      writeOwnKey(userId, "");
      toast.success("Your key was removed from this browser");
    },
  };
}
