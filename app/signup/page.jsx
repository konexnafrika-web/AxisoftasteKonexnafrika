import { Suspense } from "react";
import TitleBanner from "@/components/TitleBanner";
import { SignupForm } from "@/components/auth/AuthForms";
export default function SignupPage(){ return <><TitleBanner title="Create an account"/><div className="auth-wrap"><Suspense fallback={<div className="auth-card">Loading…</div>}><SignupForm/></Suspense></div></>; }
