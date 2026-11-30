import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { documentExtension } from '@/lib/private-document.mjs';
export const runtime = 'nodejs';
export async function GET(req,{params}) {
  const db=await supabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return new NextResponse('Not found',{status:404,headers:{'Cache-Control':'private, no-store'}});
  const {storeId}=await params;
  const {data,error}=await db.rpc('read_business_document',{p_store_id:storeId});
  const document=data?.[0];
  const extension=documentExtension(document?.content_type);
  if(error||!document||!extension)return new NextResponse('Not found',{status:404,headers:{'Cache-Control':'private, no-store'}});
  const bytes=Buffer.from(document.content_base64,'base64');
  return new NextResponse(bytes,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="business-location-proof.${extension}"`,'Content-Length':String(bytes.length),'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'X-Robots-Tag':'noindex, nofollow'}});
}
