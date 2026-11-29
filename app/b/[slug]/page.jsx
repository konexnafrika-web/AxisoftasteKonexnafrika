import {notFound} from 'next/navigation';
import Link from 'next/link';
import StoreFront from '@/components/store/StoreFront';
import {supabase} from '@/lib/supabase/server';
import {storeView,productView} from '@/lib/marketplace';
import {categoryBySlug,locationBySlug,typeByKey} from '@/lib/constants';
import {getSessionUser} from '@/lib/auth';
export default async function StorePage({params}){const {slug}=await params;const db=await supabase();const {data:s,error}=await db.from('stores').select('*').eq('slug',slug).maybeSingle();if(error)throw new Error('Store temporarily unavailable');if(!s)notFound();if(s.status!=='approved')return <div className="soft-area"><div className="container-k"><h1>Store currently unavailable</h1><p>This storefront is not public at this time.</p><Link href="/businesses">Browse businesses</Link></div></div>;const [{data:products},{data:reviews},user]=await Promise.all([db.from('products').select('*').eq('store_id',s.id).eq('status','active'),db.from('reviews').select('*').eq('store_id',s.id).eq('status','approved'),getSessionUser()]);const store=storeView(s);return <div style={{background:'var(--bg-soft)',paddingBottom:40}}><StoreFront store={{...store,ownerName:'Business owner',locationName:locationBySlug(s.location)?.name||s.location,typeLabel:typeByKey(s.type)?.label||s.type}} products={(products||[]).map(p=>({...productView(p),categoryName:categoryBySlug(s.category)?.name||''}))} reviews={(reviews||[]).map(r=>({...r,userName:'Customer'}))} user={user?{name:user.name,email:user.email}:null}/></div>}
