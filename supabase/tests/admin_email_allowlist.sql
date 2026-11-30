-- Privileged test session only. Test identities and grants are rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('e1000000-0000-4000-8000-000000000001','authenticated','authenticated','allowlist-confirmed@example.invalid',now(),now(),now()),
 ('e2000000-0000-4000-8000-000000000002','authenticated','authenticated','allowlist-unconfirmed@example.invalid',null,now(),now()),
 ('e3000000-0000-4000-8000-000000000003','authenticated','authenticated','not-allowlisted@example.invalid',now(),now(),now()),
 ('e4000000-0000-4000-8000-000000000004','authenticated','authenticated','existing-admin@example.invalid',now(),now(),now());
insert into public.admin_email_allowlist(email) values ('allowlist-confirmed@example.invalid'),('allowlist-unconfirmed@example.invalid');
insert into public.admin_members(user_id) values ('e4000000-0000-4000-8000-000000000004');
set local role authenticated;
select set_config('request.jwt.claim.sub','e1000000-0000-4000-8000-000000000001',true);
do $$ begin
 if not public.is_platform_admin() then raise exception 'confirmed allowlisted account is not admin'; end if;
 begin perform 1 from public.admin_email_allowlist; raise exception 'allowlist exposed'; exception when insufficient_privilege then null; end;
 begin insert into public.admin_email_allowlist(email) values ('unauthorized@example.invalid'); raise exception 'user modified allowlist'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','e2000000-0000-4000-8000-000000000002',true);
do $$ begin if public.is_platform_admin() then raise exception 'unconfirmed email received admin access'; end if; end $$;
select set_config('request.jwt.claim.sub','e3000000-0000-4000-8000-000000000003',true);
do $$ begin if public.is_platform_admin() then raise exception 'non-allowlisted account received admin access'; end if; end $$;
select set_config('request.jwt.claim.sub','e4000000-0000-4000-8000-000000000004',true);
do $$ begin if not public.is_platform_admin() then raise exception 'existing admin membership broken'; end if; end $$;
reset role;
delete from public.admin_email_allowlist where email='allowlist-confirmed@example.invalid';
set local role authenticated;
select set_config('request.jwt.claim.sub','e1000000-0000-4000-8000-000000000001',true);
do $$ begin if public.is_platform_admin() then raise exception 'removal did not revoke allowlist access'; end if; end $$;
reset role;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin if public.is_platform_admin() then raise exception 'anonymous is admin'; end if; end $$;
rollback;
