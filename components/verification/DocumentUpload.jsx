'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
export default function DocumentUpload({storeId,exists,approved}) {
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const router=useRouter();
  async function upload(e){e.preventDefault();setBusy(true);setMessage('');try{const response=await fetch(`/api/business-document/${encodeURIComponent(storeId)}`,{method:'POST',body:new FormData(e.currentTarget)});const result=await response.json();if(!response.ok)throw new Error(result.error);e.target.reset();setMessage('Document submitted for super-admin review.');router.refresh();}catch(err){setMessage(err.message||'Upload failed.')}finally{setBusy(false)}}
  async function remove(){setBusy(true);setMessage('');try{const response=await fetch(`/api/business-document/${encodeURIComponent(storeId)}`,{method:'DELETE'});const result=await response.json();if(!response.ok)throw new Error(result.error);setMessage('Document removed.');router.refresh();}catch(err){setMessage(err.message||'Unable to remove document.')}finally{setBusy(false)}}
  return <div className="admin-panel"><h3>Private proof of location</h3>
    <p>Upload one redacted document, such as a recent utility or internet bill or a current lease. For a home-based business, a document in your name showing your home address may be used. If the document is in another name, explain it to the review team in your business review.</p>
    <p>Leave the issuer, name, address and relevant date visible. Remove account numbers, SSNs, EINs, financial details and unrelated information. Redact the underlying content, not just a black overlay. Do not upload identity documents.</p>
    <p>Only super admins can view the document in the app. It is deleted from the active database when the storefront is approved; backups may retain copies under the provider's backup policy. If not approved, it remains until you or an admin deletes or replaces it. No automatic expiry is configured for pending or rejected applications.</p>
    <p><strong>{exists?'Document uploaded — waiting for review.':'No document uploaded.'}</strong></p>
    {!approved?<form onSubmit={upload}><label htmlFor="business-document">PDF, JPEG, PNG or WebP, up to 2 MB</label><div className="field"><input id="business-document" type="file" name="document" accept="application/pdf,image/jpeg,image/png,image/webp" required/></div><button className="btn-outline" disabled={busy}>{busy?'Please wait…':exists?'Replace document':'Upload document'}</button></form>:<p>Your store is approved; no document upload is needed until another review is required.</p>}
    {exists&&<button className="btn-outline" type="button" disabled={busy} onClick={remove}>Delete submitted document</button>}
    {message&&<p role="status">{message}</p>}
  </div>;
}
