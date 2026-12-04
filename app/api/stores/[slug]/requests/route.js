import {NextResponse} from 'next/server';
import {supabase} from '@/lib/supabase/server';
export async function POST(req,{params}){
  const db=await supabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:'Please log in to send a request.'},{status:401});
  const {slug}=await params;
  const {data:store}=await db.from('stores').select('id').eq('slug',slug).eq('status','approved').maybeSingle();
  if(!store)return NextResponse.json({error:'Store not available.'},{status:404});
  let b;try{b=await req.json()}catch{return NextResponse.json({error:'Invalid request.'},{status:400})}
  if(!['quotation','booking'].includes(b.kind)||typeof b.description!=='string'||!b.description.trim()||b.description.length>2000|| (b.kind==='booking' && (typeof b.slotId!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(b.slotId))))return NextResponse.json({error:'Please provide a valid request and available slot.'},{status:400});
  const {error}=await db.rpc('create_marketplace_request',{p_store_id:store.id,p_kind:b.kind,p_description:b.description,p_slot_id:b.kind==='booking'?b.slotId:null});
  if(error)return NextResponse.json({error:'Unable to send request. The selected slot may no longer be available.'},{status:400});
  return NextResponse.json({ok:true});
}
