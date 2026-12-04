-- Trusted operators may pre-authorize an email before its account exists.
-- Only a confirmed account with that email receives access. No browser role
-- may read or modify the allowlist; do not put specific addresses in migrations.
create table public.admin_email_allowlist (
  email text primary key check (email=lower(trim(email)) and length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  created_at timestamptz not null default now()
);
alter table public.admin_email_allowlist enable row level security;
revoke all on public.admin_email_allowlist from public, anon, authenticated;

create or replace function public.is_platform_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admin_members where user_id = (select auth.uid()))
    or exists (
      select 1 from auth.users u join public.admin_email_allowlist a on a.email=lower(u.email)
      where u.id=(select auth.uid()) and u.email_confirmed_at is not null
    );
$$;
