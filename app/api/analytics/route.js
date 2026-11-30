import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

const pages = new Set(['home','businesses','storefront','about','contact','blog','faqs','other']);
export async function POST(req) {
  const origin = req.headers.get('origin');
  if (origin && origin !== req.nextUrl.origin) return new NextResponse(null, { status: 403 });
  let input;
  try { input = await req.json(); } catch { return new NextResponse(null, { status: 400 }); }
  if (!pages.has(input?.page)) return new NextResponse(null, { status: 400 });
  const db = await supabase();
  const { error } = await db.rpc('record_public_page_view', { p_page: input.page });
  return new NextResponse(null, { status: error ? 503 : 204, headers: { 'Cache-Control': 'no-store' } });
}
