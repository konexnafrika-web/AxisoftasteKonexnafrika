-- Privileged test session only; all fixtures are rolled back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('10000000-0000-4000-8000-000000000001','authenticated','authenticated','workflow-vendor@example.invalid',now(),now()),
 ('10000000-0000-4000-8000-000000000002','authenticated','authenticated','workflow-customer@example.invalid',now(),now()),
 ('10000000-0000-4000-8000-000000000003','authenticated','authenticated','workflow-other@example.invalid',now(),now()),
 ('10000000-0000-4000-8000-000000000004','authenticated','authenticated','workflow-admin@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('10000000-0000-4000-8000-000000000004');
insert into public.stores(id,owner_id,slug,name,type,category,location,status) values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','workflow-test-store','Workflow test','test','test','test','approved');
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
insert into public.profiles(id,display_name,phone,address) values('10000000-0000-4000-8000-000000000002','Test user','','Private address');
insert into public.messages(store_id,customer_id,body) values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','Hello');
do $$ begin
  begin perform public.set_category_applications('test',false); raise exception 'non-admin set category'; exception when insufficient_privilege then null; end;
  begin perform public.reply_to_message((select id from public.messages where body='Hello'),'bad'); raise exception 'non-owner replied'; exception when insufficient_privilege then null; end;
  begin perform public.request_subdomain('20000000-0000-4000-8000-000000000001','customer-label'); raise exception 'non-owner requested'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
do $$ begin
 if (select count(*) from public.notifications) <> 0 or (select count(*) from public.profiles) <> 0 or (select count(*) from public.messages) <> 0 then raise exception 'private data leaked'; end if;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
do $$ begin
 if (select count(*) from public.notifications) <> 1 then raise exception 'vendor notification missing'; end if;
 perform public.reply_to_message((select id from public.messages where body='Hello'),'Thank you');
 perform public.request_subdomain('20000000-0000-4000-8000-000000000001','workflow-test-label');
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000004',true);
do $$ declare rid uuid; begin
 perform public.set_category_applications('test',false);
 select id into rid from public.subdomain_requests where label='workflow-test-label';
 perform public.moderate_subdomain(rid,'approved');
 if not exists(select 1 from public.audit_log where action='subdomain_request_moderated') or not exists(select 1 from public.audit_log where action='category_applications_updated') then raise exception 'missing audit'; end if;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
do $$ begin
 if (select count(*) from public.notifications) <> 1 then raise exception 'customer notification missing'; end if;
 if (select reply from public.messages where body='Hello') <> 'Thank you' then raise exception 'reply missing'; end if;
 begin
   insert into public.stores(owner_id,slug,name,type,category,location) values('10000000-0000-4000-8000-000000000002','workflow-blocked-store','Blocked','test','test','test');
   raise exception 'category block bypassed';
 exception when insufficient_privilege then null; end;
end $$;
rollback;
