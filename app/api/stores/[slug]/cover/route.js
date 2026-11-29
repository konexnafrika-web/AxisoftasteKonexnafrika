import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sharp from 'sharp';
import { supabase } from '@/lib/supabase/server';
export const runtime = 'nodejs';
const MAX_BYTES = 2 * 1024 * 1024;
export async function POST(req,{params}) {
  const db=await supabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:'Please log in.'},{status:401});
  const {slug}=await params;
  const {data:store}=await db.from('stores').select('id,owner_id').eq('slug',slug).eq('owner_id',user.id).maybeSingle();
  if(!store)return NextResponse.json({error:'Store not found.'},{status:404});
  const length=Number(req.headers.get('content-length'));
  if(Number.isFinite(length)&&length>MAX_BYTES+100000)return NextResponse.json({error:'Choose an image under 2 MB.'},{status:413});
  let form;try{form=await req.formData()}catch{return NextResponse.json({error:'Invalid upload.'},{status:400})}
  const file=form.get('cover');
  if(!(file instanceof File)||file.size<1||file.size>MAX_BYTES)return NextResponse.json({error:'Choose an image under 2 MB.'},{status:400});
  let output;
  try {
    const input=Buffer.from(await file.arrayBuffer());
    const image=sharp(input,{limitInputPixels:16000000,failOn:'error'});
    const meta=await image.metadata();
    if(!['jpeg','png','webp'].includes(meta.format)||meta.pages>1)throw new Error('Unsupported');
    output=await image.rotate().resize({width:1600,height:900,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toBuffer();
    if(output.length>MAX_BYTES)throw new Error('Too large');
  } catch {return NextResponse.json({error:'Please use a valid JPEG, PNG or WebP image under 2 MB.'},{status:400})}
  const path=`${user.id}/${store.id}/cover.webp`;
  const {error:uploadError}=await db.storage.from('store-covers').upload(path,output,{contentType:'image/webp',upsert:true,cacheControl:'60'});
  if(uploadError)return NextResponse.json({error:'Unable to upload cover.'},{status:500});
  const {error}=await db.rpc('set_store_cover',{p_store_id:store.id});
  if(error)return NextResponse.json({error:'Unable to save cover.'},{status:500});
  revalidatePath('/vendor');revalidatePath('/businesses');revalidatePath(`/b/${slug}`);revalidatePath('/');
  return NextResponse.json({ok:true});
}
