-- Private, self-reported information and manual review; not proof of legal compliance.
create table public.business_verification (
  store_id uuid primary key references public.stores(id) on delete cascade,
  applicant_name text not null check (length(trim(applicant_name)) between 1 and 160),
  relationship text not null check (relationship in ('owner','authorized_representative')),
  started_year integer not null check (started_year between 1900 and 9999),
  evidence_description text not null check (length(trim(evidence_description)) between 10 and 1000),
  evidence_url text not null default '' check (length(evidence_url) <= 500 and (evidence_url = '' or evidence_url ~* '^https?://[^[:space:]]+$')),
  attested boolean not null check (attested),
  review_status text not null default 'pending' check (review_status in ('pending','info_requested','reviewed')),
  review_note text not null default '' check (length(review_note) <= 1000),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.business_verification enable row level security;
revoke all on public.business_verification from public, anon, authenticated;
grant select on public.business_verification to authenticated;
create policy verification_read on public.business_verification for select to authenticated
  using ((select public.is_platform_admin()) or exists (select 1 from public.stores s where s.id=store_id and s.owner_id=(select auth.uid())));

-- Lock the store first in every review/submission path so approval and changes serialize.
create function public.submit_business_verification(p_store_id uuid, p_details jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_year integer; v_url text; v_status text;
begin
  select status into v_status from public.stores where id=p_store_id and owner_id=auth.uid() for update;
  if not found then raise exception 'Store not found or forbidden' using errcode='42501'; end if;
  if jsonb_typeof(p_details) is distinct from 'object' or coalesce(p_details->>'started_year','') !~ '^[0-9]{4}$' then raise exception 'Invalid verification information'; end if;
  v_year := (p_details->>'started_year')::integer;
  v_url := trim(coalesce(p_details->>'evidence_url',''));
  if v_year < 1900 or v_year > extract(year from now() at time zone 'UTC')::integer
     or length(trim(coalesce(p_details->>'applicant_name',''))) not between 1 and 160
     or coalesce(p_details->>'relationship','') not in ('owner','authorized_representative')
     or length(trim(coalesce(p_details->>'evidence_description',''))) not between 10 and 1000
     or length(v_url)>500 or (v_url<>'' and v_url !~* '^https?://[^[:space:]]+$')
     or p_details->'attested' is distinct from 'true'::jsonb
  then raise exception 'Invalid verification information'; end if;
  insert into public.business_verification(store_id,applicant_name,relationship,started_year,evidence_description,evidence_url,attested)
    values(p_store_id,trim(p_details->>'applicant_name'),p_details->>'relationship',v_year,trim(p_details->>'evidence_description'),v_url,true)
  on conflict(store_id) do update set applicant_name=excluded.applicant_name,relationship=excluded.relationship,started_year=excluded.started_year,
    evidence_description=excluded.evidence_description,evidence_url=excluded.evidence_url,attested=true,review_status='pending',review_note='',reviewed_by=null,reviewed_at=null,updated_at=now();
  if v_status='approved' then update public.stores set status='pending' where id=p_store_id; end if;
  insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_verification_submitted',p_store_id,'{}');
end $$;
revoke all on function public.submit_business_verification(uuid,jsonb) from public, anon;
grant execute on function public.submit_business_verification(uuid,jsonb) to authenticated;

-- Keep store creation, registration and verification submission atomic.
create function public.submit_store_application(p_store jsonb, p_registration_status text, p_verification jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_store uuid;
begin
  v_store := public.create_store_application(p_store,p_registration_status);
  perform public.submit_business_verification(v_store,p_verification);
  return v_store;
end $$;
revoke all on function public.submit_store_application(jsonb,text,jsonb) from public, anon;
grant execute on function public.submit_store_application(jsonb,text,jsonb) to authenticated;

create function public.review_business_verification(p_store_id uuid,p_status text,p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if p_status not in ('info_requested','reviewed') or length(trim(coalesce(p_note,''))) not between 10 and 1000 then raise exception 'Provide a review decision and a note of 10 to 1000 characters'; end if;
  select owner_id into v_owner from public.stores where id=p_store_id for update;
  if not found then raise exception 'Store not found'; end if;
  update public.business_verification set review_status=p_status,review_note=trim(p_note),reviewed_by=auth.uid(),reviewed_at=now(),updated_at=now() where store_id=p_store_id;
  if not found then raise exception 'The applicant must first submit verification information'; end if;
  if p_status='info_requested' then update public.stores set status='pending' where id=p_store_id and status='approved'; end if;
  insert into public.notifications(user_id,body,href) values(v_owner,case when p_status='info_requested' then 'More information is needed for your business review. Visit your store profile.' else 'Your business review is complete. Storefront approval is a separate step.' end,'/vendor');
  insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_verification_reviewed',p_store_id,jsonb_build_object('status',p_status));
end $$;
revoke all on function public.review_business_verification(uuid,text,text) from public, anon;
grant execute on function public.review_business_verification(uuid,text,text) to authenticated;

-- Approval is blocked even if the moderation RPC is called directly.
create function public.enforce_business_review() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.owner_id,new.name,new.contact_email,new.contact_phone,new.location,new.category,new.type) is distinct from (old.owner_id,old.name,old.contact_email,old.contact_phone,old.location,old.category,old.type) then
    update public.business_verification set review_status='pending',review_note='',reviewed_by=null,reviewed_at=null,updated_at=now() where store_id=new.id;
    if old.status='approved' then new.status:='pending'; end if;
  end if;
  if new.status='approved' and old.status is distinct from 'approved' and not exists(select 1 from public.business_verification where store_id=new.id and review_status='reviewed') then
    raise exception 'Business review must be completed before storefront approval';
  end if;
  return new;
end $$;
revoke all on function public.enforce_business_review() from public;
create trigger enforce_business_review before update on public.stores for each row execute function public.enforce_business_review();

create function public.registration_change_recheck() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='INSERT' or new.registration_status is distinct from old.registration_status then
    update public.stores set status=case when status='approved' then 'pending' else status end where id=new.store_id;
    update public.business_verification set review_status='pending',review_note='',reviewed_by=null,reviewed_at=null,updated_at=now() where store_id=new.store_id;
  end if;
  return new;
end $$;
revoke all on function public.registration_change_recheck() from public;
create trigger registration_change_recheck after insert or update on public.store_registration for each row execute function public.registration_change_recheck();
