import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import TitleBanner from "@/components/TitleBanner";
import StoreForm from "@/components/store/StoreForm";
export default async function Page(){ const user=await getSessionUser(); if(!user) redirect('/login?next=/submit-listing'); return <><TitleBanner title="Create your storefront"/><div className="soft-area"><div className="container-k"><StoreForm user={user.name}/></div></div></>; }
