import { Suspense } from "react";
import TitleBanner from "@/components/TitleBanner";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <div>
      <TitleBanner title="Login" />
      <div className="auth-wrap">
        <Suspense fallback={<div className="auth-card">Loading…</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
