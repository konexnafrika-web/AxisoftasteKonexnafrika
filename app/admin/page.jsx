import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import Icon from '@/components/icons';
import AdminSidebar, {adminSections} from '@/components/AdminSidebar';
import { getSessionUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase/server';
import { CATEGORIES } from '@/lib/constants';
import { registrationLabel } from '@/lib/store-registration.mjs';
import { reviewStatusLabel } from '@/lib/business-verification.mjs';

async function moderate(form) {
  'use server';
  const db = await supabase();
  const { error } = await db.rpc('moderate_store', { p_store_id: form.get('id'), p_status: form.get('status') });
  if (error) throw new Error('Unable to moderate storefront.');
  revalidatePath('/admin'); revalidatePath('/businesses');
}
async function deleteBusinessDocument(form) {
  'use server';
  const db=await supabase();
  const {error}=await db.rpc('delete_business_document',{p_store_id:form.get('id')});
  if(error)throw new Error('Unable to delete the private document.');
  revalidatePath('/admin');revalidatePath('/vendor');
}
async function reviewBusiness(form) {
  'use server';
  if(form.get('status')==='reviewed' && (form.get('activityChecked')!=='on' || form.get('authorityChecked')!=='on'))throw new Error('Confirm both independent checks before completing a review.');
  const db=await supabase();
  const {error}=await db.rpc('review_business_verification',{p_store_id:form.get('id'),p_status:form.get('status'),p_note:String(form.get('note')||'').trim()});
  if(error)throw new Error('Unable to save business review. A note of at least 10 characters and a submitted application are required.');
  revalidatePath('/admin');revalidatePath('/vendor');revalidatePath('/businesses');
}
async function review(form) {
  'use server';
  const db = await supabase();
  const { error } = await db.rpc('moderate_review', { p_review_id: form.get('id'), p_status: form.get('status') });
  if (error) throw new Error('Unable to moderate review.');
  revalidatePath('/admin');
}
async function saveAnnouncement(form) {
  'use server';
  const db = await supabase();
  const { error } = await db.rpc('set_platform_announcement', { p_message: form.get('message'), p_enabled: form.get('enabled') === 'on' });
  if (error) throw new Error('Unable to save announcement. Enabled announcements require a message of at most 280 characters.');
  revalidatePath('/', 'layout'); revalidatePath('/admin');
}
async function categoryControl(form) {
  'use server';
  const category=String(form.get('category')||'');
  if(!CATEGORIES.some(c=>c.slug===category)) throw new Error('Invalid category');
  const db=await supabase();
  const {error}=await db.rpc('set_category_applications',{p_category:category,p_enabled:form.get('enabled')==='true'});
  if(error)throw new Error('Unable to update category');
  revalidatePath('/admin');revalidatePath('/submit-listing');
}
async function moderateSubdomain(form) {
  'use server';
  const db=await supabase();
  const {error}=await db.rpc('moderate_subdomain',{p_id:form.get('id'),p_status:form.get('status')});
  if(error)throw new Error('Unable to update subdomain request');
  revalidatePath('/admin');revalidatePath('/vendor');
}
const formatUsd = amount => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(amount));
const formatDate = value => `${new Date(value).toLocaleString('en-US',{timeZone:'UTC'})} UTC`;
const pageNames = {home:'Home',businesses:'Business directory',storefront:'Storefronts',about:'About',contact:'Contact',blog:'Blog',faqs:'FAQs',other:'Other pages'};
const pageNumber = value => Math.min(10000, Math.max(1, Number.parseInt(value,10) || 1));
function Metric({icon,label,value,description,href}) {
  return <Link href={href} className="admin-stat"><span className="admin-stat-icon"><Icon name={icon} size={21}/></span><span className="admin-stat-label">{label}</span><strong>{value.toLocaleString('en-US')}</strong><span className="admin-stat-description">{description}</span></Link>;
}
export default async function Admin({ searchParams }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'admin') redirect('/account');
  const params = await searchParams;
  const requested = typeof params.section === 'string' ? params.section : (params.page ? 'audit' : params.orders ? 'orders' : 'overview');
  const active = adminSections.some(section=>section.id===requested) ? requested : 'overview';
  const activeLabel=adminSections.find(section=>section.id===active).label;
  const auditPage=pageNumber(params.page), orderPage=pageNumber(params.orders), visitPage=pageNumber(params.visits);
  const db = await supabase();
  // Retention runs on new page views, so filter by UTC date even during quiet periods.
  const today = new Date().toISOString().slice(0,10);
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 29 * 86400000).toISOString().slice(0,10);
  const [pendingStores,approvedStores,pendingReviews,pendingSubdomains,unpaidOrders] = await Promise.all([
    db.from('stores').select('id',{count:'exact',head:true}).eq('status','pending'),
    db.from('stores').select('id',{count:'exact',head:true}).eq('status','approved'),
    db.from('reviews').select('id',{count:'exact',head:true}).eq('status','pending'),
    db.from('subdomain_requests').select('id',{count:'exact',head:true}).eq('status','pending'),
    db.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','unpaid'),
  ]);
  if([pendingStores,approvedStores,pendingReviews,pendingSubdomains,unpaidOrders].some(x=>x.error))throw new Error('Admin dashboard unavailable');
  const counts={stores:pendingStores.count,reviews:pendingReviews.count,subdomains:pendingSubdomains.count};
  let data = null, secondary = null;
  if(active==='overview') {
    [data, secondary] = await Promise.all([db.from('site_page_views').select('page,views').gte('view_date',since).lte('view_date',today),db.from('audit_log').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(5)]);
  } else if(active==='analytics') {
    const detailedEnabled=process.env.VISIT_LOG_ENABLED === 'true' && process.env.VERCEL_ENV === 'production' && !!process.env.SUPABASE_VISIT_LOG_KEY;
    [data, secondary]=await Promise.all([db.from('site_page_views').select('view_date,page,views').gte('view_date',since).lte('view_date',today).order('view_date',{ascending:false}),detailedEnabled ? db.rpc('admin_visit_log',{p_page:visitPage}) : Promise.resolve(null)]);
  }
  else if(active==='stores') { const [stores,registration,verification,documents]=await Promise.all([db.from('stores').select('*').order('created_at',{ascending:false}),db.from('store_registration').select('store_id,registration_status'),db.from('business_verification').select('*'),db.from('business_documents').select('store_id,uploaded_at')]); data=stores; secondary=registration; if(verification.error || documents.error)throw new Error('Business reviews unavailable'); data.verification=verification.data; data.documents=documents.data; }
  else if(active==='reviews') data=await db.from('reviews').select('*').eq('status','pending').order('created_at',{ascending:false});
  else if(active==='categories') data=await db.from('category_controls').select('*');
  else if(active==='subdomains') data=await db.from('subdomain_requests').select('*,stores(name)').order('created_at',{ascending:false});
  else if(active==='messages') data=await db.from('messages').select('id,store_id,customer_id,body,created_at,stores(name)').order('created_at',{ascending:false}).limit(50);
  else if(active==='orders') data=await db.rpc('admin_order_report',{p_page:orderPage});
  else if(active==='audit') data=await db.from('audit_log').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range((auditPage-1)*30,auditPage*30);
  else if(active==='announcement') data=await db.from('platform_announcement').select('*').eq('id',true).maybeSingle();
  if(data?.error || (active !== 'analytics' && secondary?.error))throw new Error('Admin section unavailable');
  const rows=Array.isArray(data?.data)?data.data:[];
  const registrations = active==='stores' ? Object.fromEntries((secondary?.data || []).map(row=>[row.store_id,row.registration_status])) : {};
  const verifications = active==='stores' ? Object.fromEntries((data?.verification || []).map(row=>[row.store_id,row])) : {};
  const documents = active==='stores' ? Object.fromEntries((data?.documents || []).map(row=>[row.store_id,row])) : {};
  const totals=Object.fromEntries(Object.keys(pageNames).map(key=>[key,0]));
  if(active==='overview'||active==='analytics') for(const row of rows) if(Object.hasOwn(totals,row.page)) totals[row.page]+=Number(row.views);
  const allViews=Object.values(totals).reduce((a,b)=>a+b,0);
  return <div className="admin-workspace"><div className="admin-shell">
    <AdminSidebar active={active} counts={counts} email={user.email}/>
    <div className="admin-main">
      <header className="admin-topbar"><div><p className="admin-eyebrow">KONEXN AFRIKA <span>/</span> SUPER ADMIN</p><h1>{activeLabel}</h1></div><div className="admin-top-actions"><span className="admin-user"><Icon name="shield" size={16}/> {user.name}</span><Link className="admin-top-link" href="/account">My account</Link></div></header>
      <div className="admin-content">
        {active==='overview' && <section className="admin-overview"><div className="admin-welcome"><div><p className="admin-eyebrow">PLATFORM OVERVIEW</p><h2>Welcome back, {user.name}</h2><p>Keep track of your marketplace and what needs your attention.</p></div><Link className="admin-primary" href="/admin?section=stores">Review storefronts <span aria-hidden="true">→</span></Link></div>
          <div className="admin-stat-grid"><Metric icon="store" label="Approved storefronts" value={approvedStores.count} description="Currently visible" href="/admin?section=stores"/><Metric icon="clock" label="Pending applications" value={counts.stores} description="Awaiting your review" href="/admin?section=stores"/><Metric icon="star" label="Pending reviews" value={counts.reviews} description="Awaiting moderation" href="/admin?section=reviews"/><Metric icon="chart" label="Page views" value={allViews} description="Last 30 days · approximate" href="/admin?section=analytics"/></div>
          <div className="admin-overview-grid"><div className="admin-panel"><div className="admin-panel-heading"><div><p className="admin-eyebrow">YOUR WORKSPACE</p><h2>Needs your attention</h2></div><span className="admin-panel-icon"><Icon name="bell" size={20}/></span></div><p>Review current marketplace activity and requests.</p><div className="admin-queue"><Link href="/admin?section=stores"><span><Icon name="store" size={18}/> Storefront applications</span><strong>{counts.stores} pending →</strong></Link><Link href="/admin?section=reviews"><span><Icon name="star" size={18}/> Customer reviews</span><strong>{counts.reviews} pending →</strong></Link><Link href="/admin?section=subdomains"><span><Icon name="shield" size={18}/> Subdomain requests</span><strong>{counts.subdomains} pending →</strong></Link><Link href="/admin?section=orders"><span><Icon name="cart" size={18}/> Unpaid order requests</span><strong>{unpaidOrders.count} unpaid →</strong></Link></div></div>
          <div className="admin-panel"><div className="admin-panel-heading"><div><p className="admin-eyebrow">LATEST UPDATES</p><h2>Recent activity</h2></div><Link href="/admin?section=audit">View audit log →</Link></div>{secondary.data.length?secondary.data.map(event=><div className="admin-recent" key={event.id}><span className="admin-activity-dot"/><div><strong>{event.action.replaceAll('_',' ')}</strong><p>{formatDate(event.created_at)}</p></div></div>):<p>No audit activity yet.</p>}<p className="admin-muted-note">Selected recorded events only; historical activity may be missing.</p></div></div>
          <div className="admin-preview-note"><Icon name="shield" size={18}/><p><strong>Preview mode.</strong> Payments are not connected; order requests are unpaid. Subdomain approvals do not provision DNS.</p></div>
        </section>}
        {active==='analytics' && <section className="admin-section" id="analytics"><div className="admin-section-heading"><div><p className="admin-eyebrow">INSIGHTS</p><h2>Page analytics</h2><p>Understand how visitors explore the marketplace.</p></div></div><div className="admin-panel"><p>Approximate page views, last 30 days (UTC). These are not unique visitors and can include repeat visits or automated traffic.</p><p className="admin-views-total">{allViews.toLocaleString('en-US')} <span>page views</span></p><div className="admin-metrics">{Object.entries(totals).map(([key,count])=><div key={key}><strong>{count.toLocaleString('en-US')}</strong><span>{pageNames[key]}</span></div>)}</div><p className="muted">Aggregates contain no IP addresses or account IDs. The separate visit log respects opt-outs and browser privacy signals.</p></div><div className="admin-panel"><h3>Recent visit log</h3><p>Last 30 days, UTC. Only super admins can view this log. IP addresses may be shared or masked by a proxy; events can be missing or automated. No URL paths or query strings are stored.</p>{!secondary ? <p>Detailed visit logging is not enabled.</p> : secondary.error ? <p>Visit log unavailable. Please check its database configuration.</p> : null}{(secondary?.data || []).slice(0,50).map(v=><div className="admin-audit-entry" key={v.visit_id}><strong>{formatDate(v.visited_at)} · {pageNames[v.page] || "Other pages"}</strong><p>IP: {v.ip_address}</p><p>{v.signed_in ? `Signed in: ${v.display_name || "Name unavailable"} · ${v.email || "Account unavailable"}` : "Anonymous visitor"}</p></div>)}{secondary && !secondary.error && !(secondary.data || []).length && <p>No visits recorded on this page.</p>}<div className="action-row">{visitPage>1&&<Link className="btn-outline" href={`/admin?section=analytics&visits=${visitPage-1}#analytics`}>Previous</Link>}{(secondary?.data || []).length>50&&<Link className="btn-outline" href={`/admin?section=analytics&visits=${visitPage+1}#analytics`}>Next</Link>}</div></div></section>}
        {active==='announcement' && <section className="admin-section" id="announcement"><div className="admin-section-heading"><div><p className="admin-eyebrow">COMMUNITY</p><h2>Site announcement</h2><p>Publish a message across the site or disable it without deleting the draft.</p></div></div><div className="admin-panel"><form action={saveAnnouncement}><div className="field"><label htmlFor="announcement-message">Message (maximum 280 characters)</label><textarea id="announcement-message" name="message" className="textarea" maxLength={280} rows={3} defaultValue={data.data?.message || ''}/></div><label><input type="checkbox" name="enabled" defaultChecked={data.data?.enabled || false}/> Display announcement</label><div className="action-row"><button className="btn-green sm" type="submit">Save announcement</button></div></form></div></section>}
        {active==='stores' && <section className="admin-section" id="stores"><div className="admin-section-heading"><div><p className="admin-eyebrow">MARKETPLACE</p><h2>Storefront moderation</h2><p>Check the business is operating and that the applicant can represent it. A state registry match alone does not establish ownership. Review is manual and is not legal or licensing verification.</p></div><span className="admin-status-chip">{counts.stores} pending</span></div><div className="dashboard-grid">{rows.map(s=>{const v=verifications[s.id], doc=documents[s.id];return <article className="admin-panel admin-store-card" key={s.id}><div className="dash-heading"><h3>{s.name}</h3><span className="status-pill">{s.status}</span></div><p>{s.city} {s.location} · {s.category}</p><p>{s.description}</p><p>Registration: {registrationLabel(registrations[s.id])} · self-reported</p><p>{s.contact_email} {s.contact_phone}</p><h4>Business review: {reviewStatusLabel(v?.review_status)}</h4>{doc?<div><p>Private location proof received · <a href={`/api/admin/business-document/${encodeURIComponent(s.id)}`}>Download for review</a>. It will be deleted from the active database on approval. Treat downloaded files as untrusted and delete any local copies after review.</p><form action={deleteBusinessDocument}><input type="hidden" name="id" value={s.id}/><button className="btn-outline">Delete private document</button></form></div>:<p>{s.status==='approved'?'Location proof is no longer stored after approval.':'Private location proof is required before review and approval.'}</p>}{v?<><p>Applicant: {v.applicant_name} · {v.relationship==='owner'?'Owner':'Authorized representative'}</p><p>Operating since: {v.started_year} · applicant attests the business is currently operating</p><p>How to check: {v.evidence_description}</p>{v.evidence_url&&<p>Public reference (copy and inspect carefully): {v.evidence_url}</p>}{v.review_note&&<p>Review note (visible to applicant): {v.review_note}</p>}<p className="muted">Independently check activity and authority, using appropriate state/local sources or independent business contact. Never rely on an applicant’s claim alone. Do not include sensitive information in the note.</p><details><summary>Request more information</summary><form action={reviewBusiness}><input type="hidden" name="id" value={s.id}/><input type="hidden" name="status" value="info_requested"/><div className="field"><label>Request, visible to applicant<textarea name="note" className="textarea" required minLength={10} maxLength={1000} placeholder="Explain what information is needed."/></label></div><button className="btn-outline">Send request</button></form></details><details><summary>Complete business review</summary><form action={reviewBusiness}><input type="hidden" name="id" value={s.id}/><input type="hidden" name="status" value="reviewed"/><div className="field"><label><input type="checkbox" name="activityChecked" required/> I independently checked that the business is operating.</label></div><div className="field"><label><input type="checkbox" name="authorityChecked" required/> I checked the applicant’s connection or authority to represent the business.</label></div><div className="field"><label>Checks performed, visible to applicant<textarea name="note" className="textarea" required minLength={10} maxLength={1000} placeholder="Describe the checks performed without sensitive information."/></label></div><button className="btn-outline" disabled={!doc}>Mark review complete</button></form></details></>:<p>The applicant has not submitted business review details. Ask them to complete Business review in their store profile.</p>}<div className="action-row">{['approved','rejected','suspended'].filter(x=>x!==s.status).map(x=><form action={moderate} key={x}><input type="hidden" name="id" value={s.id}/><input type="hidden" name="status" value={x}/><button disabled={x==='approved'&&(v?.review_status!=='reviewed'||!doc)} className={x==='approved'?'btn-green sm':'btn-outline'}>{x==='approved'?'Approve':x==='rejected'?'Reject':'Suspend'}</button></form>)}</div>{s.status!=='approved'&&v?.review_status!=='reviewed'&&<p className="muted">Complete the business review before approving.</p>}</article>})}</div>{!rows.length&&<div className="admin-panel admin-empty"><Icon name="store" size={24}/><p>No storefront applications yet.</p></div>}</section>}
        {active==='categories' && <section className="admin-section" id="categories"><div className="admin-section-heading"><div><p className="admin-eyebrow">MARKETPLACE</p><h2>Category applications</h2><p>Disable new storefront applications without hiding existing approved stores.</p></div></div><div className="admin-panel">{CATEGORIES.map(c=>{const enabled=rows.find(x=>x.category===c.slug)?.applications_enabled ?? true;return <div className="dash-list" key={c.slug}><span>{c.name} · {enabled?'Open':'Closed'}</span><form action={categoryControl}><input type="hidden" name="category" value={c.slug}/><input type="hidden" name="enabled" value={String(!enabled)}/><button className="btn-outline">{enabled?'Close applications':'Open applications'}</button></form></div>})}</div></section>}
        {active==='subdomains' && <section className="admin-section" id="subdomains"><div className="admin-section-heading"><div><p className="admin-eyebrow">MARKETPLACE</p><h2>Subdomain requests</h2><p>Approval does not provision a domain or configure DNS.</p></div><span className="admin-status-chip">{counts.subdomains} pending</span></div><div className="admin-panel">{!rows.length&&<p>No requests yet.</p>}{rows.map(d=><div className="dash-list" key={d.id}><div><strong>{d.label}</strong><p>{d.stores?.name||d.store_id} · {d.status}</p></div><div className="action-row">{['approved','rejected'].filter(x=>x!==d.status).map(status=><form action={moderateSubdomain} key={status}><input type="hidden" name="id" value={d.id}/><input type="hidden" name="status" value={status}/><button className="btn-outline">{status==='approved'?'Approve':'Reject'}</button></form>)}</div></div>)}</div></section>}
        {active==='reviews' && <section className="admin-section" id="reviews"><div className="admin-section-heading"><div><p className="admin-eyebrow">MARKETPLACE</p><h2>Reviews awaiting moderation</h2><p>Approve or reject customer reviews.</p></div><span className="admin-status-chip">{counts.reviews} pending</span></div>{!rows.length&&<div className="admin-panel admin-empty"><Icon name="star" size={24}/><p>No pending reviews.</p></div>}{rows.map(r=><div className="admin-panel" key={r.id}><strong>{r.rating}/5</strong><p>{r.comment}</p><div className="action-row">{['approved','rejected'].map(x=><form action={review} key={x}><input type="hidden" name="id" value={r.id}/><input type="hidden" name="status" value={x}/><button className="btn-outline">{x==='approved'?'Approve':'Reject'}</button></form>)}</div></div>)}</section>}
        {active==='messages' && <section className="admin-section" id="messages"><div className="admin-section-heading"><div><p className="admin-eyebrow">COMMUNITY</p><h2>Recent messages</h2><p>Latest 50 messages. This view is read-only; reply and conversation management are not available here yet.</p></div></div><div className="admin-panel">{rows.map(m=><div className="admin-audit-entry" key={m.id}><strong>{m.stores?.name || m.store_id}</strong><p>{formatDate(m.created_at)} · Customer: {m.customer_id}</p><p>{m.body}</p></div>)}{!rows.length&&<p>No messages yet.</p>}</div></section>}
        {active==='orders' && <section className="admin-section" id="orders"><div className="admin-section-heading"><div><p className="admin-eyebrow">MARKETPLACE</p><h2>Customer order requests</h2><p>Review requested items, customers and amounts in USD.</p></div></div><div className="admin-panel"><p>These are unpaid order requests, not payment records. Online payments are not connected; any payment arranged directly with a seller is unknown to this platform.</p>{rows.slice(0,30).map(o=><article className="admin-audit-entry" key={o.order_id}><strong>Order {o.order_id}</strong><p>{formatDate(o.created_at)} · {o.store_name}</p><p>Customer: {o.customer_email || o.customer_id}</p><p>Order status: {o.status} · Platform payment status: {o.payment_status}</p><ul>{o.items.map((item,index)=><li key={`${item.product_id}-${index}`}>{item.name} · {item.quantity} × {formatUsd(item.unit_price)} = {formatUsd(Number(item.quantity)*Number(item.unit_price))} requested</li>)}</ul><p><strong>Requested total: {formatUsd(o.requested_total)}</strong> · Paid on platform: not recorded</p></article>)}{!rows.length&&<p>No order requests on this page.</p>}<div className="action-row">{orderPage>1&&<Link className="btn-outline" href={`/admin?section=orders&orders=${orderPage-1}#orders`}>Previous</Link>}{rows.length>30&&<Link className="btn-outline" href={`/admin?section=orders&orders=${orderPage+1}#orders`}>Next</Link>}</div></div></section>}
        {active==='audit' && <section className="admin-section" id="audit"><div className="admin-section-heading"><div><p className="admin-eyebrow">INSIGHTS</p><h2>Audit log</h2><p>Selected marketplace activity and administrative changes.</p></div></div><div className="admin-panel"><p>Recorded from the time each event was enabled. Order amounts are requests, not proof of payment. This log does not yet cover every event or historical activity.</p>{rows.slice(0,30).map(a=><div className="admin-audit-entry" key={a.id}><strong>{a.action.replaceAll('_',' ')}</strong><p>{formatDate(a.created_at)} · Actor: {a.actor_id || 'system'}{a.store_id && ` · Store: ${a.store_id}`}</p><code>{JSON.stringify(a.detail)}</code></div>)}{!rows.length&&<p>No activity on this page.</p>}<div className="action-row">{auditPage>1&&<Link className="btn-outline" href={`/admin?section=audit&page=${auditPage-1}#audit`}>Previous</Link>}{rows.length>30&&<Link className="btn-outline" href={`/admin?section=audit&page=${auditPage+1}#audit`}>Next</Link>}</div></div></section>}
      </div>
    </div>
  </div></div>;
}
