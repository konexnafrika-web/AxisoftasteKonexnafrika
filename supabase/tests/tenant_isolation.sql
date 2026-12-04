-- Run only in a test project using a privileged SQL session. Everything is rolled back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('11111111-1111-4111-8111-111111111111','authenticated','authenticated','rls-vendor-a-test@example.invalid',now(),now()),
 ('22222222-2222-4222-8222-222222222222','authenticated','authenticated','rls-vendor-b-test@example.invalid',now(),now()),
 ('33333333-3333-4333-8333-333333333333','authenticated','authenticated','rls-customer-test@example.invalid',now(),now());
insert into public.stores(id,owner_id,slug,name,type,category,location,status) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','rls-test-store','RLS test store','test','test','test','approved'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222','rls-test-pending','Pending store','test','test','test','pending');
insert into public.requests(id,store_id,customer_id,kind,description) values
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','33333333-3333-4333-8333-333333333333','quotation','private test request');
set local role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin
 if (select count(*) from public.requests) <> 0 then raise exception 'tenant isolation failed'; end if;
 begin perform public.respond_request('cccccccc-cccc-4ccc-8ccc-cccccccccccc','accepted','forbidden'); raise exception 'cross-tenant response permitted'; exception when insufficient_privilege then null; end;
 begin update public.stores set status='approved' where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'; raise exception 'store self-approval permitted'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ begin
 if (select count(*) from public.requests) <> 1 then raise exception 'owner cannot see request'; end if;
 perform public.respond_request('cccccccc-cccc-4ccc-8ccc-cccccccccccc','accepted','test response');
end $$;
reset role;
set local role anon;
do $$ begin if (select count(*) from public.stores) <> 1 then raise exception 'public can view unapproved store'; end if; end $$;
rollback;
