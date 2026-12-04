-- Konexn Afrika marketplace foundation. No sample accounts or data.
create extension if not exists pgcrypto;

create table public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_members enable row level security;
revoke all on public.admin_members from anon, authenticated;

create function public.is_platform_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.admin_members where user_id = (select auth.uid())); $$;
revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 160),
  phone text not null default '' check (length(phone) <= 60),
  created_at timestamptz not null default now()
);
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  name text not null check (length(name) between 1 and 120),
  type text not null check (length(type) <= 100),
  category text not null check (length(category) <= 120),
  location text not null check (length(location) <= 120),
  city text not null default '' check (length(city) <= 120),
  description text not null default '' check (length(description) <= 3000),
  contact_email text not null default '' check (length(contact_email) <= 254),
  contact_phone text not null default '' check (length(contact_phone) <= 60),
  address text not null default '' check (length(address) <= 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references auth.users(id)
);
create index stores_owner_id_idx on public.stores(owner_id);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  description text not null default '' check (length(description) <= 2000),
  price numeric(12,2) not null default 0 check (price >= 0),
  price_type text not null default 'fixed' check (price_type in ('fixed','on_call')),
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now()
);
create index products_store_id_idx on public.products(store_id);
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  customer_id uuid not null references auth.users(id),
  kind text not null check (kind in ('quotation','booking')),
  description text not null check (length(description) between 1 and 2000),
  requested_at timestamptz,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  response text not null default '' check (length(response) <= 2000),
  created_at timestamptz not null default now(),
  check (kind <> 'booking' or requested_at is not null)
);
create index requests_store_id_idx on public.requests(store_id);
create index requests_customer_id_idx on public.requests(customer_id);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  customer_id uuid not null references auth.users(id),
  status text not null default 'pending' check (status in ('pending','completed','cancelled')),
  total numeric(12,2) not null check (total >= 0),
  payment_status text not null default 'unpaid' check (payment_status = 'unpaid'),
  created_at timestamptz not null default now()
);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  name text not null,
  price numeric(12,2) not null check(price >= 0),
  quantity integer not null check(quantity between 1 and 100)
);
create index orders_store_idx on public.orders(store_id);
create index orders_customer_idx on public.orders(customer_id);
create index order_items_order_idx on public.order_items(order_id);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  customer_id uuid not null references auth.users(id),
  rating integer not null check (rating between 1 and 5),
  comment text not null check (length(comment) between 1 and 2000),
  reply text not null default '' check (length(reply) <= 2000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  customer_id uuid not null references auth.users(id),
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  store_id uuid references public.stores(id),
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.requests enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.messages enable row level security;
alter table public.audit_log enable row level security;

revoke all on public.profiles, public.stores, public.products, public.requests, public.orders, public.order_items, public.reviews, public.messages, public.audit_log from anon, authenticated;
grant select on public.stores, public.products, public.reviews to anon, authenticated;
grant select on public.profiles, public.requests, public.orders, public.order_items, public.messages, public.audit_log to authenticated;
grant insert (id, display_name, phone), update (display_name, phone) on public.profiles to authenticated;
grant insert (owner_id, slug, name, type, category, location, city, description, contact_email, contact_phone, address), update (name, type, category, location, city, description, contact_email, contact_phone, address) on public.stores to authenticated;
grant insert (store_id, name, description, price, price_type, status), update (name, description, price, price_type, status) on public.products to authenticated;
grant insert (store_id, customer_id, kind, description, requested_at) on public.requests to authenticated;
grant insert (store_id, customer_id, rating, comment) on public.reviews to authenticated;
grant insert (store_id, customer_id, body) on public.messages to authenticated;

create policy profiles_select on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_platform_admin()));
create policy profiles_insert on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy stores_read on public.stores for select to anon, authenticated using (status = 'approved' or owner_id = (select auth.uid()) or (select public.is_platform_admin()));
create policy stores_insert on public.stores for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'pending' and featured = false);
create policy stores_update on public.stores for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy products_read on public.products for select to anon, authenticated using (exists (select 1 from public.stores s where s.id = store_id and ((s.status = 'approved' and products.status = 'active') or s.owner_id = (select auth.uid()) or (select public.is_platform_admin()))));
create policy products_insert on public.products for insert to authenticated with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));
create policy products_update on public.products for update to authenticated using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))) with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())));
create policy requests_read on public.requests for select to authenticated using (customer_id = (select auth.uid()) or exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())) or (select public.is_platform_admin()));
create policy requests_insert on public.requests for insert to authenticated with check (customer_id = (select auth.uid()) and status = 'pending' and response = '' and exists(select 1 from public.stores s where s.id = store_id and s.status = 'approved'));
create policy orders_read on public.orders for select to authenticated using (customer_id = (select auth.uid()) or exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())) or (select public.is_platform_admin()));
create policy items_read on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));
create policy reviews_read on public.reviews for select to anon, authenticated using (status = 'approved' and exists(select 1 from public.stores s where s.id = store_id and s.status = 'approved') or customer_id = (select auth.uid()) or exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())) or (select public.is_platform_admin()));
create policy reviews_insert on public.reviews for insert to authenticated with check (customer_id = (select auth.uid()) and status = 'pending' and reply = '' and exists(select 1 from public.stores s where s.id = store_id and s.status = 'approved'));
create policy messages_read on public.messages for select to authenticated using (customer_id = (select auth.uid()) or exists(select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid())) or (select public.is_platform_admin()));
create policy messages_insert on public.messages for insert to authenticated with check (customer_id = (select auth.uid()) and exists(select 1 from public.stores s where s.id = store_id and s.status = 'approved'));
create policy audit_read on public.audit_log for select to authenticated using ((select public.is_platform_admin()));

create function public.moderate_store(p_store_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
 if p_status not in ('approved','rejected','suspended') then raise exception 'Invalid status'; end if;
 update public.stores set status=p_status, approved_at=case when p_status='approved' then now() else approved_at end, approved_by=case when p_status='approved' then auth.uid() else approved_by end where id=p_store_id;
 if not found then raise exception 'Store not found'; end if;
 insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'store_moderated',p_store_id,jsonb_build_object('status',p_status));
end $$;
create function public.respond_request(p_request_id uuid, p_status text, p_response text) returns void
language plpgsql security definer set search_path = '' as $$
begin
 if p_status not in ('pending','accepted','declined') or p_response is null or length(p_response)>2000 then raise exception 'Invalid response'; end if;
 update public.requests r set status=p_status, response=p_response where r.id=p_request_id and exists(select 1 from public.stores s where s.id=r.store_id and s.owner_id=auth.uid());
 if not found then raise exception 'Request not found or forbidden' using errcode='42501'; end if;
end $$;
revoke all on function public.moderate_store(uuid,text), public.respond_request(uuid,text,text) from public;
grant execute on function public.moderate_store(uuid,text), public.respond_request(uuid,text,text) to authenticated;
