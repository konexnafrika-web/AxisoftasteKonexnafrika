import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth-navigation.mjs';

export async function POST(req) {
  try {
    const b = await req.json();
    if (typeof b.firstName !== 'string' || typeof b.lastName !== 'string' || typeof b.email !== 'string' || typeof b.password !== 'string' || !b.firstName.trim() || !b.lastName.trim() || b.password.length < 8) {
      return NextResponse.json({ error: 'Enter your name, email and a password of at least 8 characters.' }, { status: 400 });
    }
    const callback = new URL('/auth/callback', req.url);
    const next = safeNext(b.next);
    if (next !== '/auth/landing') callback.searchParams.set('next', next);
    const sb = await supabase();
    const { data, error } = await sb.auth.signUp({
      email: b.email.trim(), password: b.password,
      options: { emailRedirectTo: callback.toString(), data: { full_name: (b.firstName.trim() + ' ' + b.lastName.trim()).slice(0, 160) } },
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, needsConfirmation: !data.session });
  } catch {
    return NextResponse.json({ error: 'Unable to sign up right now.' }, { status: 500 });
  }
}
