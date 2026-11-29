-- Public counters include only approved storefronts and their active products.
-- SECURITY INVOKER preserves row-level security for every caller.
create function public.public_marketplace_counts()
returns table (businesses bigint, listings bigint, locations bigint)
language sql stable security invoker set search_path = ''
as $$
  select
    (select count(*) from public.stores s where s.status = 'approved'),
    (select count(*) from public.products p join public.stores s on s.id = p.store_id
      where p.status = 'active' and s.status = 'approved'),
    (select count(distinct lower(trim(s.location))) from public.stores s
      where s.status = 'approved' and trim(s.location) <> '');
$$;
revoke all on function public.public_marketplace_counts() from public;
grant execute on function public.public_marketplace_counts() to anon, authenticated;
