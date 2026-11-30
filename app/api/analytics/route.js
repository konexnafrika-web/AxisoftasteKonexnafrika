import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { visitWriter } from '@/lib/supabase/visit-writer';
import { trustedVisitorIp } from '@/lib/visitor-log.mjs';

const pages = new Set(['home','businesses','storefront','about','contact','blog','faqs','other']);
export async function POST(req) {
  const origin = req.headers.get('origin');
  if (origin && origin !== req.nextUrl.origin) return new NextResponse(null, { status: 403 });
  let input;
  try { input = await req.json(); } catch { return new NextResponse(null, { status: 400 }); }
  if (!pages.has(input?.page)) return new NextResponse(null, { status: 400 });
  const db = await supabase();
  const { error } = await db.rpc('record_public_page_view', { p_page: input.page });
  try {
    const writer = visitWriter();
    const ip = trustedVisitorIp(req.headers, process.env.VERCEL_ENV);
    if (writer && ip) {
      const { data, error: authError } = await db.auth.getUser();
      // Missing a session is normal for anonymous visitors; other auth failures
      // must not be incorrectly attributed to an anonymous visitor.
      if (!authError || authError.name === 'AuthSessionMissingError') {
        const { error: visitError } = await writer.rpc('record_private_visit', { p_page: input.page, p_ip: ip, p_user: data?.user?.id || null });
        if (visitError) console.error('Unable to record private visit');
      } else console.error('Unable to verify visit identity');
    }
  } catch {
    // Do not disrupt aggregate analytics if the private writer is unavailable.
    console.error('Unable to record private visit');
  }
  return new NextResponse(null, { status: error ? 503 : 204, headers: { 'Cache-Control': 'no-store' } });
}
