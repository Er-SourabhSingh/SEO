"use client";
import { useCallback, useEffect, useState } from "react";
import type { NewRow, TableName, Tables } from "@/lib/data/store";
import { useApp } from "./app-context";
import { errorMessage } from "./copy";

/** Loads one table and keeps the list in step with changes. Mutations throw on failure. */
export function useCollection<T extends TableName>(table: T, limit?: number) {
  const { store } = useApp();
  const [rows, setRows] = useState<Tables[T][] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => store.list(table, limit).then(
    (r) => { setRows(r); setError(null); },
    (e) => setError(errorMessage(e)),
  ), [store, table, limit]);
  useEffect(() => { void load(); }, [load]);

  const insert = useCallback(async (row: NewRow<T>) => {
    const saved = await store.insert(table, row);
    setRows((r) => [saved, ...(r ?? [])]);
    return saved;
  }, [store, table]);
  const update = useCallback(async (id: string, patch: Partial<NewRow<T>>) => {
    await store.update(table, id, patch);
    setRows((r) => (r ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }, [store, table]);
  const remove = useCallback(async (id: string) => {
    await store.remove(table, id);
    setRows((r) => (r ?? []).filter((x) => x.id !== id));
  }, [store, table]);

  return { rows: rows ?? [], loading: rows === null && !error, error, reload: load, insert, update, remove };
}
