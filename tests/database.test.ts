import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { PLANS } from "@/lib/plans";

// Runs the real migration on an in-process Postgres with a minimal copy of Supabase's auth schema.
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const TABLES = ["profiles", "projects", "generated_content", "keyword_history", "content_calendar", "seo_reports", "user_settings", "subscriptions", "usage_history"];
const db = new PGlite();

async function as<T = Record<string, unknown>>(user: string | null, sql: string) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${user ?? ""}', false); set role ${user ? "authenticated" : "anon"};`);
  try {
    return await db.query<T>(sql);
  } finally {
    await db.exec("reset role");
  }
}
const project = (title: string) => `insert into projects (title, platform, tool) values ('${title}', 'youtube', 'Titles') returning id`;

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth, public to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  await db.exec(readFileSync("supabase/migrations/20261230000000_init.sql", "utf8"));
  await db.exec(`insert into auth.users values ('${A}', 'a@x.test', '{"full_name":"Asha"}'), ('${B}', 'b@x.test', '{}')`);
});

describe("R-DATA database rules", () => {
  it("creates every table with RLS on", async () => {
    const { rows } = await db.query<{ relname: string }>("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity");
    expect(rows.map((r) => r.relname).sort()).toEqual([...TABLES].sort());
  });
  it("sets up new users", async () => {
    expect((await as(A, "select full_name from profiles")).rows).toEqual([{ full_name: "Asha" }]);
    expect((await as(A, "select plan from subscriptions")).rows).toEqual([{ plan: "free" }]);
  });
  it("keeps users out of each other's data", async () => {
    const { rows: [{ id }] } = await as<{ id: string }>(A, project("mine"));
    expect((await as(B, "select * from projects")).rows).toHaveLength(0);
    expect((await as(B, `update projects set title = 'x' where id = '${id}'`)).affectedRows).toBe(0);
    expect((await as(B, `delete from projects where id = '${id}'`)).affectedRows).toBe(0);
    await expect(as(B, `insert into projects (user_id, title, platform, tool) values ('${A}', 'x', 'youtube', 't')`)).rejects.toThrow(/row-level security/);
    await expect(as(A, `update projects set user_id = '${B}' where id = '${id}'`)).rejects.toThrow(/row-level security/);
  });
  it("gives signed-out visitors nothing", async () => {
    for (const t of TABLES) await expect(as(null, `select * from ${t}`)).rejects.toThrow(/permission denied/);
    await expect(as(null, "select consume_generation('x')")).rejects.toThrow(/permission denied/);
  });
  it("stops users changing their plan or usage", async () => {
    await expect(as(A, "update subscriptions set plan = 'business'")).rejects.toThrow(/permission denied/);
    await expect(as(A, "insert into subscriptions (user_id, plan) values (auth.uid(), 'pro')")).rejects.toThrow(/permission denied/);
    await as(A, "select consume_generation('titles')");
    await expect(as(A, "delete from usage_history")).rejects.toThrow(/permission denied/);
    await expect(as(A, `select effective_plan('${B}')`)).rejects.toThrow(/permission denied/);
    await expect(as(A, "update profiles set email = 'admin@x.test'")).rejects.toThrow(/permission denied/);
  });
  it("matches the limits in plans.ts", async () => {
    for (const p of PLANS) expect((await db.query(`select * from plan_limits('${p.id}')`)).rows).toEqual([{ generations: p.generations, projects: p.projects }]);
  });
  it("enforces the monthly generation limit and honours upgrades", async () => {
    await db.exec(`insert into usage_history (user_id, tool) select '${B}', 't' from generate_series(1, 299)`);
    const use = async () => (await as<{ r: { allowed: boolean; used: number } }>(B, "select consume_generation('t') as r")).rows[0].r;
    expect(await use()).toMatchObject({ allowed: true, used: 300 });
    expect(await use()).toMatchObject({ allowed: false, used: 300 });
    await db.exec(`update subscriptions set plan = 'pro' where user_id = '${B}'`);
    expect(await use()).toMatchObject({ allowed: true, plan: "pro" });
    await db.exec(`update subscriptions set current_period_end = now() - interval '1 day' where user_id = '${B}'`);
    expect(await use()).toMatchObject({ allowed: false, plan: "free" });
  });
  it("enforces the saved project limit", async () => {
    await as(B, "insert into projects (title, platform, tool) select 'p' || i, 'youtube', 't' from generate_series(1, 200) i");
    await expect(as(B, project("one too many"))).rejects.toThrow(/project_limit_reached/);
  });
  it("deletes everything with the account", async () => {
    await db.exec(`delete from auth.users where id = '${B}'`);
    expect((await db.query(`select 1 from projects where user_id = '${B}'`)).rows).toHaveLength(0);
  });
});
