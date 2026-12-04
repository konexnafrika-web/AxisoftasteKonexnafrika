import { supabase } from './supabase/server';
export async function getSessionUser(){
  const sb=await supabase();
  const {data:{user},error}=await sb.auth.getUser();
  if(error || !user) return null;
  const [{data:admin,error:adminError},{data:stores,error:storesError}]=await Promise.all([sb.rpc('is_platform_admin'),sb.from('stores').select('id').eq('owner_id',user.id).limit(1)]);
  if(adminError || storesError) throw new Error('Unable to determine account access');
  return {hasStore:Boolean(stores?.length),id:user.id,email:user.email||'',name:user.user_metadata?.full_name||user.user_metadata?.name||user.email||'Member',role:admin?'admin':stores?.length?'vendor':'customer'};
}
export async function clearSession(){const sb=await supabase();await sb.auth.signOut()}
