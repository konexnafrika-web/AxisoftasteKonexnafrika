-- Admin-managed announcement; public can read only enabled announcements.
create table public.platform_announcement (
  id boolean primary key default true check (id),
  message text not null default '' check (length(message) <= 280),
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.platform_announcement enable row level security;
revoke all on public.platform_announcement from anon, authenticated;
grant select on public.platform_announcement to anon, authenticated;
create policy announcement_read on public.platform_announcement for select to anon, authenticated
  using (enabled or (select public.is_platform_admin()));

create function public.set_platform_announcement(p_message text, p_enabled boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_message text := trim(coalesce(p_message, ''));
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_enabled is null or length(v_message) > 280 or (p_enabled and length(v_message) = 0) then raise exception 'Invalid announcement'; end if;
  insert into public.platform_announcement(id, message, enabled, updated_at, updated_by)
    values (true, v_message, p_enabled, now(), auth.uid())
    on conflict (id) do update set message = excluded.message, enabled = excluded.enabled, updated_at = excluded.updated_at, updated_by = excluded.updated_by;
  insert into public.audit_log(actor_id, action, detail)
    values (auth.uid(), 'announcement_updated', jsonb_build_object('enabled', p_enabled, 'message', v_message));
end $$;
revoke all on function public.set_platform_announcement(text, boolean) from public;
grant execute on function public.set_platform_announcement(text, boolean) to authenticated;

-- Approximate page views, not unique visitors. No IP, user ID, query string,
-- referrer, cookies or session identifiers are stored. A fixed allowlist keeps
-- aggregate cardinality bounded; public events are untrusted and can be inflated.
create table public.site_page_views (
  view_date date not null,
  page text not null,
  views bigint not null default 0 check (views >= 0),
  primary key(view_date, page)
);
alter table public.site_page_views enable row level security;
revoke all on public.site_page_views from anon, authenticated;
grant select on public.site_page_views to authenticated;
create policy analytics_admin_read on public.site_page_views for select to authenticated using ((select public.is_platform_admin()));
create function public.record_public_page_view(p_page text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'utc')::date;
begin
  if p_page is null or p_page not in ('home','businesses','storefront','about','contact','blog','faqs') then raise exception 'Invalid page'; end if;
  insert into public.site_page_views(view_date, page, views) values(v_day, p_page, 1)
    on conflict(view_date, page) do update set views = public.site_page_views.views + 1;
  delete from public.site_page_views where view_date < v_day - 29;
end $$;
revoke all on function public.record_public_page_view(text) from public;
grant execute on function public.record_public_page_view(text) to anon, authenticated;
