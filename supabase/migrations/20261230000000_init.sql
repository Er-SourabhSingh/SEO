-- RankBoost AI schema. Every table has Row Level Security (R-DATA-2).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text check (char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  default_language text not null default 'English' check (char_length(default_language) <= 40),
  default_platform text not null default 'youtube' check (default_platform in ('youtube', 'instagram')),
  niche text not null default '' check (char_length(niche) <= 120),
  audience text not null default '' check (char_length(audience) <= 200),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'canceled')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.usage_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tool text not null check (char_length(tool) <= 60),
  created_at timestamptz not null default now()
);

-- Results the user chose to keep.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  platform text not null check (platform in ('youtube', 'instagram')),
  content_type text not null default 'Other' check (char_length(content_type) <= 60),
  tool text not null check (char_length(tool) <= 60),
  content text not null default '' check (char_length(content) <= 100000),
  data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatic history of every generation.
create table public.generated_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  platform text not null check (platform in ('youtube', 'instagram')),
  tool text not null check (char_length(tool) <= 60),
  input jsonb not null default '{}',
  output jsonb not null default '{}' check (pg_column_size(output) <= 200000),
  created_at timestamptz not null default now()
);

create table public.keyword_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  keyword text not null check (char_length(keyword) <= 200),
  platform text not null check (platform in ('youtube', 'instagram')),
  source text not null default 'ai' check (char_length(source) <= 40),
  results jsonb not null default '{}' check (pg_column_size(results) <= 200000),
  created_at timestamptz not null default now()
);

create table public.content_calendar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  caption text not null default '' check (char_length(caption) <= 5000),
  platform text not null check (platform in ('youtube', 'instagram')),
  content_type text not null default 'Other' check (char_length(content_type) <= 60),
  status text not null default 'Idea' check (status in ('Idea', 'Draft', 'Ready', 'Published')),
  scheduled_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.seo_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 200),
  platform text not null check (platform in ('youtube', 'instagram')),
  score smallint not null check (score between 0 and 100),
  input jsonb not null default '{}' check (pg_column_size(input) <= 100000),
  report jsonb not null default '{}' check (pg_column_size(report) <= 100000),
  created_at timestamptz not null default now()
);

create index on public.usage_history (user_id, created_at desc);
create index on public.projects (user_id, created_at desc);
create index on public.generated_content (user_id, created_at desc);
create index on public.keyword_history (user_id, created_at desc);
create index on public.content_calendar (user_id, scheduled_date);
create index on public.seo_reports (user_id, created_at desc);

-- Row Level Security -------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_history enable row level security;
alter table public.projects enable row level security;
alter table public.generated_content enable row level security;
alter table public.keyword_history enable row level security;
alter table public.content_calendar enable row level security;
alter table public.seo_reports enable row level security;

-- Explicit grants: nothing for anonymous visitors, read-only billing tables.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.subscriptions, public.usage_history to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select, insert, update on public.user_settings to authenticated;
grant select, insert, update, delete on public.projects, public.generated_content,
  public.keyword_history, public.content_calendar, public.seo_reports to authenticated;
grant all on public.profiles, public.user_settings, public.subscriptions, public.usage_history, public.projects,
  public.generated_content, public.keyword_history, public.content_calendar, public.seo_reports to service_role;

create policy "own profile: read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile: update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own subscription: read" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy "own usage: read" on public.usage_history for select to authenticated using (user_id = (select auth.uid()));

create policy "own settings" on public.user_settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own projects" on public.projects for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own generated content" on public.generated_content for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own keyword history" on public.keyword_history for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own calendar" on public.content_calendar for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own reports" on public.seo_reports for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Plans and limits (keep in step with src/lib/plans.ts) --------------------

create function public.plan_limits(p_plan text, out generations int, out projects int)
language sql immutable set search_path = '' as $$
  select case p_plan when 'business' then 10000 when 'pro' then 2000 else 300 end,
         case p_plan when 'business' then 25000 when 'pro' then 5000 else 200 end;
$$;

create function public.effective_plan(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select s.plan from public.subscriptions s
    where s.user_id = p_user and s.status in ('active', 'trialing')
      and (s.current_period_end is null or s.current_period_end > now())
  ), 'free');
$$;

-- Atomically reserves one generation for the signed-in user.
create function public.consume_generation(p_tool text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_plan text;
  v_limit int;
  v_used int;
  v_id uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  perform pg_advisory_xact_lock(hashtextextended('usage:' || uid::text, 0));
  v_plan := public.effective_plan(uid);
  v_limit := (public.plan_limits(v_plan)).generations;
  select count(*) into v_used from public.usage_history
    where user_id = uid and created_at >= date_trunc('month', now());
  if v_used >= v_limit then
    return jsonb_build_object('allowed', false, 'plan', v_plan, 'used', v_used, 'limit', v_limit);
  end if;
  insert into public.usage_history (user_id, tool) values (uid, left(p_tool, 60)) returning id into v_id;
  return jsonb_build_object('allowed', true, 'plan', v_plan, 'used', v_used + 1, 'limit', v_limit, 'usage_id', v_id);
end;
$$;

create function public.usage_summary() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_plan text;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  v_plan := public.effective_plan(uid);
  return jsonb_build_object(
    'plan', v_plan,
    'used', (select count(*) from public.usage_history where user_id = uid and created_at >= date_trunc('month', now())),
    'limit', (public.plan_limits(v_plan)).generations,
    'projects', (select count(*) from public.projects where user_id = uid),
    'projectLimit', (public.plan_limits(v_plan)).projects);
end;
$$;

create function public.enforce_project_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('projects:' || new.user_id::text, 0));
  if (select count(*) from public.projects where user_id = new.user_id)
     >= (public.plan_limits(public.effective_plan(new.user_id))).projects then
    raise exception 'project_limit_reached';
  end if;
  return new;
end;
$$;
create trigger projects_limit before insert on public.projects
  for each row execute function public.enforce_project_limit();

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger touch before update on public.user_settings for each row execute function public.touch_updated_at();
create trigger touch before update on public.subscriptions for each row execute function public.touch_updated_at();
create trigger touch before update on public.projects for each row execute function public.touch_updated_at();
create trigger touch before update on public.content_calendar for each row execute function public.touch_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
    values (new.id, new.email, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120));
  insert into public.user_settings (user_id) values (new.id);
  insert into public.subscriptions (user_id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only the two user-facing functions are callable through the API.
revoke execute on function public.plan_limits(text), public.effective_plan(uuid), public.consume_generation(text),
  public.usage_summary(), public.enforce_project_limit(), public.touch_updated_at(), public.handle_new_user()
  from public, anon, authenticated;
grant execute on function public.consume_generation(text), public.usage_summary() to authenticated;
