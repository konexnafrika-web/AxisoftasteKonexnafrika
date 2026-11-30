import Link from 'next/link';
import Icon from '@/components/icons';
import Logo from '@/components/Logo';
import { vendorUrl } from '@/lib/vendor-navigation.mjs';

export const vendorSections = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', group: 'WORKSPACE' },
  { id: 'profile', label: 'Store profile', icon: 'store', group: 'MY STOREFRONT' },
  { id: 'listings', label: 'Products & services', icon: 'box' },
  { id: 'domain', label: 'Subdomain request', icon: 'language' },
  { id: 'orders', label: 'Order requests', icon: 'cart', group: 'CUSTOMER ACTIVITY' },
  { id: 'requests', label: 'Quotes & bookings', icon: 'receipt' },
  { id: 'availability', label: 'Booking availability', icon: 'calendar' },
  { id: 'messages', label: 'Messages', icon: 'chat' },
  { id: 'reviews', label: 'Reviews', icon: 'star' },
];
function Navigation({active, store}) {
  return <nav className="admin-sidebar-nav" aria-label="Store management sections">{vendorSections.map(item => <div key={item.id}>
    {item.group && <p className="admin-nav-group">{item.group}</p>}
    <Link href={vendorUrl(store?.id, item.id)} className={`admin-sidebar-link${active === item.id ? ' is-active' : ''}`} aria-current={active === item.id ? 'page' : undefined}>
      <Icon name={item.icon} size={18}/><span>{item.label}</span>
    </Link>
  </div>)}</nav>;
}
function StoreList({stores, store, active}) {
  if (!stores.length) return null;
  return <div className="vendor-store-list"><p className="admin-nav-group">YOUR STOREFRONTS</p>{stores.map(s => <Link className={`vendor-store-link${s.id===store?.id?' is-selected':''}`} key={s.id} href={vendorUrl(s.id, active)} aria-current={s.id===store?.id?'true':undefined}><Icon name="store" size={16}/><span>{s.name}</span></Link>)}<Link className="vendor-new-store" href="/submit-listing">+ Create storefront</Link></div>;
}
export default function VendorSidebar({active, stores, store, email}) {
  return <>
    <aside className="admin-sidebar" aria-label="Vendor sidebar">
      <div className="admin-sidebar-brand"><Link href="/" aria-label="Konexn Afrika home"><Logo height={45}/></Link><div><strong>Konexn Afrika</strong><span>VENDOR WORKSPACE</span></div></div>
      <p className="admin-sidebar-email">{email}</p>
      <StoreList stores={stores} store={store} active={active}/>
      {store && <Navigation active={active} store={store}/>}
      <div className="admin-sidebar-bottom"><Link href="/account"><Icon name="user" size={17}/> My account</Link><Link href="/"><Icon name="home" size={17}/> Public site</Link></div>
    </aside>
    <details className="admin-mobile-menu"><summary><Icon name="menu" size={19}/><span>Store management menu</span><Icon name="chevronDown" size={17}/></summary>
      <StoreList stores={stores} store={store} active={active}/>{store && <Navigation active={active} store={store}/>}
      <div className="admin-mobile-links"><Link href="/account">My account</Link><Link href="/">Public site</Link></div>
    </details>
  </>;
}
