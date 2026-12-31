"use client";
import { useState } from "react";
import type { Platform, Usage } from "@/lib/types";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";
import { useAi } from "./use-own-key";

export type Message = { role: "user" | "assistant"; content: string };

export function useChat() {
  const { settings, setUsage } = useApp();
  const ai = useAi();
  const [platform, setPlatform] = useState<Platform>(settings.default_platform);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function ask(history: Message[]) {
    setMessages(history);
    setLoading(true);
    setError(null);
    try {
      // The last 21 messages always start and end with the user's side.
      const { reply, usage } = await ai.call<{ reply: string; usage: Usage }>("/api/chat", { platform, messages: history.slice(-21).map((m) => ({ ...m, content: m.content.slice(0, 8000) })) });
      setUsage(usage);
      setMessages([...history, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return {
    platform, setPlatform, messages, loading, error, aiReady: ai.ready,
    send(text: string) {
      if (!text.trim() || loading) return;
      // After a failed request the last message has no answer, so the new text joins it.
      const last = messages[messages.length - 1];
      const next: Message[] = last?.role === "user" ? [...messages.slice(0, -1), { role: "user", content: `${last.content}\n${text.trim()}` }] : [...messages, { role: "user", content: text.trim() }];
      return ask(next);
    },
    retry: () => ask(messages),
    clear: () => { setMessages([]); setError(null); },
  };
}
