-- Privileged session only; all fixture activity is rolled back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('81000000-0000-4000-8000-000000000001','authenticated','authenticated','audit-vendor@example.invalid',now(),now()),
 ('81000000-0000-4000-8000-000000000002','authenticated','authenticated','audit-customer@example.invalid',now(),now()),
 ('81000000-0000-4000-8000-000000000003','authenticated','authenticated','audit-admin@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('81000000-0000-4000-8000-000000000003');
insert into public.stores(id,owner_id,slug,name,type,category,location,status) values ('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000001','audit-fixture-store','Audit store','test','test','test','approved');
insert into public.products(id,store_id,name,price) values ('83000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000001','Audit product',12.50);
set local role authenticated;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000002',true);
select public.place_order_request('82000000-0000-4000-8000-000000000001','[{"product_id":"83000000-0000-4000-8000-000000000001","quantity":2,"price":1}]'::jsonb);
insert into public.messages(store_id,customer_id,body) values('82000000-0000-4000-8000-000000000001','81000000-0000-4000-8000-000000000002','private test message');
do $$ begin
 begin perform public.admin_order_report(1); raise exception 'customer accessed admin report'; exception when insufficient_privilege then null; end;
 if exists(select 1 from public.audit_log) then raise exception 'customer accessed audit'; end if;
end $$;
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000001',true);
select public.update_order_status((select id from public.orders where store_id='82000000-0000-4000-8000-000000000001'),'completed');
select set_config('request.jwt.claim.sub','81000000-0000-4000-8000-000000000003',true);
do $$ declare r record; begin
 select * into r from public.admin_order_report(1) where store_id='82000000-0000-4000-8000-000000000001';
 if r.customer_email <> 'audit-customer@example.invalid' or r.requested_total <> 25 or r.payment_status <> 'unpaid' or (r.items->0->>'unit_price')::numeric <> 12.50 or (r.items->0->>'quantity')::int <> 2 then raise exception 'incorrect report'; end if;
 if not exists(select 1 from public.audit_log where action='order_request_item_added' and store_id='82000000-0000-4000-8000-000000000001' and (detail->>'line_total_usd')::numeric=25) then raise exception 'missing item audit'; end if;
 if not exists(select 1 from public.audit_log where action='order_request_total_set' and store_id='82000000-0000-4000-8000-000000000001' and (detail->>'requested_total_usd')::numeric=25) then raise exception 'missing total audit'; end if;
 if not exists(select 1 from public.audit_log where action='order_status_changed' and store_id='82000000-0000-4000-8000-000000000001' and detail->>'to'='completed') then raise exception 'missing status audit'; end if;
 if not exists(select 1 from public.audit_log where action='message_created' and store_id='82000000-0000-4000-8000-000000000001') then raise exception 'missing message audit'; end if;
 if exists(select 1 from public.audit_log where store_id='82000000-0000-4000-8000-000000000001' and detail::text like '%private test message%') then raise exception 'message text leaked to audit'; end if;
end $$;
rollback;
