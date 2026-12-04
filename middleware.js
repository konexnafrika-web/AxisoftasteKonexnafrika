import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { shouldNoIndex } from './lib/indexing.mjs';
export async function middleware(request){
 let response=NextResponse.next({request});
 const noindex = shouldNoIndex(request.nextUrl.hostname, request.nextUrl.pathname);
 const applyHeaders = () => { if (noindex) response.headers.set('X-Robots-Tag','noindex, nofollow'); };
 applyHeaders();
 if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return response;
 const sb=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll(){return request.cookies.getAll()},setAll(items){items.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});applyHeaders();items.forEach(({name,value,options})=>response.cookies.set(name,value,options))}}});
 await sb.auth.getUser();return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
