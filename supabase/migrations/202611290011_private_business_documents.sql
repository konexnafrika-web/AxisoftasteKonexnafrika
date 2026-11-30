-- One private document per store. Content is never accessible by direct table
-- grants. A database transaction deletes it when approval takes effect.
create table public.business_documents (
  store_id uuid primary key references public.stores(id) on delete cascade,
  content_type text not null check (content_type in ('application/pdf','image/jpeg','image/png','image/webp')),
  content bytea not null check (octet_length(content) between 1 and 2097152),
  uploaded_at timestamptz not null default now()
);
alter table public.business_documents enable row level security;
revoke all on public.business_documents from public, anon, authenticated;
grant select (store_id,content_type,uploaded_at) on public.business_documents to authenticated;
create policy business_document_admin_metadata on public.business_documents for select to authenticated using ((select public.is_platform_admin()));

create function public.save_business_document(p_store_id uuid,p_content_type text,p_base64 text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_content bytea; v_status text;
begin
  select status into v_status from public.stores where id=p_store_id and owner_id=auth.uid() for update;
  if not found then raise exception 'Store not found or forbidden' using errcode='42501'; end if;
  if v_status='approved' then raise exception 'Documents cannot be uploaded to an approved store'; end if;
  if p_base64 is null or length(p_base64) > 2796204 or p_content_type not in ('application/pdf','image/jpeg','image/png','image/webp') then raise exception 'Invalid file'; end if;
  v_content := decode(p_base64,'base64');
  if octet_length(v_content) not between 1 and 2097152 or not (
      (p_content_type='application/pdf' and substring(v_content from 1 for 5)=decode('255044462d','hex')) or
      (p_content_type='image/jpeg' and substring(v_content from 1 for 3)=decode('ffd8ff','hex')) or
      (p_content_type='image/png' and substring(v_content from 1 for 8)=decode('89504e470d0a1a0a','hex')) or
      (p_content_type='image/webp' and substring(v_content from 1 for 4)=decode('52494646','hex') and substring(v_content from 9 for 4)=decode('57454250','hex'))
    ) then raise exception 'Invalid file'; end if;
  insert into public.business_documents(store_id,content_type,content) values(p_store_id,p_content_type,v_content)
  on conflict(store_id) do update set content_type=excluded.content_type,content=excluded.content,uploaded_at=now();
  update public.business_verification set review_status='pending',review_note='',reviewed_by=null,reviewed_at=null,updated_at=now() where store_id=p_store_id;
  insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_document_uploaded',p_store_id,'{}');
end $$;
revoke all on function public.save_business_document(uuid,text,text) from public, anon;
grant execute on function public.save_business_document(uuid,text,text) to authenticated;

-- Owners can see only whether their document exists, not its contents.
create function public.my_business_document_status(p_store_id uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.stores where id=p_store_id and owner_id=auth.uid()) then raise exception 'Store not found or forbidden' using errcode='42501'; end if;
  return exists(select 1 from public.business_documents where store_id=p_store_id);
end $$;
revoke all on function public.my_business_document_status(uuid) from public, anon;
grant execute on function public.my_business_document_status(uuid) to authenticated;

create function public.read_business_document(p_store_id uuid) returns table(content_type text, content_base64 text)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_platform_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
  if not exists(select 1 from public.business_documents where store_id=p_store_id) then return; end if;
  insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_document_accessed',p_store_id,'{}');
  return query select d.content_type,encode(d.content,'base64') from public.business_documents d where d.store_id=p_store_id;
end $$;
revoke all on function public.read_business_document(uuid) from public, anon;
grant execute on function public.read_business_document(uuid) to authenticated;

create function public.delete_business_document(p_store_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.stores where id=p_store_id and (owner_id=auth.uid() or public.is_platform_admin()) for update;
  if not found then raise exception 'Store not found or forbidden' using errcode='42501'; end if;
  delete from public.business_documents where store_id=p_store_id;
  if found then
    update public.business_verification set review_status='pending',review_note='',reviewed_by=null,reviewed_at=null,updated_at=now() where store_id=p_store_id;
    insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_document_deleted',p_store_id,'{}');
  end if;
end $$;
revoke all on function public.delete_business_document(uuid) from public, anon;
grant execute on function public.delete_business_document(uuid) to authenticated;

create function public.require_business_document_for_review() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.review_status='reviewed' and not exists(select 1 from public.business_documents where store_id=new.store_id) then
    raise exception 'A private location document is required for review';
  end if;
  return new;
end $$;
revoke all on function public.require_business_document_for_review() from public;
create trigger require_business_document_for_review before update on public.business_verification for each row execute function public.require_business_document_for_review();

create function public.require_business_document_for_approval() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status='approved' and old.status is distinct from 'approved' and not exists(select 1 from public.business_documents where store_id=new.id) then
    raise exception 'A private location document is required before approval';
  end if;
  return new;
end $$;
revoke all on function public.require_business_document_for_approval() from public;
create trigger require_business_document_for_approval before update on public.stores for each row execute function public.require_business_document_for_approval();

create function public.delete_document_after_approval() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status='approved' and old.status is distinct from 'approved' then
    delete from public.business_documents where store_id=new.id;
    if found then insert into public.audit_log(actor_id,action,store_id,detail) values(auth.uid(),'business_document_deleted_after_approval',new.id,'{}'); end if;
  end if;
  return new;
end $$;
revoke all on function public.delete_document_after_approval() from public;
create trigger delete_document_after_approval after update of status on public.stores for each row execute function public.delete_document_after_approval();
