import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
export async function POST(req){try{const {email,password}=await req.json();if(typeof email!=='string'||typeof password!=='string')return NextResponse.json({error:'Email and password required.'},{status:400});const sb=await supabase();const {error}=await sb.auth.signInWithPassword({email:email.trim(),password});if(error)return NextResponse.json({error:error.message},{status:401});return NextResponse.json({ok:true})}catch{return NextResponse.json({error:'Unable to log in right now.'},{status:500})}}
