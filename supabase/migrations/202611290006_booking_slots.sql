-- Booking slots are offered in UTC; requests may share a slot while pending,
-- but only one can be accepted. Existing free-form bookings remain readable.
create table public.booking_slots (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at and ends_at <= starts_at + interval '8 hours')
);
create index booking_slots_store_start_idx on public.booking_slots(store_id, starts_at);
alter table public.booking_slots enable row level security;
revoke all on public.booking_slots from anon, authenticated;
grant select on public.booking_slots to authenticated;
create policy slots_owner_read on public.booking_slots for select to authenticated using (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=(select auth.uid())) or (select public.is_platform_admin()));
alter table public.requests add column slot_id uuid references public.booking_slots(id);
create unique index one_accepted_request_per_slot on public.requests(slot_id) where slot_id is not null and status='accepted';

create function public.add_booking_slot(p_store_id uuid,p_start timestamptz,p_end timestamptz) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.stores where id=p_store_id and owner_id=auth.uid() and status='approved') then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_start is null or p_end is null or p_start<=now() or p_start>now()+interval '365 days' or p_end<p_start+interval '15 minutes' or p_end>p_start+interval '8 hours' then raise exception 'Invalid slot'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_store_id::text,0));
  if exists(select 1 from public.booking_slots where store_id=p_store_id and starts_at<p_end and ends_at>p_start) then raise exception 'Slot overlaps existing availability'; end if;
  insert into public.booking_slots(store_id,starts_at,ends_at) values(p_store_id,p_start,p_end);
end $$;
create function public.remove_booking_slot(p_slot_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.booking_slots b where b.id=p_slot_id and exists(select 1 from public.stores s where s.id=b.store_id and s.owner_id=auth.uid()) and not exists(select 1 from public.requests r where r.slot_id=b.id);
  if not found then raise exception 'Slot not found, forbidden, or has requests' using errcode='42501'; end if;
end $$;
create function public.available_booking_slots(p_store_id uuid) returns table(id uuid,starts_at timestamptz,ends_at timestamptz) language sql stable security definer set search_path = '' as $$
  select b.id,b.starts_at,b.ends_at from public.booking_slots b join public.stores s on s.id=b.store_id where b.store_id=p_store_id and s.status='approved' and b.starts_at>now() and not exists(select 1 from public.requests r where r.slot_id=b.id and r.status='accepted') order by b.starts_at limit 100;
$$;
-- Remove direct inserts: all new requests must pass the slot validation RPC.
revoke insert (store_id, customer_id, kind, description, requested_at) on public.requests from authenticated;
create function public.create_marketplace_request(p_store_id uuid,p_kind text,p_description text,p_slot_id uuid default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_time timestamptz; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_kind not in ('quotation','booking') or p_kind is null or length(trim(coalesce(p_description,''))) not between 1 and 2000 then raise exception 'Invalid request'; end if;
  if not exists(select 1 from public.stores where id=p_store_id and status='approved') then raise exception 'Store unavailable'; end if;
  if p_kind='booking' then
    select b.starts_at into v_time from public.booking_slots b where b.id=p_slot_id and b.store_id=p_store_id and b.starts_at>now() for update;
    if not found or exists(select 1 from public.requests where slot_id=p_slot_id and status='accepted') then raise exception 'Slot unavailable'; end if;
  elsif p_slot_id is not null then raise exception 'Invalid quotation'; end if;
  insert into public.requests(store_id,customer_id,kind,description,requested_at,slot_id) values(p_store_id,auth.uid(),p_kind,trim(p_description),v_time,p_slot_id) returning id into v_id;
  return v_id;
end $$;
create or replace function public.respond_request(p_request_id uuid,p_status text,p_response text) returns void language plpgsql security definer set search_path = '' as $$
declare v_slot uuid; v_start timestamptz;
begin
  if p_status is null or p_status not in ('pending','accepted','declined') or p_response is null or length(p_response)>2000 then raise exception 'Invalid response'; end if;
  select r.slot_id into v_slot from public.requests r where r.id=p_request_id and exists(select 1 from public.stores s where s.id=r.store_id and s.owner_id=auth.uid()) for update;
  if not found then raise exception 'Request not found or forbidden' using errcode='42501'; end if;
  if p_status='accepted' and v_slot is not null then
    select starts_at into v_start from public.booking_slots where id=v_slot for update;
    if v_start<=now() or exists(select 1 from public.requests where slot_id=v_slot and status='accepted' and id<>p_request_id) then raise exception 'Slot unavailable'; end if;
  end if;
  update public.requests set status=p_status,response=p_response where id=p_request_id;
end $$;
revoke all on function public.add_booking_slot(uuid,timestamptz,timestamptz), public.remove_booking_slot(uuid), public.available_booking_slots(uuid), public.create_marketplace_request(uuid,text,text,uuid) from public;
grant execute on function public.available_booking_slots(uuid) to anon,authenticated;
grant execute on function public.add_booking_slot(uuid,timestamptz,timestamptz), public.remove_booking_slot(uuid), public.create_marketplace_request(uuid,text,text,uuid) to authenticated;
