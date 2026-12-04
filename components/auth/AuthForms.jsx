"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { authPath, safeNext } from "@/lib/auth-navigation.mjs";

async function googleSignIn(setErr, next) {
  const sb=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const callback = new URL("/auth/callback", window.location.origin);
  if (next && safeNext(next) !== "/auth/landing") callback.searchParams.set("next", safeNext(next));
  const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:callback.toString()}});
  if(error)setErr(error.message);
}

function GoogleSignIn({ onClick }) {
  return <>
    <div className="auth-google-wrap">
      <button className="auth-google-button" type="button" onClick={onClick}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
          <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.7h11a9.4 9.4 0 0 1-4.1 6.1v5h6.6c3.9-3.6 6.1-8.9 6.1-14.7Z" />
          <path fill="#34A853" d="M24 44.5c5.5 0 10.1-1.8 13.5-4.9l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20.4 20.4 0 0 0 24 44.5Z" />
          <path fill="#FBBC05" d="M12.6 28.1a12.3 12.3 0 0 1 0-8.2v-5.1H5.8a20.5 20.5 0 0 0 0 18.4l6.8-5.1Z" />
          <path fill="#EA4335" d="M24 11.5c3 0 5.7 1 7.8 3l5.8-5.8A19.5 19.5 0 0 0 24 3.5 20.4 20.4 0 0 0 5.8 14.8l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z" />
        </svg>
        <span>Continue with Google</span>
      </button>
    </div>
    <div className="auth-divider"><span>or use email</span></div>
  </>;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) { router.push(next); router.refresh(); }
    else setErr(data.error || "Login failed.");
  };

  return (
    <form onSubmit={submit} className="auth-card">
      <h2 style={{ textAlign: "center", marginBottom: 6 }}>Welcome Back</h2>
      <p className="muted" style={{ textAlign: "center", marginBottom: 20 }}>Log in to your Konexn Afrika account</p>
      {err && <div className="field-error" style={{ marginBottom: 12 }}>{err}</div>}
      <GoogleSignIn onClick={() => googleSignIn(setErr, next)} />
      <div className="field">
        <label>Email*</label>
        <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="field">
        <label>Password*</label>
        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span />
        <Link href="/forgot" className="muted" style={{ fontSize: 13 }}>Forgot password?</Link>
      </div>
      <button className="btn-green block" type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
      <p style={{ textAlign: "center", marginTop: 16 }}>
        Don't have an account? <Link href={authPath("/signup", next)}>Register</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [f, setF] = useState({ firstName: "", lastName: "", username: "", email: "", password: "", phone: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, next }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) { if(data.needsConfirmation) setConfirmation(true); else {router.push(next === "/auth/landing" ? "/submit-listing?new=1" : next); router.refresh();} }
    else setErr(data.error || "Sign up failed.");
  };

  return (
    <form onSubmit={submit} className="auth-card">
      <h2 style={{ textAlign: "center", marginBottom: 6 }}>Create Your Account</h2>
      <p className="muted" style={{ textAlign: "center", marginBottom: 20 }}>Join Konexn Afrika to discover and list African-owned businesses</p>
      {confirmation && <p className="field-success">Check your email for a confirmation link before signing in. If no email arrives, contact support.</p>}
      {err && <div className="field-error" style={{ marginBottom: 12 }}>{err}</div>}
      <GoogleSignIn onClick={() => googleSignIn(setErr, next)} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field"><label>First Name*</label><input className="input" placeholder="E.g. John" value={f.firstName} onChange={set("firstName")} required /></div>
        <div className="field"><label>Last Name*</label><input className="input" placeholder="E.g. Doe" value={f.lastName} onChange={set("lastName")} required /></div>
      </div>
      
      <div className="field"><label>Email*</label><input className="input" type="email" placeholder="E.g. john@doe.com" value={f.email} onChange={set("email")} required /></div>
      <div className="field"><label>Password*</label><input className="input" type="password" placeholder="Enter your password" value={f.password} onChange={set("password")} required /></div>
      <div className="field"><label>Phone*</label><input className="input" placeholder="E.g. +1 300 400 5000" value={f.phone} onChange={set("phone")} /></div>
      <button className="btn-green block" type="submit" disabled={loading}>{loading ? "Creating..." : "Sign Up"}</button>
      <p style={{ textAlign: "center", marginTop: 16 }}>
        Already have an account? <Link href={authPath("/login", next)}>Login</Link>
      </p>
    </form>
  );
}
