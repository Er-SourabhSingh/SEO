import type { SupabaseClient } from "@supabase/supabase-js";
import type { Platform, ToolResult } from "@/lib/types";
import type { SeoInput, SeoReport } from "@/lib/seo/analyzer";

type Row = { id: string; created_at: string };
export type Project = Row & { title: string; platform: Platform; content_type: string; tool: string; content: string; data: ToolResult | null; updated_at: string };
export type Generation = Row & { title: string; platform: Platform; tool: string; input: Record<string, unknown>; output: ToolResult };
export type KeywordEntry = Row & { keyword: string; platform: Platform; source: string; results: ToolResult };
export const STATUSES = ["Idea", "Draft", "Ready", "Published"] as const;
export type CalendarItem = Row & { title: string; caption: string; platform: Platform; content_type: string; status: (typeof STATUSES)[number]; scheduled_date: string };
export type ReportEntry = Row & { title: string; platform: Platform; score: number; input: SeoInput; report: SeoReport };

export type Tables = {
  projects: Project;
  generated_content: Generation;
  keyword_history: KeywordEntry;
  content_calendar: CalendarItem;
  seo_reports: ReportEntry;
};
export type TableName = keyof Tables;
export type NewRow<T extends TableName> = Omit<Tables[T], "id" | "created_at" | "updated_at">;

export type Settings = { full_name: string; default_language: string; default_platform: Platform; niche: string; audience: string };
export const DEFAULT_SETTINGS: Settings = { full_name: "", default_language: "English", default_platform: "youtube", niche: "", audience: "" };

export interface DataStore {
  list<T extends TableName>(table: T, limit?: number): Promise<Tables[T][]>;
  count(table: TableName): Promise<number>;
  insert<T extends TableName>(table: T, row: NewRow<T>): Promise<Tables[T]>;
  update<T extends TableName>(table: T, id: string, patch: Partial<NewRow<T>>): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
}

const friendly = (message: string) =>
  /project_limit_reached/.test(message) ? "You have reached your plan's saved project limit. Delete some projects to save new ones."
  : /find the table|schema cache/i.test(message) ? "The database tables are missing. Apply the migration in supabase/migrations."
  : /JWT|permission denied|row-level security/i.test(message) ? "Your session has ended. Log in again."
  : "The database could not complete that. Try again.";

/** Row Level Security limits every query to the signed-in user. */
export class SupabaseStore implements DataStore {
  constructor(private db: SupabaseClient, private userId: string) {}

  private check(error: { message: string } | null) {
    if (error) {
      console.error("[store]", error.message);
      throw new Error(friendly(error.message));
    }
  }
  async list<T extends TableName>(table: T, limit = 500) {
    const { data, error } = await this.db.from(table).select("*").order("created_at", { ascending: false }).limit(limit);
    this.check(error);
    return data as unknown as Tables[T][];
  }
  async count(table: TableName) {
    const { count, error } = await this.db.from(table).select("id", { count: "exact", head: true });
    this.check(error);
    return count ?? 0;
  }
  async insert<T extends TableName>(table: T, row: NewRow<T>) {
    const { data, error } = await this.db.from(table).insert(row as never).select().single();
    this.check(error);
    return data as Tables[T];
  }
  async update<T extends TableName>(table: T, id: string, patch: Partial<NewRow<T>>) {
    const { error } = await this.db.from(table).update(patch as never).eq("id", id).select("id").single();
    this.check(error);
  }
  async remove(table: TableName, id: string) {
    const { error } = await this.db.from(table).delete().eq("id", id);
    this.check(error);
  }
  async getSettings() {
    const [profile, settings] = await Promise.all([
      this.db.from("profiles").select("full_name").eq("id", this.userId).maybeSingle(),
      this.db.from("user_settings").select("default_language, default_platform, niche, audience").eq("user_id", this.userId).maybeSingle(),
    ]);
    this.check(profile.error ?? settings.error);
    return { ...DEFAULT_SETTINGS, ...settings.data, full_name: profile.data?.full_name ?? "" } as Settings;
  }
  async saveSettings({ full_name, ...rest }: Settings) {
    const [a, b] = await Promise.all([
      this.db.from("profiles").update({ full_name }).eq("id", this.userId),
      this.db.from("user_settings").upsert({ user_id: this.userId, ...rest }),
    ]);
    this.check(a.error ?? b.error);
  }
}

/** Demo mode: everything stays in this browser. */
export class BrowserStore implements DataStore {
  private read<T>(name: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(`rankboost:${name}`) ?? "") as T;
    } catch {
      return fallback;
    }
  }
  private write(name: string, value: unknown) {
    try {
      localStorage.setItem(`rankboost:${name}`, JSON.stringify(value));
    } catch {
      throw new Error("This browser's storage is full. Delete some saved items.");
    }
  }
  async list<T extends TableName>(table: T, limit = 500) {
    return this.read<Tables[T][]>(table, []).slice(0, limit);
  }
  async count(table: TableName) {
    return this.read<unknown[]>(table, []).length;
  }
  async insert<T extends TableName>(table: T, row: NewRow<T>) {
    const now = new Date().toISOString();
    const saved = { ...row, id: crypto.randomUUID(), created_at: now, updated_at: now } as unknown as Tables[T];
    const rows = [saved, ...this.read<Tables[T][]>(table, [])];
    this.write(table, table === "generated_content" || table === "keyword_history" ? rows.slice(0, 200) : rows);
    return saved;
  }
  async update<T extends TableName>(table: T, id: string, patch: Partial<NewRow<T>>) {
    this.write(table, this.read<Tables[T][]>(table, []).map((r) => (r.id === id ? { ...r, ...patch, updated_at: new Date().toISOString() } : r)));
  }
  async remove(table: TableName, id: string) {
    this.write(table, this.read<Row[]>(table, []).filter((r) => r.id !== id));
  }
  async getSettings() {
    return { ...DEFAULT_SETTINGS, ...this.read<Partial<Settings>>("settings", {}) };
  }
  async saveSettings(s: Settings) {
    this.write("settings", s);
  }
}
