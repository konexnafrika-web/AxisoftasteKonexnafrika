import Link from 'next/link';
import Icon from '@/components/icons';
import Logo from '@/components/Logo';

export const adminSections = [
  {id:'overview', label:'Overview', icon:'dashboard', group:'WORKSPACE'},
  {id:'stores', label:'Storefronts', icon:'store', group:'MARKETPLACE', count:'stores'},
  {id:'categories', label:'Categories', icon:'grid'},
  {id:'subdomains', label:'Subdomain requests', icon:'shield', count:'subdomains'},
  {id:'reviews', label:'Reviews', icon:'star', count:'reviews'},
  {id:'orders', label:'Order requests', icon:'cart'},
  {id:'messages', label:'Messages', icon:'chat', group:'COMMUNITY'},
  {id:'announcement', label:'Announcement', icon:'bell'},
  {id:'analytics', label:'Visitor analytics', icon:'chart', group:'INSIGHTS'},
  {id:'audit', label:'Audit log', icon:'file'},
];

function Nav({active, counts}) {
  return <nav className="admin-sidebar-nav" aria-label="Super admin sections">{adminSections.map(item=><div key={item.id}>
    {item.group && <p className="admin-nav-group">{item.group}</p>}
    <Link className={`admin-sidebar-link${active===item.id?' is-active':''}`} aria-current={active===item.id?'page':undefined} href={item.id==='overview'?'/admin':`/admin?section=${item.id}`}>
      <Icon name={item.icon} size={18}/><span>{item.label}</span>{item.count && counts[item.count]>0 && <span className="admin-nav-count" aria-label={`${counts[item.count]} pending`}>{counts[item.count]}</span>}
    </Link>
  </div>)}</nav>;
}
export default function AdminSidebar({active,counts,email}) {
  return <>
    <aside className="admin-sidebar" aria-label="Admin sidebar">
      <div className="admin-sidebar-brand"><Link href="/" aria-label="Konexn Afrika home"><Logo height={45}/></Link><div><strong>Konexn Afrika</strong><span>PLATFORM CONTROL</span></div></div>
      <p className="admin-sidebar-email">{email}</p>
      <Nav active={active} counts={counts}/>
      <div className="admin-sidebar-bottom"><Link href="/account"><Icon name="user" size={17}/> My account</Link><Link href="/"><Icon name="home" size={17}/> Public site</Link></div>
    </aside>
    <details className="admin-mobile-menu"><summary><Icon name="menu" size={19}/><span>Admin menu</span><Icon name="chevronDown" size={17}/></summary><Nav active={active} counts={counts}/><div className="admin-mobile-links"><Link href="/account">My account</Link><Link href="/">Public site</Link></div></details>
  </>;
}
