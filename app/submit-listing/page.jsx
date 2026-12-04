import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import TitleBanner from "@/components/TitleBanner";
import { supabase } from '@/lib/supabase/server';
import StoreForm from "@/components/store/StoreForm";
export default async function Page(){ const user=await getSessionUser(); if(!user) redirect('/login?next=/submit-listing'); const db=await supabase(); const {data:controls,error}=await db.from('category_controls').select('category,applications_enabled'); if(error)throw new Error('Categories unavailable'); const disabled=controls.filter(c=>!c.applications_enabled).map(c=>c.category); return <><TitleBanner title="Create your storefront"/><div className="soft-area"><div className="container-k"><StoreForm user={user.name} disabledCategories={disabled}/></div></div></>; }
