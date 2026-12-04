-- Count unclassified pages in a single category; no individual paths are sent.
-- The existing analytics_admin_read RLS policy limits reads to platform admins.
create or replace function public.record_public_page_view(p_page text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'utc')::date;
begin
  if p_page is null or p_page not in ('home','businesses','storefront','about','contact','blog','faqs','other') then raise exception 'Invalid page'; end if;
  insert into public.site_page_views(view_date, page, views) values(v_day, p_page, 1)
    on conflict(view_date, page) do update set views = public.site_page_views.views + 1;
  delete from public.site_page_views where view_date < v_day - 29;
end $$;
revoke all on function public.record_public_page_view(text) from public;
grant execute on function public.record_public_page_view(text) to anon, authenticated;
