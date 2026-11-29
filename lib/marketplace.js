import { supabase } from './supabase/server';
export const storeView = s => ({...s, ownerId:s.owner_id,createdAt:s.created_at,contactEmail:s.contact_email,contactPhone:s.contact_phone,cover:s.cover_path ? `linear-gradient(to top,rgba(0,0,0,.45),transparent), url("${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/store-covers/${s.cover_path.split('/').map(encodeURIComponent).join('/')}?v=${encodeURIComponent(s.cover_updated_at||'')}") center/cover` : 'linear-gradient(135deg,#009d00,#008500,#181b31)',logoColor:'#009d00'});
export const productView = p => ({...p,storeId:p.store_id,priceType:p.price_type,price:Number(p.price),color:'#009d00',createdAt:p.created_at});
export async function publicMarketplace(){const db=await supabase();const [{data:stores,error:e1},{data:products,error:e2},{data:reviews,error:e3}]=await Promise.all([db.from('stores').select('*').eq('status','approved'),db.from('products').select('*').eq('status','active'),db.from('reviews').select('*').eq('status','approved')]);if(e1||e2||e3)throw new Error('Marketplace temporarily unavailable');return {stores:(stores||[]).map(storeView),products:(products||[]).map(productView),reviews:reviews||[]}}

// Aggregated in the database so PostgREST's per-request row limit cannot
// truncate the public counts. RLS and explicit status filters both apply.
export async function publicMarketplaceCounts() {
  const db = await supabase();
  const { data, error } = await db.rpc('public_marketplace_counts').single();
  if (error || !data) {
    console.error('Could not load marketplace counts', error?.message);
    return null;
  }
  return Object.fromEntries(['businesses', 'listings', 'locations'].map(key => [key, Number(data[key])]));
}
