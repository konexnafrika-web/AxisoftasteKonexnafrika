-- Admin-only order snapshots. An order is not a payment: this preview's orders
-- are all unpaid and no payment provider or payment ledger is configured.
create function public.admin_order_report(p_page integer default 1)
returns table(order_id uuid, created_at timestamptz, customer_id uuid, customer_email text, store_id uuid, store_name text, status text, payment_status text, requested_total numeric, items jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_page is null or p_page not between 1 and 10000 then raise exception 'Invalid page'; end if;
  return query
    select o.id,o.created_at,o.customer_id,u.email::text,o.store_id,s.name,o.status,o.payment_status,o.total,
      coalesce((select jsonb_agg(jsonb_build_object('product_id',i.product_id,'name',i.name,'quantity',i.quantity,'unit_price',i.price) order by i.id) from public.order_items i where i.order_id=o.id),'[]'::jsonb)
    from public.orders o join public.stores s on s.id=o.store_id left join auth.users u on u.id=o.customer_id
    order by o.created_at desc,o.id desc limit 31 offset ((p_page-1)*30);
end $$;
revoke all on function public.admin_order_report(integer) from public;
grant execute on function public.admin_order_report(integer) to authenticated;
create index orders_created_id_idx on public.orders(created_at desc,id desc);
create index audit_log_created_id_idx on public.audit_log(created_at desc,id desc);

-- Records operation metadata and item price snapshots, not message text,
-- addresses, access tokens, payment credentials or other sensitive content.
-- All writes happen in the same transaction as the originating operation.
create function public.audit_marketplace_activity() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_action text; v_store uuid; v_detail jsonb;
begin
  if tg_table_name='orders' then
    v_store:=new.store_id;
    if tg_op='UPDATE' and tg_argv[0]='total' then
      v_action:='order_request_total_set';
      v_detail:=jsonb_build_object('order_id',new.id,'customer_id',new.customer_id,'requested_total_usd',new.total,'payment_status',new.payment_status);
    elsif tg_op='UPDATE' and new.status is distinct from old.status then
      v_action:='order_status_changed';
      v_detail:=jsonb_build_object('order_id',new.id,'customer_id',new.customer_id,'from',old.status,'to',new.status,'payment_status',new.payment_status);
    elsif tg_op='INSERT' then
      v_action:='order_request_created';
      v_detail:=jsonb_build_object('order_id',new.id,'customer_id',new.customer_id,'payment_status',new.payment_status);
    end if;
  elsif tg_table_name='order_items' then
    select store_id into v_store from public.orders where id=new.order_id;
    v_action:='order_request_item_added';
    v_detail:=jsonb_build_object('order_id',new.order_id,'product_id',new.product_id,'quantity',new.quantity,'unit_price_usd',new.price,'line_total_usd',new.price*new.quantity);
  elsif tg_table_name='stores' then
    v_store:=new.id;
    if tg_op='INSERT' then v_action:='store_application_created'; v_detail:=jsonb_build_object('owner_id',new.owner_id,'status',new.status);
    elsif (new.name,new.description,new.contact_email,new.contact_phone,new.address,new.cover_path) is distinct from (old.name,old.description,old.contact_email,old.contact_phone,old.address,old.cover_path) then v_action:='store_profile_updated'; v_detail:=jsonb_build_object('owner_id',new.owner_id); end if;
  elsif tg_table_name='products' then
    v_store:=new.store_id;
    if tg_op='INSERT' then v_action:='listing_created';
    elsif (new.name,new.description,new.price,new.price_type,new.status) is distinct from (old.name,old.description,old.price,old.price_type,old.status) then v_action:='listing_updated'; end if;
    v_detail:=jsonb_build_object('product_id',new.id,'status',new.status,'price_type',new.price_type,'price_usd',new.price);
  elsif tg_table_name='requests' then
    v_store:=new.store_id;
    if tg_op='INSERT' then v_action:='customer_request_created';
    elsif (new.status,new.response) is distinct from (old.status,old.response) then v_action:='customer_request_updated'; end if;
    v_detail:=jsonb_build_object('request_id',new.id,'customer_id',new.customer_id,'kind',new.kind,'status',new.status,'slot_id',new.slot_id);
  elsif tg_table_name='messages' then
    v_store:=new.store_id;
    if tg_op='INSERT' then v_action:='message_created';
    elsif new.reply is distinct from old.reply then v_action:='message_replied'; end if;
    v_detail:=jsonb_build_object('message_id',new.id,'customer_id',new.customer_id);
  elsif tg_table_name='reviews' then
    v_store:=new.store_id;
    if tg_op='INSERT' then v_action:='review_submitted';
    elsif new.reply is distinct from old.reply then v_action:='review_replied'; end if;
    v_detail:=jsonb_build_object('review_id',new.id,'customer_id',new.customer_id,'rating',new.rating);
  elsif tg_table_name='subdomain_requests' then
    v_store:=new.store_id;
    if tg_op='INSERT' or new.label is distinct from old.label then v_action:='subdomain_requested'; v_detail:=jsonb_build_object('request_id',new.id,'label',new.label,'status',new.status); end if;
  elsif tg_table_name='booking_slots' then
    if tg_op='DELETE' then v_store:=old.store_id; v_detail:=jsonb_build_object('slot_id',old.id,'starts_at',old.starts_at,'ends_at',old.ends_at); v_action:='booking_slot_removed';
    else v_store:=new.store_id; v_detail:=jsonb_build_object('slot_id',new.id,'starts_at',new.starts_at,'ends_at',new.ends_at); v_action:='booking_slot_added'; end if;
  elsif tg_table_name='profiles' then
    if tg_op='INSERT' then v_action:='customer_profile_created';
    elsif (new.display_name,new.phone,new.address) is distinct from (old.display_name,old.phone,old.address) then v_action:='customer_profile_updated'; end if;
    v_detail:=jsonb_build_object('user_id',new.id);
  end if;
  if v_action is not null then insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),v_action,v_store,v_detail); end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.audit_marketplace_activity() from public;
create trigger audit_orders after insert or update of status on public.orders for each row execute function public.audit_marketplace_activity();
create trigger audit_order_total after update of total on public.orders for each row execute function public.audit_marketplace_activity('total');
create trigger audit_order_items after insert on public.order_items for each row execute function public.audit_marketplace_activity();
create trigger audit_stores after insert or update on public.stores for each row execute function public.audit_marketplace_activity();
create trigger audit_products after insert or update on public.products for each row execute function public.audit_marketplace_activity();
create trigger audit_requests after insert or update on public.requests for each row execute function public.audit_marketplace_activity();
create trigger audit_messages after insert or update on public.messages for each row execute function public.audit_marketplace_activity();
create trigger audit_reviews after insert or update on public.reviews for each row execute function public.audit_marketplace_activity();
create trigger audit_subdomain_requests after insert or update on public.subdomain_requests for each row execute function public.audit_marketplace_activity();
create trigger audit_booking_slots after insert or delete on public.booking_slots for each row execute function public.audit_marketplace_activity();
create trigger audit_profiles after insert or update on public.profiles for each row execute function public.audit_marketplace_activity();
