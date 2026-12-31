"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { Settings } from "@/lib/data/store";
import { writeOwnKey } from "@/lib/own-key";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";

const schema = z.object({
  full_name: z.string().trim().max(120),
  default_language: z.string().trim().min(1, "Choose a language").max(40),
  default_platform: z.enum(["youtube", "instagram"]),
  niche: z.string().trim().max(120),
  audience: z.string().trim().max(200),
});

export function useAccount() {
  const { settings, saveSettings, supabase, user, usage, config, canConfigure } = useApp();
  const form = useForm<Settings>({ resolver: zodResolver(schema), defaultValues: settings });
  const [changing, setChanging] = useState(false);
  return {
    form, user, usage, canConfigure, mode: config.mode,
    submit: form.handleSubmit(async (v) => {
      try {
        await saveSettings(v);
        form.reset(v);
        toast.success("Settings saved");
      } catch (e) {
        toast.error(errorMessage(e));
      }
    }),
    changing,
    async changePassword(password: string) {
      if (password.length < 8) return void toast.error("Use at least 8 characters.");
      setChanging(true);
      const { error } = await supabase!.auth.updateUser({ password });
      setChanging(false);
      if (error) return void toast.error(error.message);
      toast.success("Password changed");
      return true;
    },
  };
}

export function useSignOut() {
  const { supabase, user } = useApp();
  return async () => {
    // Someone else may use this browser next.
    if (user) writeOwnKey(user.id, "");
    await supabase?.auth.signOut();
    // A full load drops all in-memory data belonging to the previous user.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  };
}
