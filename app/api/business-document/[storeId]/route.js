import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { supabase } from '@/lib/supabase/server';
import { documentType, MAX_DOCUMENT_BYTES, MAX_MULTIPART_BYTES } from '@/lib/private-document.mjs';
export const runtime = 'nodejs';

async function readBounded(req) {
  const length = Number(req.headers.get('content-length'));
  if (Number.isFinite(length) && length > MAX_MULTIPART_BYTES) throw new Error('too large');
  if (!req.body) throw new Error('missing body');
  const reader = req.body.getReader();
  const chunks = []; let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_MULTIPART_BYTES) { await reader.cancel(); throw new Error('too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks.map(chunk => Buffer.from(chunk)), total);
}
export async function POST(req, {params}) {
  const db=await supabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:'Please log in.'},{status:401});
  const {storeId}=await params;
  const {data:store,error:storeError}=await db.from('stores').select('id,status').eq('id',storeId).eq('owner_id',user.id).maybeSingle();
  if(storeError||!store)return NextResponse.json({error:'Store not found.'},{status:404});
  if(store.status==='approved')return NextResponse.json({error:'A document cannot be uploaded while the store is approved.'},{status:400});
  let form;
  try {
    const body=await readBounded(req);
    form=await new Request('http://internal.invalid',{method:'POST',headers:{'content-type':req.headers.get('content-type')||''},body}).formData();
  } catch {return NextResponse.json({error:'Invalid upload or file exceeds 2 MB.'},{status:400});}
  const file=form.get('document');
  if(!(file instanceof File)||file.size<1||file.size>MAX_DOCUMENT_BYTES)return NextResponse.json({error:'Choose one file under 2 MB.'},{status:400});
  const bytes=Buffer.from(await file.arrayBuffer());
  const contentType=documentType(bytes);
  if(!contentType)return NextResponse.json({error:'Choose a PDF, JPEG, PNG or WebP file.'},{status:400});
  const {error}=await db.rpc('save_business_document',{p_store_id:storeId,p_content_type:contentType,p_base64:bytes.toString('base64')});
  if(error)return NextResponse.json({error:'Unable to upload document. Please try again.'},{status:500});
  revalidatePath('/vendor');revalidatePath('/admin');
  return NextResponse.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
export async function DELETE(req,{params}) {
  const db=await supabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:'Please log in.'},{status:401});
  const {storeId}=await params;
  const {error}=await db.rpc('delete_business_document',{p_store_id:storeId});
  if(error)return NextResponse.json({error:'Unable to delete document.'},{status:403});
  revalidatePath('/vendor');revalidatePath('/admin');
  return NextResponse.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
