"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { errorMessage } from "./copy";

type Status = {
  owner: boolean;
  editable: boolean;
  services: { ai: string | null; supabase: boolean; youtube: boolean; instagram: boolean };
  fields: { name: string; configured: boolean; value?: string }[];
};

export function useConfig() {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => api<Status>("/api/config").then((s) => { setStatus(s); setError(null); }, (e) => setError(errorMessage(e))), []);
  useEffect(() => { void load(); }, [load]);

  const act = async (key: string, work: () => Promise<string>) => {
    setBusy(key);
    try {
      toast.success(await work());
      return true;
    } catch (e) {
      toast.error(errorMessage(e));
      return false;
    } finally {
      setBusy(null);
    }
  };

  return {
    status, error, busy, reload: load,
    save: (group: string, values: Record<string, string>) => act(`save:${group}`, async () => {
      await api("/api/config", { values });
      await load();
      router.refresh();
      return "Saved to .env.local";
    }),
    test: (service: string, username?: string) => act(`test:${service}`, async () => (await api<{ message: string }>("/api/config/test", { service, username: username || undefined })).message),
  };
}
