"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

async function googleSignIn(setErr) {
  const sb=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:`${window.location.origin}/auth/callback`}});
  if(error)setErr(error.message);
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next")?.startsWith("/") && !params.get("next")?.startsWith("//") ? params.get("next") : "/account";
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
      <button className="btn-outline block" type="button" onClick={() => googleSignIn(setErr)}>Continue with Google</button><p style={{textAlign:"center",margin:"12px"}}>or use email</p>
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
        Don't have an account? <Link href="/signup">Register</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [f, setF] = useState({ firstName: "", lastName: "", username: "", email: "", password: "", phone: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) { if(data.needsConfirmation) setConfirmation(true); else {router.push("/submit-listing?new=1"); router.refresh();} }
    else setErr(data.error || "Sign up failed.");
  };

  return (
    <form onSubmit={submit} className="auth-card">
      <h2 style={{ textAlign: "center", marginBottom: 6 }}>Create Your Account</h2>
      <p className="muted" style={{ textAlign: "center", marginBottom: 20 }}>Join Konexn Afrika to discover and list African-owned businesses</p>
      {confirmation && <p className="field-success">Check your email for a confirmation link before signing in. If no email arrives, contact support.</p>}
      {err && <div className="field-error" style={{ marginBottom: 12 }}>{err}</div>}
      <button className="btn-outline block" type="button" onClick={() => googleSignIn(setErr)}>Continue with Google</button><p style={{textAlign:"center",margin:"12px"}}>or use email</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="field"><label>First Name*</label><input className="input" placeholder="E.g. John" value={f.firstName} onChange={set("firstName")} required /></div>
        <div className="field"><label>Last Name*</label><input className="input" placeholder="E.g. Doe" value={f.lastName} onChange={set("lastName")} required /></div>
      </div>
      
      <div className="field"><label>Email*</label><input className="input" type="email" placeholder="E.g. john@doe.com" value={f.email} onChange={set("email")} required /></div>
      <div className="field"><label>Password*</label><input className="input" type="password" placeholder="Enter your password" value={f.password} onChange={set("password")} required /></div>
      <div className="field"><label>Phone*</label><input className="input" placeholder="E.g. +1 300 400 5000" value={f.phone} onChange={set("phone")} /></div>
      <button className="btn-green block" type="submit" disabled={loading}>{loading ? "Creating..." : "Sign Up"}</button>
      <p style={{ textAlign: "center", marginTop: 16 }}>
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </form>
  );
}
