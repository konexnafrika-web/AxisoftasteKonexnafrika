import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import TitleBanner from '@/components/TitleBanner';
import { getSessionUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase/server';
import { CATEGORIES } from '@/lib/constants';

async function moderate(form) {
  'use server';
  const db = await supabase();
  const { error } = await db.rpc('moderate_store', { p_store_id: form.get('id'), p_status: form.get('status') });
  if (error) throw new Error('Unable to moderate storefront.');
  revalidatePath('/admin'); revalidatePath('/businesses');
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
const pageNames = {home:'Home',businesses:'Business directory',storefront:'Storefronts',about:'About',contact:'Contact',blog:'Blog',faqs:'FAQs'};
export default async function Admin({ searchParams }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'admin') redirect('/account');
  const params = await searchParams;
  const auditPage = Math.min(10000, Math.max(1, Number.parseInt(params.page, 10) || 1));
  const orderPage = Math.min(10000, Math.max(1, Number.parseInt(params.orders, 10) || 1));
  const db = await supabase();
  const [ss, rr, aa, announcement, analytics, messages, categories, subdomains, orders] = await Promise.all([
    db.from('stores').select('*').order('created_at',{ascending:false}),
    db.from('reviews').select('*').eq('status','pending'),
    db.from('audit_log').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range((auditPage-1)*30,auditPage*30),
    db.from('platform_announcement').select('*').eq('id',true).maybeSingle(),
    db.from('site_page_views').select('view_date,page,views').order('view_date',{ascending:false}),
    db.from('messages').select('id,store_id,customer_id,body,created_at').order('created_at',{ascending:false}).limit(50),
    db.from('category_controls').select('*'),
    db.from('subdomain_requests').select('*').order('created_at',{ascending:false}),
    db.rpc('admin_order_report',{p_page:orderPage}),
  ]);
  if (ss.error || rr.error || aa.error || announcement.error || analytics.error || messages.error || categories.error || subdomains.error || orders.error) throw new Error('Admin dashboard unavailable');
  const totals = Object.fromEntries(Object.keys(pageNames).map(key => [key, 0]));
  for (const row of analytics.data) if (Object.hasOwn(totals,row.page)) totals[row.page] += Number(row.views);
  const allViews = Object.values(totals).reduce((a,b) => a+b,0);
  const logs = aa.data.slice(0,30);
  return <><TitleBanner title="Super admin"/><div className="soft-area"><div className="container-k">
    <div className="dash-heading"><div><h2>Super admin dashboard</h2><p>Manage your marketplace and community.</p></div><Link className="btn-outline" href="/account">My account</Link></div>
    <nav className="admin-nav" aria-label="Admin sections"><a href="#analytics">Analytics</a><a href="#announcement">Announcement</a><a href="#stores">Storefronts</a><a href="#categories">Categories</a><a href="#subdomains">Subdomains</a><a href="#reviews">Reviews</a><a href="#messages">Messages</a><a href="#orders">Orders</a><a href="#audit">Audit log</a></nav>
    <section id="analytics" className="admin-section"><h2>Page analytics</h2><div className="card-white dashboard-card"><p>Approximate public page views, last 30 days (UTC). These are not unique visitors and can include repeat visits or automated traffic.</p><p className="admin-views-total">{allViews.toLocaleString('en-US')} <span>page views</span></p><div className="admin-metrics">{Object.entries(totals).map(([key,count])=><div key={key}><strong>{count.toLocaleString('en-US')}</strong><span>{pageNames[key]}</span></div>)}</div><p className="muted">Counts start when this feature is enabled; analytics respects browser Global Privacy Control and Do Not Track. No IP addresses, user IDs, search terms, or session IDs are stored in these aggregates.</p></div></section>
    <section id="announcement" className="admin-section"><h2>Site announcement</h2><div className="card-white dashboard-card"><p>Publish a message across the site or disable it without deleting the draft.</p><form action={saveAnnouncement}><div className="field"><label htmlFor="announcement-message">Message (maximum 280 characters)</label><textarea id="announcement-message" name="message" className="textarea" maxLength={280} rows={3} defaultValue={announcement.data?.message || ''}/></div><label><input type="checkbox" name="enabled" defaultChecked={announcement.data?.enabled || false}/> Display announcement</label><div className="action-row"><button className="btn-green sm" type="submit">Save announcement</button></div></form></div></section>
    <section id="stores" className="admin-section"><h2>Storefront moderation</h2><p>Review applications and manage storefront visibility.</p><div className="dashboard-grid">{ss.data.map(s=><article className="card-white dashboard-card" key={s.id}><div className="dash-heading"><h3>{s.name}</h3><span className="status-pill">{s.status}</span></div><p>{s.city} {s.location} · {s.category}</p><p>{s.description}</p><p>{s.contact_email} {s.contact_phone}</p><div className="action-row">{['approved','rejected','suspended'].filter(x=>x!==s.status).map(x=><form action={moderate} key={x}><input type="hidden" name="id" value={s.id}/><input type="hidden" name="status" value={x}/><button className={x==='approved'?'btn-green sm':'btn-outline'}>{x==='approved'?'Approve':x==='rejected'?'Reject':'Suspend'}</button></form>)}</div></article>)}</div>{!ss.data.length&&<p>No storefront applications yet.</p>}</section>
    <section id="categories" className="admin-section"><h2>Category applications</h2><p>Disable new storefront applications for a category without hiding existing approved stores.</p><div className="card-white dashboard-card">{CATEGORIES.map(c=>{const enabled=categories.data.find(x=>x.category===c.slug)?.applications_enabled ?? true;return <div className="dash-list" key={c.slug}><span>{c.name} · {enabled?'Open':'Closed'}</span><form action={categoryControl}><input type="hidden" name="category" value={c.slug}/><input type="hidden" name="enabled" value={String(!enabled)}/><button className="btn-outline">{enabled?'Close applications':'Open applications'}</button></form></div>})}</div></section>
    <section id="subdomains" className="admin-section"><h2>Subdomain requests</h2><p>Approval does not provision a domain or configure DNS.</p><div className="card-white dashboard-card">{!subdomains.data.length&&<p>No requests yet.</p>}{subdomains.data.map(d=><div className="dash-list" key={d.id}><div><strong>{d.label}</strong><p>{ss.data.find(s=>s.id===d.store_id)?.name||d.store_id} · {d.status}</p></div><div className="action-row">{['approved','rejected'].filter(x=>x!==d.status).map(status=><form action={moderateSubdomain} key={status}><input type="hidden" name="id" value={d.id}/><input type="hidden" name="status" value={status}/><button className="btn-outline">{status==='approved'?'Approve':'Reject'}</button></form>)}</div></div>)}</div></section>
    <section id="reviews" className="admin-section"><h2>Reviews awaiting moderation</h2>{!rr.data.length&&<p>No pending reviews.</p>}{rr.data.map(r=><div className="card-white dashboard-card" key={r.id}><strong>{r.rating}/5</strong><p>{r.comment}</p><div className="action-row">{['approved','rejected'].map(x=><form action={review} key={x}><input type="hidden" name="id" value={r.id}/><input type="hidden" name="status" value={x}/><button className="btn-outline">{x==='approved'?'Approve':'Reject'}</button></form>)}</div></div>)}</section>
    <section id="messages" className="admin-section"><h2>Recent messages</h2><div className="card-white dashboard-card"><p>Latest 50 messages. This view is read-only; reply and conversation management are not available here yet.</p>{messages.data.map(m=><div className="admin-audit-entry" key={m.id}><strong>{ss.data.find(s=>s.id===m.store_id)?.name || m.store_id}</strong><p>{new Date(m.created_at).toLocaleString('en-US',{timeZone:'UTC'})} UTC · Customer: {m.customer_id}</p><p>{m.body}</p></div>)}{!messages.data.length&&<p>No messages yet.</p>}</div></section>
    <section id="orders" className="admin-section"><h2>Customer order requests</h2><div className="card-white dashboard-card"><p>These are unpaid order requests, not payment records. Online payments are not connected; any payment arranged directly with a seller is unknown to this platform.</p>{orders.data.slice(0,30).map(o=><article className="admin-audit-entry" key={o.order_id}><strong>Order {o.order_id}</strong><p>{new Date(o.created_at).toLocaleString('en-US',{timeZone:'UTC'})} UTC · {o.store_name}</p><p>Customer: {o.customer_email || o.customer_id}</p><p>Order status: {o.status} · Platform payment status: {o.payment_status}</p><ul>{o.items.map((item,index)=><li key={`${item.product_id}-${index}`}>{item.name} · {item.quantity} × {formatUsd(item.unit_price)} = {formatUsd(Number(item.quantity)*Number(item.unit_price))} requested</li>)}</ul><p><strong>Requested total: {formatUsd(o.requested_total)}</strong> · Paid on platform: not recorded</p></article>)}{!orders.data.length&&<p>No order requests on this page.</p>}<div className="action-row">{orderPage>1&&<Link className="btn-outline" href={`/admin?page=${auditPage}&orders=${orderPage-1}#orders`}>Previous</Link>}{orders.data.length>30&&<Link className="btn-outline" href={`/admin?page=${auditPage}&orders=${orderPage+1}#orders`}>Next</Link>}</div></div></section>
    <section id="audit" className="admin-section"><h2>Audit log</h2><div className="card-white dashboard-card"><p>Selected marketplace activity and administrative changes, recorded from the time each event was enabled. Order amounts are requests, not proof of payment. This log does not yet cover every event or historical activity.</p>{logs.map(a=><div className="admin-audit-entry" key={a.id}><strong>{a.action.replaceAll('_',' ')}</strong><p>{new Date(a.created_at).toLocaleString('en-US',{timeZone:'UTC'})} UTC · Actor: {a.actor_id || 'system'}{a.store_id && ` · Store: ${a.store_id}`}</p><code>{JSON.stringify(a.detail)}</code></div>)}{!logs.length&&<p>No activity on this page.</p>}<div className="action-row">{auditPage>1&&<Link className="btn-outline" href={`/admin?page=${auditPage-1}&orders=${orderPage}#audit`}>Previous</Link>}{aa.data.length>30&&<Link className="btn-outline" href={`/admin?page=${auditPage+1}&orders=${orderPage}#audit`}>Next</Link>}</div></div></section>
  </div></div></>;
}
