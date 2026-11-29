'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
export default function CoverUpload({slug}) {
 const [error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 async function submit(e){e.preventDefault();setError('');setMessage('');setBusy(true);try{const result=await fetch(`/api/stores/${encodeURIComponent(slug)}/cover`,{method:'POST',body:new FormData(e.currentTarget)});const data=await result.json();if(!result.ok)throw new Error(data.error);setMessage('Cover saved.');e.target.reset();router.refresh()}catch(err){setError(err.message||'Unable to upload cover.')}finally{setBusy(false)}}
 return <form onSubmit={submit}><div className="field"><label>Store cover image<input className="input" type="file" name="cover" accept="image/jpeg,image/png,image/webp" required/></label><small>JPEG, PNG or WebP, up to 2 MB. The image will be public.</small></div>{error&&<p className="field-error">{error}</p>}{message&&<p className="field-success">{message}</p>}<button className="btn-outline" disabled={busy}>{busy?'Uploading…':'Upload cover'}</button></form>;
}
