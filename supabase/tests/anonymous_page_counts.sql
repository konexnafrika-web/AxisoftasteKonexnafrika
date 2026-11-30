-- Privileged session; fixtures and page-view updates are rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('ab110000-0000-4000-8000-000000000001','authenticated','authenticated','analytics-admin-fixture@example.invalid',now(),now(),now()),
 ('ab220000-0000-4000-8000-000000000002','authenticated','authenticated','analytics-user-fixture@example.invalid',now(),now(),now());
insert into public.admin_email_allowlist(email) values ('analytics-admin-fixture@example.invalid');
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select public.record_public_page_view('other');
do $$ begin
 begin perform 1 from public.site_page_views; raise exception 'anonymous can read analytics'; exception when insufficient_privilege then null; end;
 begin perform public.record_public_page_view('/account/private-id'); raise exception 'arbitrary path accepted'; exception when raise_exception then if SQLERRM <> 'Invalid page' then raise; end if; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','ab220000-0000-4000-8000-000000000002',true);
do $$ begin if exists(select 1 from public.site_page_views) then raise exception 'non-admin can read analytics'; end if; end $$;
select set_config('request.jwt.claim.sub','ab110000-0000-4000-8000-000000000001',true);
do $$ begin if not exists(select 1 from public.site_page_views where page='other' and view_date=(now() at time zone 'utc')::date and views>0) then raise exception 'admin cannot read page count'; end if; end $$;
rollback;
