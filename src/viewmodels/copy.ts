"use client";
import { toast } from "sonner";

export async function copyText(text: string, label = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API is unavailable on plain-http addresses.
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.append(el);
    el.select();
    const ok = document.execCommand("copy");
    el.remove();
    if (!ok) return void toast.error("Your browser blocked copying. Select the text and copy it yourself.");
  }
  toast.success(label);
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");
