-- Order requests are atomic and unpaid; payment integration must use verified webhooks.
create function public.place_order_request(p_store_id uuid, p_items jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_order_id uuid;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_seen uuid[] := array[]::uuid[];
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'Invalid items'; end if;
  if not exists (select 1 from public.stores where id = p_store_id and status = 'approved') then raise exception 'Store unavailable'; end if;
  insert into public.orders(store_id,customer_id,total) values(p_store_id,auth.uid(),0) returning id into v_order_id;
  for v_item in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' or coalesce(v_item->>'product_id','') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' or coalesce(v_item->>'quantity','') !~ '^[0-9]{1,3}$' then raise exception 'Invalid item'; end if;
    v_qty := (v_item->>'quantity')::integer;
    if v_qty not between 1 and 100 or (v_item->>'product_id')::uuid = any(v_seen) then raise exception 'Invalid quantity or duplicate product'; end if;
    v_seen := array_append(v_seen,(v_item->>'product_id')::uuid);
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and store_id=p_store_id and status='active' and price_type='fixed';
    if not found then raise exception 'Product unavailable'; end if;
    v_total := v_total + v_product.price * v_qty;
    insert into public.order_items(order_id,product_id,name,price,quantity) values(v_order_id,v_product.id,v_product.name,v_product.price,v_qty);
  end loop;
  update public.orders set total=v_total where id=v_order_id;
  return v_order_id;
end $$;

create function public.update_order_status(p_order_id uuid,p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('pending','completed','cancelled') then raise exception 'Invalid status'; end if;
  update public.orders o set status=p_status where o.id=p_order_id and exists(select 1 from public.stores s where s.id=o.store_id and s.owner_id=auth.uid());
  if not found then raise exception 'Order not found or forbidden' using errcode='42501'; end if;
end $$;
create function public.moderate_review(p_review_id uuid,p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_status not in ('approved','rejected') then raise exception 'Invalid status'; end if;
  update public.reviews set status=p_status where id=p_review_id;
  if not found then raise exception 'Review not found'; end if;
  insert into public.audit_log(actor_id,action,store_id,detail) select auth.uid(),'review_moderated',store_id,jsonb_build_object('review_id',id,'status',p_status) from public.reviews where id=p_review_id;
end $$;
create function public.reply_to_review(p_review_id uuid,p_reply text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_reply is null or length(p_reply)>2000 then raise exception 'Invalid reply'; end if;
  update public.reviews r set reply=p_reply where r.id=p_review_id and exists(select 1 from public.stores s where s.id=r.store_id and s.owner_id=auth.uid());
  if not found then raise exception 'Review not found or forbidden' using errcode='42501'; end if;
end $$;
revoke all on function public.place_order_request(uuid,jsonb), public.update_order_status(uuid,text), public.moderate_review(uuid,text), public.reply_to_review(uuid,text) from public;
grant execute on function public.place_order_request(uuid,jsonb), public.update_order_status(uuid,text), public.moderate_review(uuid,text), public.reply_to_review(uuid,text) to authenticated;
