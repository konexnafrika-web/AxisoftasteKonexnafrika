"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, LOCATIONS, TYPES } from '@/lib/constants';
export default function StoreForm({user,disabledCategories=[]}) {
 const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e){e.preventDefault(); setBusy(true); setError(''); try{const body=Object.fromEntries(new FormData(e.currentTarget));const res=await fetch('/api/stores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await res.json();if(!res.ok) throw new Error(data.error);router.push(`/vendor?store=${encodeURIComponent(data.id)}`);router.refresh();}catch(err){setError(err.message||'Unable to submit.');setBusy(false)}}
 return <form className="auth-card" style={{maxWidth:700}} onSubmit={submit}><h2>Tell us about your business</h2><p>Hi {user}, create your storefront and submit it for review by our team.</p>{error&&<p className="field-error">{error}</p>}
 <div className="field"><label>Business name *</label><input className="input" name="name" required maxLength={120}/></div>
 <div className="field"><label>Business type *</label><select className="select" name="type" required defaultValue=""><option value="" disabled>Choose a type</option>{TYPES.map(x=><option key={x.key} value={x.key}>{x.label}</option>)}</select></div>
 <div className="field"><label>Category *</label><select className="select" name="category" required defaultValue=""><option value="" disabled>Choose a category</option>{CATEGORIES.filter(x=>!disabledCategories.includes(x.slug)).map(x=><option key={x.slug} value={x.slug}>{x.name}</option>)}</select></div>
 <div className="field"><label>State *</label><select className="select" name="location" required defaultValue=""><option value="" disabled>Choose a state</option>{LOCATIONS.map(x=><option key={x.slug} value={x.slug}>{x.name}</option>)}</select></div>
 <div className="field"><label>City</label><input className="input" name="city" maxLength={100}/></div><div className="field"><label>Business description</label><textarea className="textarea" name="description" maxLength={3000}/></div>
 <div className="field"><label>Business email</label><input className="input" name="contactEmail" type="email"/></div><div className="field"><label>Business phone</label><input className="input" name="contactPhone"/></div><div className="field"><label>Address</label><input className="input" name="address"/></div><button className="btn-green" disabled={busy}>{busy?'Submitting…':'Submit for review'}</button></form>
}
