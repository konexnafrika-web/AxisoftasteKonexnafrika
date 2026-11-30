-- Run in a privileged test database; all changes are rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at) values
 ('ab110000-0000-4000-8000-000000000011','authenticated','authenticated','visit-admin@example.invalid',now(),now(),now()),
 ('ab220000-0000-4000-8000-000000000022','authenticated','authenticated','visit-user@example.invalid',now(),now(),now());
insert into public.admin_email_allowlist(email) values ('visit-admin@example.invalid');
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin
 begin perform * from public.private_visit_log; raise exception 'anon read allowed'; exception when insufficient_privilege then null; end;
 begin perform public.record_private_visit('home','203.0.113.1',null); raise exception 'anon write allowed'; exception when insufficient_privilege then null; end;
 begin perform public.admin_visit_log(1); raise exception 'anon report allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
select public.record_private_visit('home','203.0.113.1',null);
select public.record_private_visit('other','2001:db8::1','ab220000-0000-4000-8000-000000000022');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','ab220000-0000-4000-8000-000000000022',true);
do $$ begin
 begin perform * from public.private_visit_log; raise exception 'user read allowed'; exception when insufficient_privilege then null; end;
 begin perform public.record_private_visit('home','203.0.113.1',null); raise exception 'user write allowed'; exception when insufficient_privilege then null; end;
 begin perform public.admin_visit_log(1); raise exception 'user report allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','ab110000-0000-4000-8000-000000000011',true);
do $$ begin
 if not exists(select 1 from public.admin_visit_log(1) where ip_address='2001:db8::1' and signed_in and email='visit-user@example.invalid') then raise exception 'admin report missing user'; end if;
 if not exists(select 1 from public.admin_visit_log(1) where ip_address='203.0.113.1' and not signed_in and email is null) then raise exception 'admin report missing anonymous'; end if;
 begin perform * from public.private_visit_log; raise exception 'admin direct read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
insert into public.private_visit_log(visited_at,page,ip_address) values (now()-interval '31 days','home','203.0.113.2'), (now()-interval '29 days','home','203.0.113.3');
delete from public.private_visit_log where visited_at < now()-interval '30 days';
do $$ begin
 if exists(select 1 from public.private_visit_log where ip_address='203.0.113.2') or not exists(select 1 from public.private_visit_log where ip_address='203.0.113.3') then raise exception 'retention deletion failed'; end if;
 if not exists(select 1 from public.audit_log where action='visitor_log_accessed' and actor_id='ab110000-0000-4000-8000-000000000011') then raise exception 'report access not audited'; end if;
 if not exists(select 1 from cron.job where jobname='konexn-visit-log-retention' and active) then raise exception 'retention job missing'; end if;
end $$;
rollback;
