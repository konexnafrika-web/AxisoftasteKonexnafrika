"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import Icon from "./icons";
import { showOpenShop } from "@/lib/store-registration.mjs";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/businesses", label: "Find African Businesses" },
  { href: "/about-us", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/blog", label: "Blog" },
  { href: "/forums", label: "Forums" },
];

export default function Header({ user, unread = 1 }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const accountHref = user ? (user.role === "admin" ? "/admin" : user.role === "vendor" ? "/vendor" : "/account") : "/login";

  return (
    <>
      <header className="site-header">
        <div className="container-k inner">
          <Link href="/" aria-label="Home">
            <Logo height={60} />
          </Link>
          <nav className="nav-links">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-icons">
            <Link href="/account#notifications" aria-label="Notifications" title="Notifications">
              <Icon name="chat" />
              {unread > 0 && <span className="badge">{unread}</span>}
            </Link>
            <Link href={accountHref} aria-label="Login/Register" title="Login/Register">
              <Icon name="user" />
            </Link>
            {showOpenShop(user) && <Link href="/submit-listing" className="btn-green" style={{ height: 52, borderRadius: 50, fontSize: 15 }}>
              <Icon name="plus" size={16} /> Open Shop
            </Link>}
          </div>
        </div>
      </header>

      {/* Mobile bar */}
      <div className="mobile-bar">
        <Link href="/" aria-label="Home">
          <Logo height={32} />
        </Link>
        <div className="right">
          {showOpenShop(user) && <Link href="/submit-listing" className="open-shop">Open Shop</Link>}
          <Link href="/account#notifications" aria-label="Notifications" style={{ color: "var(--green)", fontSize: 20 }}>
            <Icon name="chat" />
            {unread > 0 && <span className="badge" style={{ position: "static", marginLeft: 2 }}>{unread}</span>}
          </Link>
          <Link href={accountHref} aria-label="Account" style={{ color: "var(--green)", fontSize: 20 }}>
            <Icon name="user" />
          </Link>
          <button className="hamburger" aria-label="Menu" onClick={() => setOpen(true)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>

      {/* Slide-out mobile menu */}
      <div className={`mobile-menu ${open ? "open" : ""}`}>
        <div className="backdrop" onClick={() => setOpen(false)} />
        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Logo height={40} />
            <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "var(--heading)" }}>
              <Icon name="times" />
            </button>
          </div>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          {showOpenShop(user) && <Link href="/submit-listing" onClick={() => setOpen(false)} style={{ color: "var(--green)", fontWeight: 700 }}>
            Open Shop
          </Link>}
        </div>
      </div>
    </>
  );
}
