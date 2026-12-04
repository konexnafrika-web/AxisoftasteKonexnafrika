-- Run in a test project as a privileged session. This test rolls back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('d1000000-0000-4000-8000-000000000001','authenticated','authenticated','document-owner@example.invalid',now(),now()),
 ('d2000000-0000-4000-8000-000000000002','authenticated','authenticated','document-other@example.invalid',now(),now()),
 ('d3000000-0000-4000-8000-000000000003','authenticated','authenticated','document-admin@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('d3000000-0000-4000-8000-000000000003');
set local role authenticated;
select set_config('request.jwt.claim.sub','d1000000-0000-4000-8000-000000000001',true);
select set_config('test.doc_store',public.submit_store_application('{"slug":"test-document-store","name":"Document test","type":"nigerian_owned_business","category":"general-others","location":"texas"}'::jsonb,'unregistered','{"applicant_name":"Test Owner","relationship":"owner","started_year":2020,"evidence_description":"Independent business contact is available","attested":true}'::jsonb)::text,true);
do $$ begin
 begin perform public.save_business_document(current_setting('test.doc_store')::uuid,'application/pdf',encode(convert_to('not a pdf','UTF8'),'base64')); raise exception 'bad signature accepted'; exception when raise_exception then if sqlerrm='bad signature accepted' then raise; end if; end;
 perform public.save_business_document(current_setting('test.doc_store')::uuid,'application/pdf',encode(convert_to('%PDF-test-fixture','UTF8'),'base64'));
 if not public.my_business_document_status(current_setting('test.doc_store')::uuid) then raise exception 'owner cannot see upload status'; end if;
 begin perform * from public.read_business_document(current_setting('test.doc_store')::uuid); raise exception 'owner could read contents'; exception when insufficient_privilege then null; end;
 begin perform content from public.business_documents; raise exception 'owner could select content'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000002',true);
do $$ begin
 if exists(select 1 from public.business_documents where store_id=current_setting('test.doc_store')::uuid) then raise exception 'other user can see metadata'; end if;
 begin perform public.my_business_document_status(current_setting('test.doc_store')::uuid); raise exception 'other user saw status'; exception when insufficient_privilege then null; end;
 begin perform public.delete_business_document(current_setting('test.doc_store')::uuid); raise exception 'other user deleted document'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','d3000000-0000-4000-8000-000000000003',true);
do $$ begin
 if not exists(select 1 from public.read_business_document(current_setting('test.doc_store')::uuid) where content_type='application/pdf') then raise exception 'admin cannot read document'; end if;
 begin perform content from public.business_documents; raise exception 'admin can directly select content'; exception when insufficient_privilege then null; end;
 perform public.review_business_verification(current_setting('test.doc_store')::uuid,'reviewed','Independently checked activity and authority.');
 perform public.moderate_store(current_setting('test.doc_store')::uuid,'approved');
 if exists(select 1 from public.business_documents where store_id=current_setting('test.doc_store')::uuid) then raise exception 'approval did not delete document'; end if;
 if exists(select 1 from public.read_business_document(current_setting('test.doc_store')::uuid)) then raise exception 'approved document still readable'; end if;
 if not exists(select 1 from public.audit_log where store_id=current_setting('test.doc_store')::uuid and action='business_document_deleted_after_approval') then raise exception 'deletion not audited'; end if;
end $$;
select set_config('request.jwt.claim.sub','d1000000-0000-4000-8000-000000000001',true);
do $$ begin
 begin perform public.save_business_document(current_setting('test.doc_store')::uuid,'application/pdf',encode(convert_to('%PDF-test-fixture','UTF8'),'base64')); raise exception 'approved store accepted upload'; exception when raise_exception then if sqlerrm='approved store accepted upload' then raise; end if; end;
end $$;
update public.stores set name='Updated document test' where id=current_setting('test.doc_store')::uuid;
select set_config('request.jwt.claim.sub','d3000000-0000-4000-8000-000000000003',true);
do $$ begin
 begin perform public.review_business_verification(current_setting('test.doc_store')::uuid,'reviewed','Independently checked activity and authority.'); raise exception 'review without document accepted'; exception when raise_exception then if sqlerrm='review without document accepted' then raise; end if; end;
 begin perform public.moderate_store(current_setting('test.doc_store')::uuid,'approved'); raise exception 'approval without document accepted'; exception when raise_exception then if sqlerrm='approval without document accepted' then raise; end if; end;
end $$;
reset role;
set local role anon;
do $$ begin begin perform 1 from public.business_documents; raise exception 'anonymous access allowed'; exception when insufficient_privilege then null; end; end $$;
rollback;
