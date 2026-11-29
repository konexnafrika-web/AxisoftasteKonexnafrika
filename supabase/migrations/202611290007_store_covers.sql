-- One public cover per store, restricted to the owning user's fixed object path.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('store-covers','store-covers',true,2097152,array['image/webp']);
alter table public.stores add column cover_path text;
alter table public.stores add column cover_updated_at timestamptz;
create policy store_cover_select on storage.objects for select to authenticated using (bucket_id='store-covers' and exists(select 1 from public.stores s where s.owner_id=(select auth.uid()) and storage.objects.name=(select auth.uid())::text || '/' || s.id::text || '/cover.webp'));
create policy store_cover_insert on storage.objects for insert to authenticated with check (bucket_id='store-covers' and exists(select 1 from public.stores s where s.owner_id=(select auth.uid()) and storage.objects.name=(select auth.uid())::text || '/' || s.id::text || '/cover.webp'));
create policy store_cover_update on storage.objects for update to authenticated using (bucket_id='store-covers' and exists(select 1 from public.stores s where s.owner_id=(select auth.uid()) and storage.objects.name=(select auth.uid())::text || '/' || s.id::text || '/cover.webp')) with check (bucket_id='store-covers' and exists(select 1 from public.stores s where s.owner_id=(select auth.uid()) and storage.objects.name=(select auth.uid())::text || '/' || s.id::text || '/cover.webp'));
create function public.set_store_cover(p_store_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v_path text := auth.uid()::text || '/' || p_store_id::text || '/cover.webp';
begin
 if not exists(select 1 from public.stores where id=p_store_id and owner_id=auth.uid()) then raise exception 'Forbidden' using errcode='42501'; end if;
 if not exists(select 1 from storage.objects where bucket_id='store-covers' and name=v_path) then raise exception 'Cover not uploaded'; end if;
 update public.stores set cover_path=v_path,cover_updated_at=now() where id=p_store_id;
end $$;
revoke all on function public.set_store_cover(uuid) from public;
grant execute on function public.set_store_cover(uuid) to authenticated;
