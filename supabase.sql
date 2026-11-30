-- ============================================================
--  Hoot Life — Supabase setup (safe to run more than once)
--  Supabase Dashboard > SQL Editor > New query > paste > Run
-- ============================================================

-- 1) Storage table used by lib/db.ts  (one row: id = 'main')
create table if not exists public.app_state (
  id         text        primary key,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Upgrade older versions of the table, if any
alter table public.app_state add column if not exists updated_at timestamptz not null default now();
alter table public.app_state alter column data set default '{}'::jsonb;

-- Keep updated_at current even for edits made from the Supabase dashboard
create or replace function public.app_state_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists app_state_touch on public.app_state;
create trigger app_state_touch
  before insert or update on public.app_state
  for each row execute function public.app_state_touch();

-- 2) Row Level Security: only the admin email may read/write through the public API
alter table public.app_state enable row level security;
alter table public.app_state force row level security;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'role', '') = 'authenticated'
     and lower(coalesce(auth.jwt() ->> 'email', '')) = 'mohamadouhadech0@gmail.com';
$$;

drop policy if exists "admin_select" on public.app_state;
drop policy if exists "admin_insert" on public.app_state;
drop policy if exists "admin_update" on public.app_state;
drop policy if exists "admin_delete" on public.app_state;

create policy "admin_select" on public.app_state
  for select to authenticated using (public.is_site_admin());

create policy "admin_insert" on public.app_state
  for insert to authenticated with check (public.is_site_admin());

create policy "admin_update" on public.app_state
  for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

create policy "admin_delete" on public.app_state
  for delete to authenticated using (public.is_site_admin());

-- Anonymous visitors get no direct access at all
revoke all on public.app_state from anon;

-- The website server uses SUPABASE_SERVICE_ROLE_KEY, which bypasses RLS by design
-- (service_role has BYPASSRLS). Make sure it keeps full table rights:
grant select, insert, update, delete on public.app_state to service_role;

-- ------------------------------------------------------------
-- NOTES
-- * The site enforces the same rule itself: every /api/admin/* request requires a
--   signed session for ADMIN_EMAIL (middleware.ts + requireAdmin()).
-- * Never expose the service_role key to the browser.
-- * Supabase Auth (optional): Authentication > Users > Add user >
--   email mohamadouhadech0@gmail.com, password of your choice, "Auto Confirm User".
--   Then disable public sign-ups: Authentication > Sign In / Providers > Allow new users to sign up = OFF.
-- * Quick check after the site's first visit:
--     select id, updated_at, jsonb_array_length(data->'matches') as matches from public.app_state;
-- ------------------------------------------------------------
