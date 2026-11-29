import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
export async function GET(req){const url=new URL(req.url);const code=url.searchParams.get('code');let next=url.searchParams.get('next')||'/account';if(!next.startsWith('/')||next.startsWith('//')||next.includes('\\'))next='/account';if(code){const sb=await supabase();const {error}=await sb.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL(next,url.origin))}return NextResponse.redirect(new URL('/login?error=authentication',url.origin))}
