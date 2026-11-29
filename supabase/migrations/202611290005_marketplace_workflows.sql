-- Preview workflows: user profiles, message replies, in-app alerts, category
-- application controls, and subdomain requests. No DNS or billing is implied.
alter table public.profiles add column address text not null default '' check (length(address) <= 500);
grant insert (address), update (address) on public.profiles to authenticated;
alter table public.messages add column reply text not null default '' check (length(reply) <= 2000);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(body) between 1 and 300),
  href text not null check (href in ('/account','/vendor')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);
alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy notifications_read on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.workflow_notification() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  if tg_table_name = 'messages' then
    if tg_op = 'INSERT' then
      select owner_id into v_owner from public.stores where id = new.store_id;
      if v_owner <> new.customer_id then insert into public.notifications(user_id,body,href) values(v_owner,'You received a customer message.','/vendor'); end if;
    elsif new.reply is distinct from old.reply and new.reply <> '' then
      insert into public.notifications(user_id,body,href) values(new.customer_id,'A business replied to your message.','/account');
    end if;
  elsif tg_table_name = 'requests' then
    if tg_op = 'INSERT' then
      select owner_id into v_owner from public.stores where id = new.store_id;
      if v_owner <> new.customer_id then insert into public.notifications(user_id,body,href) values(v_owner,'You received a quote or booking request.','/vendor'); end if;
    elsif (new.status, new.response) is distinct from (old.status, old.response) then
      insert into public.notifications(user_id,body,href) values(new.customer_id,'A business updated your quote or booking request.','/account');
    end if;
  elsif tg_table_name = 'stores' and tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifications(user_id,body,href) values(new.owner_id,'Your storefront status is now ' || new.status || '.','/vendor');
  end if;
  return new;
end $$;
revoke all on function public.workflow_notification() from public;
create trigger message_notification after insert or update of reply on public.messages for each row execute function public.workflow_notification();
create trigger request_notification after insert or update of status, response on public.requests for each row execute function public.workflow_notification();
create trigger store_notification after update of status on public.stores for each row execute function public.workflow_notification();

create function public.reply_to_message(p_message_id uuid, p_reply text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_reply is null or length(trim(p_reply)) not between 1 and 2000 then raise exception 'Invalid reply'; end if;
  update public.messages m set reply = trim(p_reply) where m.id=p_message_id and exists (select 1 from public.stores s where s.id=m.store_id and s.owner_id=auth.uid());
  if not found then raise exception 'Message not found or forbidden' using errcode='42501'; end if;
end $$;
revoke all on function public.reply_to_message(uuid,text) from public;
grant execute on function public.reply_to_message(uuid,text) to authenticated;

-- An absent row means new applications are enabled for that category.
create table public.category_controls (
  category text primary key check (length(category) between 1 and 120),
  applications_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.category_controls enable row level security;
revoke all on public.category_controls from anon, authenticated;
grant select on public.category_controls to anon, authenticated;
create policy category_controls_read on public.category_controls for select to anon, authenticated using (true);
create function public.category_accepts_applications(p_category text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select applications_enabled from public.category_controls where category=p_category), true);
$$;
revoke all on function public.category_accepts_applications(text) from public;
grant execute on function public.category_accepts_applications(text) to anon, authenticated;
drop policy stores_insert on public.stores;
create policy stores_insert on public.stores for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'pending' and featured = false and public.category_accepts_applications(category));
create function public.set_category_applications(p_category text, p_enabled boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_category is null or p_category !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_category)>120 or p_enabled is null then raise exception 'Invalid category'; end if;
  insert into public.category_controls(category,applications_enabled) values(p_category,p_enabled) on conflict(category) do update set applications_enabled=excluded.applications_enabled,updated_at=now();
  insert into public.audit_log(actor_id,action,detail) values(auth.uid(),'category_applications_updated',jsonb_build_object('category',p_category,'enabled',p_enabled));
end $$;
revoke all on function public.set_category_applications(text,boolean) from public;
grant execute on function public.set_category_applications(text,boolean) to authenticated;

create table public.subdomain_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  label text not null unique check (label ~ '^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$'),
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(store_id)
);
alter table public.subdomain_requests enable row level security;
revoke all on public.subdomain_requests from anon, authenticated;
grant select on public.subdomain_requests to authenticated;
create policy subdomain_requests_read on public.subdomain_requests for select to authenticated using ((select public.is_platform_admin()) or exists(select 1 from public.stores s where s.id=store_id and s.owner_id=(select auth.uid())));
create function public.request_subdomain(p_store_id uuid,p_label text) returns void language plpgsql security definer set search_path = '' as $$
declare v_label text := lower(trim(coalesce(p_label,'')));
begin
  if auth.uid() is null or not exists(select 1 from public.stores where id=p_store_id and owner_id=auth.uid() and status='approved') then raise exception 'Approved store required' using errcode='42501'; end if;
  if v_label !~ '^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$' or v_label in ('www','admin','api','mail','app','account','support','help','login','signup','vendor','store','stores') then raise exception 'Invalid or reserved label'; end if;
  insert into public.subdomain_requests(store_id,label) values(p_store_id,v_label)
    on conflict(store_id) do update set label=excluded.label,status='pending',updated_at=now()
      where public.subdomain_requests.status='rejected';
  if not found then raise exception 'An active request already exists'; end if;
end $$;
create function public.moderate_subdomain(p_id uuid,p_status text) returns void language plpgsql security definer set search_path = '' as $$
declare v_store uuid;
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_status not in ('approved','rejected') then raise exception 'Invalid status'; end if;
  update public.subdomain_requests set status=p_status,updated_at=now() where id=p_id returning store_id into v_store;
  if not found then raise exception 'Request not found'; end if;
  insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'subdomain_request_moderated',v_store,jsonb_build_object('request_id',p_id,'status',p_status));
  insert into public.notifications(user_id,body,href) select owner_id,'Your subdomain request was ' || p_status || '. Approval does not activate DNS.','/vendor' from public.stores where id=v_store;
end $$;
revoke all on function public.request_subdomain(uuid,text), public.moderate_subdomain(uuid,text) from public;
grant execute on function public.request_subdomain(uuid,text), public.moderate_subdomain(uuid,text) to authenticated;
