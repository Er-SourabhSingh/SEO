"use client";
import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

/** The choice is kept per device, because light or dark depends on the screen in use. */
const read = (): Theme => {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
};
const subscribe = (cb: () => void) => {
  addEventListener(THEME_KEY, cb);
  addEventListener("storage", cb);
  return () => { removeEventListener(THEME_KEY, cb); removeEventListener("storage", cb); };
};
const watchApplied = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "system");
  const applied = useSyncExternalStore<"light" | "dark">(watchApplied, () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"), () => "light");
  return {
    theme, applied,
    setTheme(next: Theme) {
      try { localStorage.setItem(THEME_KEY, next); } catch { /* Private browsing: the device setting stays in use. */ }
      dispatchEvent(new Event(THEME_KEY));
    },
  };
}
