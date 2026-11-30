-- Self-reported business registration is private to the owner and admins.
-- It is not evidence of licensing or verification.
create table public.store_registration (
  store_id uuid primary key references public.stores(id) on delete cascade,
  registration_status text not null check (registration_status in ('registered', 'unregistered', 'unsure'))
);
alter table public.store_registration enable row level security;
revoke all on public.store_registration from public, anon, authenticated;
grant select, insert on public.store_registration to authenticated;
grant update (registration_status) on public.store_registration to authenticated;
create policy registration_read on public.store_registration for select to authenticated
  using ((select public.is_platform_admin()) or exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));
create policy registration_insert on public.store_registration for insert to authenticated
  with check (exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));
create policy registration_update on public.store_registration for update to authenticated
  using (exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())))
  with check (exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));

-- The application and its registration response are created in one transaction.
-- SECURITY INVOKER retains the store and category RLS policies and column grants.
create function public.create_store_application(p_store jsonb, p_registration_status text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_store_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_registration_status is null or p_registration_status not in ('registered', 'unregistered', 'unsure') then raise exception 'Invalid registration status'; end if;
  insert into public.stores(owner_id, slug, name, type, category, location, city, description, contact_email, contact_phone, address)
  values(auth.uid(), p_store->>'slug', p_store->>'name', p_store->>'type', p_store->>'category', p_store->>'location',
    coalesce(p_store->>'city',''), coalesce(p_store->>'description',''), coalesce(p_store->>'contact_email',''), coalesce(p_store->>'contact_phone',''), coalesce(p_store->>'address',''))
  returning id into v_store_id;
  insert into public.store_registration(store_id, registration_status) values(v_store_id, p_registration_status);
  return v_store_id;
end $$;
revoke all on function public.create_store_application(jsonb,text) from public, anon;
grant execute on function public.create_store_application(jsonb,text) to authenticated;

create function public.set_store_registration_status(p_store_id uuid, p_status text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_status is null or p_status not in ('registered', 'unregistered', 'unsure') then raise exception 'Invalid registration status'; end if;
  insert into public.store_registration(store_id,registration_status) values(p_store_id,p_status)
    on conflict(store_id) do update set registration_status=excluded.registration_status;
end $$;
revoke all on function public.set_store_registration_status(uuid,text) from public, anon;
grant execute on function public.set_store_registration_status(uuid,text) to authenticated;
