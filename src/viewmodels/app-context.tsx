"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { BrowserStore, DEFAULT_SETTINGS, SupabaseStore, type DataStore, type Settings } from "@/lib/data/store";
import type { PublicConfig } from "@/lib/public-config";
import type { Usage } from "@/lib/types";
import { errorMessage } from "./copy";

type AppState = {
  config: PublicConfig;
  canConfigure: boolean;
  user: { id: string; email: string } | null;
  supabase: SupabaseClient | null;
  store: DataStore;
  settings: Settings;
  saveSettings: (s: Settings) => Promise<void>;
  usage: Usage | null;
  setUsage: (u: Usage) => void;
  startupError: string | null;
};
const Context = createContext<AppState | null>(null);

export function AppProvider({ config, canConfigure, user, loading, children }: { config: PublicConfig; canConfigure: boolean; user: AppState["user"]; loading: React.ReactNode; children: React.ReactNode }) {
  const url = config.supabase?.url;
  const anonKey = config.supabase?.anonKey;
  const userId = user?.id;
  const supabase = useMemo(() => (url && anonKey ? createBrowserClient(url, anonKey) : null), [url, anonKey]);
  const store = useMemo<DataStore>(() => (supabase && userId ? new SupabaseStore(supabase, userId) : new BrowserStore()), [supabase, userId]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [startupError, setStartupError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    store.getSettings().then(
      (s) => live && setSettings(s),
      (e) => {
        if (!live) return;
        setStartupError(errorMessage(e));
        setSettings(DEFAULT_SETTINGS);
      },
    );
    api<Usage>("/api/usage").then((u) => live && setUsage(u), () => {});
    return () => { live = false; };
  }, [store]);

  const saveSettings = useCallback(async (s: Settings) => {
    await store.saveSettings(s);
    setSettings(s);
  }, [store]);

  if (!settings) return loading;
  return <Context value={{ config, canConfigure, user, supabase, store, settings, saveSettings, usage, setUsage, startupError }}>{children}</Context>;
}

export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
