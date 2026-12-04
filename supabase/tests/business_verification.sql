-- Run only against a test project as a privileged SQL session; everything rolls back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('c1000000-0000-4000-8000-000000000001','authenticated','authenticated','verify-owner@example.invalid',now(),now()),
 ('c2000000-0000-4000-8000-000000000002','authenticated','authenticated','verify-other@example.invalid',now(),now()),
 ('c3000000-0000-4000-8000-000000000003','authenticated','authenticated','verify-admin@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('c3000000-0000-4000-8000-000000000003');
set local role authenticated;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000001',true);
select set_config('test.business_store',public.submit_store_application('{"slug":"test-business-review","name":"Review test","type":"nigerian_owned_business","category":"general-others","location":"texas"}'::jsonb,'unregistered','{"applicant_name":"Test Owner","relationship":"owner","started_year":2020,"evidence_description":"Public site and independent business contact","evidence_url":"https://example.invalid","attested":true}'::jsonb)::text,true);
do $$ begin
 if not exists(select 1 from public.business_verification where store_id=current_setting('test.business_store')::uuid and review_status='pending' and started_year=2020) then raise exception 'verification not saved'; end if;
 begin perform public.review_business_verification(current_setting('test.business_store')::uuid,'reviewed','Attempted unauthorized review'); raise exception 'owner reviewed own store'; exception when insufficient_privilege then null; end;
 begin perform public.submit_store_application('{"slug":"bad-business-review","name":"Bad test","type":"nigerian_owned_business","category":"general-others","location":"texas"}'::jsonb,'unregistered','{"started_year":9999}'::jsonb); raise exception 'invalid application accepted'; exception when raise_exception then if sqlerrm='invalid application accepted' then raise; end if; end;
 if exists(select 1 from public.stores where slug='bad-business-review') then raise exception 'invalid application was not atomic'; end if;
end $$;
select set_config('request.jwt.claim.sub','c2000000-0000-4000-8000-000000000002',true);
do $$ begin
 if exists(select 1 from public.business_verification where store_id=current_setting('test.business_store')::uuid) then raise exception 'other user can read private verification'; end if;
 begin perform public.submit_business_verification(current_setting('test.business_store')::uuid,'{}'); raise exception 'other user edited verification'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','c3000000-0000-4000-8000-000000000003',true);
do $$ begin
 begin perform public.moderate_store(current_setting('test.business_store')::uuid,'approved'); raise exception 'unreviewed store was approved'; exception when raise_exception then if sqlerrm='unreviewed store was approved' then raise; end if; end;
 perform public.review_business_verification(current_setting('test.business_store')::uuid,'info_requested','Please provide an independent business contact.');
 if not exists(select 1 from public.business_verification where store_id=current_setting('test.business_store')::uuid and review_status='info_requested') then raise exception 'request for information not saved'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000001',true);
select public.submit_business_verification(current_setting('test.business_store')::uuid,'{"applicant_name":"Test Owner","relationship":"owner","started_year":2020,"evidence_description":"Independent contact is on the business site","evidence_url":"https://example.invalid","attested":true}'::jsonb);
select public.save_business_document(current_setting('test.business_store')::uuid,'application/pdf',encode(convert_to('%PDF-test-fixture','UTF8'),'base64'));
select set_config('request.jwt.claim.sub','c3000000-0000-4000-8000-000000000003',true);
do $$ begin
 if not exists(select 1 from public.business_verification where store_id=current_setting('test.business_store')::uuid and review_status='pending') then raise exception 'resubmission did not reset review'; end if;
 perform public.review_business_verification(current_setting('test.business_store')::uuid,'reviewed','Independently checked business contact.');
 perform public.moderate_store(current_setting('test.business_store')::uuid,'approved');
 if not exists(select 1 from public.stores where id=current_setting('test.business_store')::uuid and status='approved') then raise exception 'reviewed store not approved'; end if;
end $$;
select set_config('request.jwt.claim.sub','c1000000-0000-4000-8000-000000000001',true);
update public.stores set name='Changed business name' where id=current_setting('test.business_store')::uuid;
do $$ begin
 if not exists(select 1 from public.stores where id=current_setting('test.business_store')::uuid and status='pending') then raise exception 'changed approved store remained public'; end if;
 if not exists(select 1 from public.business_verification where store_id=current_setting('test.business_store')::uuid and review_status='pending') then raise exception 'change did not reset review'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform 1 from public.business_verification; raise exception 'anonymous access allowed'; exception when insufficient_privilege then null; end;
end $$;
rollback;
