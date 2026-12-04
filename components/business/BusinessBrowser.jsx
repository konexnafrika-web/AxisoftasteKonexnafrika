"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/icons";
import { CATEGORIES, LOCATIONS, TYPES } from "@/lib/constants";

const RATINGS = ["5.0", "4.5", "4.0", "3.5", "3.0"];

export default function BusinessBrowser({ stores, initial = {} }) {
  const [category, setCategory] = useState(initial.category || "");
  const [location, setLocation] = useState(initial.location || "");
  const [type, setType] = useState(initial.type || "");
  const [q, setQ] = useState(initial.q || "");
  const [rating, setRating] = useState("");
  const [pmin, setPmin] = useState("");
  const [pmax, setPmax] = useState("");
  const [sort, setSort] = useState("latest");
  const [view, setView] = useState("list");
  const [open, setOpen] = useState({ type: true, category: true, location: true, rating: true, price: true });
  const [showMoreType, setShowMoreType] = useState(false);
  const [showMoreLoc, setShowMoreLoc] = useState(false);

  const filtered = useMemo(() => {
    let list = stores.filter((s) => {
      if (category && s.category !== category) return false;
      if (location && s.location !== location) return false;
      if (type && s.type !== type) return false;
      if (q) {
        const t = q.toLowerCase();
        if (!s.name.toLowerCase().includes(t) && !(s.desc || "").toLowerCase().includes(t)) return false;
      }
      if (rating && (s.avgRating || 0) < parseFloat(rating)) return false;
      if ((pmin || pmax) && s.minPrice != null) {
        if (pmin && s.minPrice < parseFloat(pmin)) return false;
        if (pmax && s.minPrice > parseFloat(pmax)) return false;
      }
      return true;
    });
    list = [...list];
    switch (sort) {
      case "az": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "za": list.sort((a, b) => b.name.localeCompare(a.name)); break;
      case "views": list.sort((a, b) => (b.views || 0) - (a.views || 0)); break;
      case "price_low": list.sort((a, b) => (a.minPrice ?? 1e9) - (b.minPrice ?? 1e9)); break;
      case "price_high": list.sort((a, b) => (b.minPrice ?? -1) - (a.minPrice ?? -1)); break;
      default: list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [stores, category, location, type, q, rating, pmin, pmax, sort]);

  const reset = () => { setCategory(""); setLocation(""); setType(""); setQ(""); setRating(""); setPmin(""); setPmax(""); };

  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const typesShown = showMoreType ? TYPES : TYPES.slice(0, 5);
  const locsShown = showMoreLoc ? LOCATIONS : LOCATIONS.slice(0, 4);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "273px 1fr", gap: 24, alignItems: "start" }} className="browse-grid">
      {/* Sidebar */}
      <aside>
        <div className="acc-item open">
          <button className="acc-head" onClick={() => toggle("type")}>Type <Icon name="chevronDown" size={16} /></button>
          <div className="acc-body" style={{ display: open.type ? "block" : "none" }}>
            {typesShown.map((t) => (
              <label key={t.key} style={{ display: "block", padding: "4px 0", fontSize: 14, cursor: "pointer" }}>
                <input type="radio" name="ftype" checked={type === t.key} onChange={() => setType(type === t.key ? "" : t.key)} /> {t.label}
              </label>
            ))}
            {!showMoreType && <button className="btn-ghost" style={{ fontSize: 13, padding: "4px 0", marginTop: 4 }} onClick={() => setShowMoreType(true)}>Show More</button>}
          </div>
        </div>

        <div className="acc-item open">
          <button className="acc-head" onClick={() => toggle("category")}>Category <Icon name="chevronDown" size={16} /></button>
          <div className="acc-body" style={{ display: open.category ? "block" : "none" }}>
            {CATEGORIES.map((c) => (
              <label key={c.slug} style={{ display: "block", padding: "4px 0", fontSize: 14, cursor: "pointer" }}>
                <input type="radio" name="fcat" checked={category === c.slug} onChange={() => setCategory(category === c.slug ? "" : c.slug)} /> {c.name} <span className="muted">{stores.filter(s => s.category === c.slug).length}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="acc-item open">
          <button className="acc-head" onClick={() => toggle("location")}>Location <Icon name="chevronDown" size={16} /></button>
          <div className="acc-body" style={{ display: open.location ? "block" : "none" }}>
            {locsShown.map((l) => (
              <label key={l.slug} style={{ display: "block", padding: "4px 0", fontSize: 14, cursor: "pointer" }}>
                <input type="radio" name="floc" checked={location === l.slug} onChange={() => setLocation(location === l.slug ? "" : l.slug)} /> {l.name}
              </label>
            ))}
            {!showMoreLoc && <button className="btn-ghost" style={{ fontSize: 13, padding: "4px 0", marginTop: 4 }} onClick={() => setShowMoreLoc(true)}>Show More</button>}
          </div>
        </div>

        <div className="acc-item open">
          <button className="acc-head" onClick={() => toggle("rating")}>Ratings <Icon name="chevronDown" size={16} /></button>
          <div className="acc-body" style={{ display: open.rating ? "block" : "none" }}>
            {RATINGS.map((r) => (
              <label key={r} style={{ display: "block", padding: "4px 0", fontSize: 14, cursor: "pointer" }}>
                <input type="radio" name="frate" checked={rating === r} onChange={() => setRating(rating === r ? "" : r)} /> {r} &amp; up
              </label>
            ))}
          </div>
        </div>

        <div className="acc-item open">
          <button className="acc-head" onClick={() => toggle("price")}>Price Range <Icon name="chevronDown" size={16} /></button>
          <div className="acc-body" style={{ display: "block" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="input" style={{ padding: 8 }} placeholder="Min" value={pmin} onChange={(e) => setPmin(e.target.value)} />
              <input className="input" style={{ padding: 8 }} placeholder="Max" value={pmax} onChange={(e) => setPmax(e.target.value)} />
            </div>
          </div>
        </div>

        <button className="btn-green block" style={{ height: 50, borderRadius: 8, fontSize: 16, marginTop: 6 }} onClick={reset}>Apply filters</button>
      </aside>

      {/* Main */}
      <div>
        <form className="card-white" style={{ display: "flex", gap: 8, padding: 12, marginBottom: 16, flexWrap: "wrap" }} onSubmit={(e) => e.preventDefault()}>
          <select className="select" style={{ flex: "1 1 160px" }} value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">All Locations</option>
            {LOCATIONS.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
          </select>
          <select className="select" style={{ flex: "1 1 160px" }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <select className="select" style={{ flex: "1 1 160px" }} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All Types</option>
            {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
          <input className="input" style={{ flex: "2 1 200px" }} placeholder="Enter Keyword here ..." value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-green" type="submit" style={{ height: 44 }}>Search</button>
        </form>

        <div className="card-white" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 30px", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <span>Showing {filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <select className="select" style={{ width: "auto" }} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="latest">Recently added</option>
              <option value="az">A to Z</option>
              <option value="za">Z to A</option>
              <option value="views">Most viewed</option>
              <option value="price_low">Price (low to high)</option>
              <option value="price_high">Price (high to low)</option>
            </select>
            <button onClick={() => setView("list")} className="btn-ghost" style={{ padding: 8, background: view === "list" ? "var(--green)" : "#fff", color: view === "list" ? "#fff" : "var(--heading)" }} aria-label="List view"><Icon name="listView" size={18} /></button>
            <button onClick={() => setView("grid")} className="btn-ghost" style={{ padding: 8, background: view === "grid" ? "var(--green)" : "#fff", color: view === "grid" ? "#fff" : "var(--heading)" }} aria-label="Grid view"><Icon name="gridView" size={18} /></button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card-white" style={{ padding: 40, textAlign: "center" }}>
            <p className="muted">No businesses match your filters yet.</p>
            <Link href="/submit-listing" className="btn-green">List your business</Link>
          </div>
        ) : view === "list" ? (
          <div style={{ display: "grid", gap: 16 }}>
            {filtered.map((s) => <StoreRow key={s.id} store={s} />)}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
            {filtered.map((s) => <StoreGrid key={s.id} store={s} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function StoreRow({ store }) {
  return (
    <Link href={`/b/${store.slug}`} className="listing-card" style={{ display: "block", color: "inherit" }}>
      <div className="listing-thumb" style={{ background: store.cover }} />
      <div className="listing-mid">
        <div className="muted" style={{ fontSize: 14 }}>{store.categoryName}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "var(--title)" }}>{store.name}</div>
        <div className="meta" style={{ marginTop: 4 }}>
          <span><Icon name="clock" size={14} /> 2 years ago</span>
          <span><Icon name="mapMarker" size={14} /> {store.locationName}</span>
        </div>
        <p style={{ marginTop: 8, fontSize: 15 }}>{store.desc}</p>
        {store.typeLabel && <span className="tag-chip"><Icon name="tag" size={12} /> {store.typeLabel}</span>}
      </div>
      <div className="listing-right">
        <div className="meta" style={{ justifyContent: "flex-end", marginBottom: 8 }}><span><Icon name="eye" size={14} /> {store.views || 0} Views</span></div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#797979", marginBottom: 10 }}>{store.productCount} Listings</div>
        <span className="btn-green sm" style={{ pointerEvents: "none" }}>Details</span>
      </div>
    </Link>
  );
}

function StoreGrid({ store }) {
  return (
    <Link href={`/b/${store.slug}`} className="product-card" style={{ display: "block", color: "inherit" }}>
      <div className="product-img" style={{ background: store.cover }} />
      <div className="product-body">
        <div className="muted" style={{ fontSize: 13 }}>{store.categoryName}</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "var(--title)", margin: "2px 0 6px" }}>{store.name}</div>
        <div className="meta"><span><Icon name="mapMarker" size={14} /> {store.locationName}</span></div>
        <span style={{ marginTop: 8, display: "inline-block" }} className="btn-green sm">View Store</span>
      </div>
    </Link>
  );
}
