-- Run in a test project using a privileged SQL session. All changes roll back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('a1000000-0000-4000-8000-000000000001','authenticated','authenticated','registration-owner@example.invalid',now(),now()),
 ('a2000000-0000-4000-8000-000000000002','authenticated','authenticated','registration-other@example.invalid',now(),now()),
 ('a3000000-0000-4000-8000-000000000003','authenticated','authenticated','registration-admin@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('a3000000-0000-4000-8000-000000000003');
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
select public.create_store_application('{"slug":"test-registration-store","name":"Registration test","type":"nigerian_owned_business","category":"general-others","location":"texas"}'::jsonb, 'unregistered');
do $$ declare store uuid; begin
 select id into store from public.stores where slug='test-registration-store';
 perform set_config('test.registration_store_id',store::text,true);
 if store is null or not exists(select 1 from public.store_registration where store_id=store and registration_status='unregistered') then raise exception 'application was not created with registration'; end if;
 perform public.set_store_registration_status(store,'registered');
 if not exists(select 1 from public.store_registration where store_id=store and registration_status='registered') then raise exception 'owner cannot update registration'; end if;
 begin perform public.create_store_application('{"slug":"test-invalid-registration","name":"Invalid test","type":"test","category":"general-others","location":"texas"}'::jsonb, 'verified'); raise exception 'invalid registration accepted'; exception when raise_exception then if sqlerrm = 'invalid registration accepted' then raise; end if; end;
 if exists(select 1 from public.stores where slug='test-invalid-registration') then raise exception 'invalid application persisted'; end if;
end $$;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000002',true);
do $$ begin
 if exists(select 1 from public.store_registration where store_id=current_setting('test.registration_store_id')::uuid) then raise exception 'other user can see registration'; end if;
 begin perform public.set_store_registration_status(current_setting('test.registration_store_id')::uuid,'unsure'); raise exception 'cross-owner update permitted'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000003',true);
do $$ begin if not exists(select 1 from public.store_registration where store_id=current_setting('test.registration_store_id')::uuid and registration_status='registered') then raise exception 'admin cannot see registration'; end if; end $$;
reset role;
set local role anon;
do $$ begin
 begin perform 1 from public.store_registration; raise exception 'anonymous access permitted'; exception when insufficient_privilege then null; end;
end $$;
rollback;
