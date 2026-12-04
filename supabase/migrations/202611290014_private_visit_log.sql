-- Detailed visit records contain personal data. Never grant browser roles table
-- access. Recording is restricted to the server-side Supabase service role;
-- the account ID comes from the server's verified auth.getUser(), not the body.
create extension if not exists pg_cron;
create table public.private_visit_log (
  id bigint generated always as identity primary key,
  visited_at timestamptz not null default now(),
  page text not null check (page in ('home','businesses','storefront','about','contact','blog','faqs','other')),
  ip_address inet not null,
  user_id uuid references auth.users(id) on delete set null,
  signed_in boolean not null default false,
  check (signed_in or user_id is null)
);
create index private_visit_log_time_idx on public.private_visit_log(visited_at desc,id desc);
create index private_visit_log_ip_time_idx on public.private_visit_log(ip_address,visited_at desc);
alter table public.private_visit_log enable row level security;
revoke all on public.private_visit_log from public, anon, authenticated;
revoke all on sequence public.private_visit_log_id_seq from public, anon, authenticated;

-- At most 60 accepted events per address per minute. This is a storage-abuse
-- safeguard, not a comprehensive edge rate limiter or proof of real traffic.
create function public.record_private_visit(p_page text, p_ip inet, p_user uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_page is null or p_page not in ('home','businesses','storefront','about','contact','blog','faqs','other') or p_ip is null or masklen(p_ip) not in (32,128) then
    raise exception 'Invalid visit';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_ip::text, 0));
  if (select count(*) from public.private_visit_log where ip_address=p_ip and visited_at>now()-interval '1 minute') >= 60 then return; end if;
  insert into public.private_visit_log(page,ip_address,user_id,signed_in) values(p_page,p_ip,p_user,p_user is not null);
end $$;
revoke all on function public.record_private_visit(text,inet,uuid) from public, anon, authenticated;
grant execute on function public.record_private_visit(text,inet,uuid) to service_role;

-- The definer function is the only application read path. Access is checked at
-- request time and each page view of the report is recorded without personal data.
create function public.admin_visit_log(p_page integer default 1)
returns table(visit_id bigint, visited_at timestamptz, page text, ip_address text, signed_in boolean, user_id uuid, email text, display_name text)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_page is null or p_page not between 1 and 10000 then raise exception 'Invalid page'; end if;
  insert into public.audit_log(actor_id,action,detail) values(auth.uid(),'visitor_log_accessed',jsonb_build_object('page',p_page));
  return query select v.id,v.visited_at,v.page,host(v.ip_address),v.signed_in,v.user_id,u.email::text,p.display_name
    from public.private_visit_log v left join auth.users u on u.id=v.user_id left join public.profiles p on p.id=v.user_id
    where v.visited_at >= now()-interval '30 days'
    order by v.visited_at desc,v.id desc limit 51 offset (p_page-1)*50;
end $$;
revoke all on function public.admin_visit_log(integer) from public, anon;
grant execute on function public.admin_visit_log(integer) to authenticated;

-- Delete expired entries even during quiet periods, rather than depending on
-- new visits. This cannot erase provider logs or backups.
select cron.schedule('konexn-visit-log-retention', '17 3 * * *', $$delete from public.private_visit_log where visited_at < now()-interval '30 days'$$);
