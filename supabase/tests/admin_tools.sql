-- Run only against a test project using a privileged SQL session. Rolls back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
 ('13cc3465-4c22-4c13-9048-773caf903684','authenticated','authenticated','admin-fixture@example.invalid',now(),now()),
 ('1d55b660-7b82-46b8-b907-297329e10055','authenticated','authenticated','member-fixture@example.invalid',now(),now());
insert into public.admin_members(user_id) values ('13cc3465-4c22-4c13-9048-773caf903684');
set local role authenticated;
select set_config('request.jwt.claim.sub','1d55b660-7b82-46b8-b907-297329e10055',true);
do $$ begin
  begin perform public.set_platform_announcement('not authorized',true); raise exception 'non-admin was allowed'; exception when insufficient_privilege then null; end;
  if exists(select 1 from public.site_page_views) then raise exception 'analytics visible to non-admin'; end if;
end $$;
select set_config('request.jwt.claim.sub','13cc3465-4c22-4c13-9048-773caf903684',true);
select public.set_platform_announcement('Test announcement',true);
do $$ begin
  if not exists(select 1 from public.audit_log where action='announcement_updated' and actor_id=auth.uid()) then raise exception 'announcement not audited'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
  if not exists(select 1 from public.platform_announcement where enabled and message='Test announcement') then raise exception 'announcement not public'; end if;
  perform public.record_public_page_view('home');
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','13cc3465-4c22-4c13-9048-773caf903684',true);
do $$ begin
  if not exists(select 1 from public.site_page_views where page='home' and views>0) then raise exception 'pageview not recorded'; end if;
end $$;
rollback;
