-- SQL policy checks only, not a Storage API or binary upload test. Rolled back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('60000000-0000-4000-8000-000000000001','authenticated','authenticated','cover-owner@example.invalid',now(),now()),
 ('60000000-0000-4000-8000-000000000002','authenticated','authenticated','cover-other@example.invalid',now(),now());
insert into public.stores(id,owner_id,slug,name,type,category,location,status) values ('70000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000001','cover-test-store','Cover test','test','test','test','approved');
set local role authenticated;
select set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000002',true);
do $$ begin
 begin insert into storage.objects(bucket_id,name) values('store-covers','60000000-0000-4000-8000-000000000001/70000000-0000-4000-8000-000000000001/cover.webp'); raise exception 'cross-owner object upload permitted'; exception when insufficient_privilege then null; end;
 begin perform public.set_store_cover('70000000-0000-4000-8000-000000000001'); raise exception 'cross-owner cover update permitted'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000001',true);
insert into storage.objects(bucket_id,name) values('store-covers','60000000-0000-4000-8000-000000000001/70000000-0000-4000-8000-000000000001/cover.webp');
select public.set_store_cover('70000000-0000-4000-8000-000000000001');
do $$ begin
 if not exists(select 1 from public.stores where id='70000000-0000-4000-8000-000000000001' and cover_path='60000000-0000-4000-8000-000000000001/70000000-0000-4000-8000-000000000001/cover.webp') then raise exception 'cover not saved'; end if;
 begin update public.stores set cover_path='other'; raise exception 'direct cover update permitted'; exception when insufficient_privilege then null; end;
end $$;
rollback;
