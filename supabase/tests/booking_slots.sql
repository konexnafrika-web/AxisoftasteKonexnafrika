-- Privileged session; fixtures rolled back. Sequential checks; concurrent load tests still needed.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('40000000-0000-4000-8000-000000000001','authenticated','authenticated','slot-vendor@example.invalid',now(),now()),
 ('40000000-0000-4000-8000-000000000002','authenticated','authenticated','slot-customer-a@example.invalid',now(),now()),
 ('40000000-0000-4000-8000-000000000003','authenticated','authenticated','slot-customer-b@example.invalid',now(),now());
insert into public.stores(id,owner_id,slug,name,type,category,location,status) values ('50000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001','slot-test-store','Slot test','test','test','test','approved');
set local role authenticated;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000001',true);
select public.add_booking_slot('50000000-0000-4000-8000-000000000001',now()+interval '1 day',now()+interval '1 day 1 hour');
do $$ begin
 begin perform public.add_booking_slot('50000000-0000-4000-8000-000000000001',now()+interval '1 day 30 minutes',now()+interval '1 day 2 hours'); raise exception 'overlap was accepted'; exception when raise_exception then if sqlerrm='overlap was accepted' then raise; end if; end;
end $$;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true);
select public.create_marketplace_request('50000000-0000-4000-8000-000000000001','booking','First',(select id from public.available_booking_slots('50000000-0000-4000-8000-000000000001')));
do $$ begin
 if (select count(*) from public.booking_slots) <> 0 then raise exception 'slot owner data leaked'; end if;
 begin perform public.add_booking_slot('50000000-0000-4000-8000-000000000001',now()+interval '2 days',now()+interval '2 days 1 hour'); raise exception 'non-owner added slot'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000003',true);
select public.create_marketplace_request('50000000-0000-4000-8000-000000000001','booking','Second',(select id from public.available_booking_slots('50000000-0000-4000-8000-000000000001')));
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000001',true);
select public.respond_request((select id from public.requests where description='First'),'accepted','Confirmed');
do $$ begin
 if (select count(*) from public.available_booking_slots('50000000-0000-4000-8000-000000000001')) <> 0 then raise exception 'accepted slot still available'; end if;
 begin perform public.respond_request((select id from public.requests where description='Second'),'accepted','Confirmed'); raise exception 'double booking was accepted'; exception when raise_exception then if sqlerrm='double booking was accepted' then raise; end if; end;
end $$;
rollback;
