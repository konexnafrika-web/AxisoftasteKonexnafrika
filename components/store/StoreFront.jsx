"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/icons";
import { useCart } from "@/components/cart/CartProvider";
import RequestForm from "@/components/requests/RequestForm";

function ReportLink({ slug, kind, id }) {
  const subject = encodeURIComponent(`Content report: ${kind}`);
  const body = encodeURIComponent(`Storefront slug: ${slug}\n${kind} ID: ${id}\n\nPlease describe your concern: `);
  return <a className="report-content-link" href={`mailto:developer@konexnafrika.com?subject=${subject}&body=${body}`}>Report {kind.toLowerCase()}</a>;
}

function Stars({ value = 0 }) {
  return (
    <span style={{ color: "#e0a400", letterSpacing: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={14} fill={i <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

export default function StoreFront({ store, products, reviews, user, slots }) {
  const cart = useCart();
  const [tab, setTab] = useState("products");
  const [contactOpen, setContactOpen] = useState(false);
  const [cform, setCform] = useState({ name: user?.name || "", email: user?.email || "", phone: "", message: "" });
  const [csent, setCsent] = useState(false);
  const [cerr, setCerr] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [rsent, setRsent] = useState(false);
  const [rerr, setRerr] = useState("");

  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;

  const sendContact = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/stores/${store.slug}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cform),
    });
    if (!res.ok) { const d = await res.json().catch(() => ({})); setCerr(d.error || "Could not send message."); return; }
    setCerr("");
    if (res.ok) { setCsent(true); setTimeout(() => { setContactOpen(false); setCsent(false); setCform({ name: "", email: "", phone: "", message: "" }); }, 1500); }
  };

  const sendReview = async (e) => {
    e.preventDefault();
    setRerr("");
    if (!user) return;
    if (!comment.trim()) { setRerr("Please write a comment."); return; }
    const res = await fetch(`/api/stores/${store.slug}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    if (res.ok) { setRsent(true); setComment(""); setTimeout(() => setRsent(false), 2000); }
    else { const d = await res.json().catch(() => ({})); setRerr(d.error || "Could not post review."); }
  };

  return (
    <div className="container-k" style={{ paddingBottom: 60 }}>
      {/* Cover */}
      <div className="store-cover" style={{ background: store.cover }}>
        <div className="overlay" />
        <div className="info">
          <div className="container-k" style={{ display: "flex", alignItems: "flex-end", gap: 18, flexWrap: "wrap" }}>
            <div className="store-logo" style={{ background: store.logoColor || "#009d00" }}>
              {store.name.charAt(0)}
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ color: "#fff", margin: 0, fontSize: 30 }}>{store.name}</h1>
              <div style={{ color: "#fff", opacity: .9, display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", marginTop: 4 }}>
                <span><Icon name="mapMarker" size={14} /> {store.locationName}</span>
                {store.typeLabel && <span className="tag-chip" style={{ background: "rgba(255,255,255,.25)", color: "#fff" }}><Icon name="tag" size={12} /> {store.typeLabel}</span>}
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Stars value={avg} /> {avg.toFixed(1)} ({reviews.length})</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-outline" style={{ background: "rgba(255,255,255,.9)", borderColor: "#fff" }} onClick={() => setContactOpen(true)}>
                <Icon name="chat" size={16} /> Contact
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ textAlign: "right", marginTop: 10 }}><ReportLink slug={store.slug} kind="Storefront" id={store.id} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 273px", gap: 24, marginTop: 24, alignItems: "start" }} className="store-grid">
        <div>
          <div className="tabs">
            <button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}>Products &amp; Services</button>
            <button className={tab === "requests" ? "active" : ""} onClick={() => setTab("requests")}>Quotes &amp; bookings</button>
            <button className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}>Reviews</button>
            <button className={tab === "about" ? "active" : ""} onClick={() => setTab("about")}>About</button>
          </div>

          {tab === "products" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 18 }}>
              {products.length === 0 && <p className="muted">This store hasn't added products yet.</p>}
              {products.map((p) => (
                <div key={p.id} className="product-card">
                  <div className="product-img" style={{ background: p.color || "var(--green)" }} />
                  <div className="product-body">
                    <div className="muted" style={{ fontSize: 13 }}>{p.categoryName}</div>
                    <div style={{ fontWeight: 700, color: "var(--title)", margin: "2px 0 6px" }}>{p.name}</div>
                    <div style={{ fontWeight: 700, color: "var(--green)" }}>{p.priceType === "fixed" ? `$${p.price}` : "On Call"}</div>
                    <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                      {p.priceType === "fixed" ? (
                        <button className="btn-green sm" style={{ flex: 1 }} onClick={() => cart.add({ productId: p.id, storeId: store.id, storeSlug: store.slug, storeName: store.name, name: p.name, price: p.price, priceType: p.priceType, color: p.color })}>
                          <Icon name="cart" size={14} /> Add
                        </button>
                      ) : (
                        <button className="btn-green sm" style={{ flex: 1 }} onClick={() => { setCform((f) => ({ ...f, message: `I'm interested in: ${p.name}` })); setContactOpen(true); }}>
                          Request
                        </button>
                      )}
                      <button type="button" onClick={() => setTab("about")} className="btn-ghost" style={{ padding: "10px 12px" }} aria-label="About the business"><Icon name="eye" size={14} /></button>
                    </div>
                    <ReportLink slug={store.slug} kind="Listing" id={p.id} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "requests" && <div className="card-white dashboard-card"><h3>Request a quote or booking</h3><p>Tell the business what you need. Requests are subject to vendor confirmation; no payment is collected.</p><RequestForm store={store} user={user} slots={slots}/></div>}

          {tab === "reviews" && (
            <div>
              {reviews.map((r) => (
                <div key={r.id} className="card-white" style={{ padding: 18, marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong>{r.userName}</strong>
                    <Stars value={r.rating} />
                  </div>
                  <p style={{ margin: "8px 0" }}>{r.comment}</p>
                  <ReportLink slug={store.slug} kind="Review" id={r.id} />
                  {r.reply && (
                    <div style={{ background: "var(--bg-soft)", padding: "10px 12px", borderRadius: 4, fontSize: 14 }}>
                      <strong>{store.name}:</strong> {r.reply}
                    </div>
                  )}
                </div>
              ))}
              {reviews.length === 0 && <p className="muted">No reviews yet. Be the first!</p>}

              <div className="card-white" style={{ padding: 18, marginTop: 16 }}>
                {!user ? (
                  <p>Please <Link href="/login">log in</Link> to leave a review.</p>
                ) : rsent ? (
                  <p className="field-success">Thanks! Your review was submitted for moderation.</p>
                ) : (
                  <form onSubmit={sendReview}>
                    <h3 style={{ fontSize: 18 }}>Leave feedback about this</h3>
                    <div style={{ marginBottom: 10 }}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button type="button" key={i} onClick={() => setRating(i)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, marginRight: 2 }}>
                          <Icon name="star" size={22} fill={i <= rating ? "#e0a400" : "none"} />
                        </button>
                      ))}
                    </div>
                    <div className="field">
                      <textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." />
                    </div>
                    {rerr && <div className="field-error">{rerr}</div>}
                    <button className="btn-green" type="submit">Submit Review</button>
                  </form>
                )}
              </div>
            </div>
          )}

          {tab === "about" && (
            <div className="card-white" style={{ padding: 22 }}>
              <h3>About {store.name}</h3>
              <p>{store.description}</p>
              <div className="divider" />
              <h3>Contact &amp; Location</h3>
              <p><Icon name="mapMarker" size={16} /> {store.address}</p>
              <p><Icon name="phone" size={16} /> {store.contactPhone}</p>
              <p><Icon name="mail" size={16} /> {store.contactEmail}</p>
              <div style={{ height: 220, background: "linear-gradient(135deg,#e8f3e8,#dfeefc)", borderRadius: 4, marginTop: 12, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
                <span><Icon name="mapMarker" size={28} /> {store.locationName}</span>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside>
          <div className="side-widget" style={{ background: "var(--green)", color: "#fff" }}>
            <h3 style={{ color: "#fff" }}>{products.length} Listings</h3>
            <p style={{ color: "#fff" }}>Browse products and services from {store.name}.</p>
            <Link href="#products" className="btn-green" style={{ background: "#fff", color: "var(--green)" }} onClick={() => setTab("products")}>Browse Listings</Link>
          </div>
          <div className="side-widget">
            <h3>Seller Information</h3>
            <p><Icon name="user" size={14} /> {store.ownerName}</p>
            <p><Icon name="mapMarker" size={14} /> {store.locationName}</p>
            <p><Icon name="star" size={14} /> {avg.toFixed(1)} ({reviews.length} reviews)</p>
            <button className="btn-outline" style={{ width: "100%", marginTop: 8, height: 44 }} onClick={() => setContactOpen(true)}>Contact Seller</button>
          </div>
        </aside>
      </div>

      {/* Contact modal */}
      {contactOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1600, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={() => setContactOpen(false)}>
          <div className="card-white" style={{ width: "100%", maxWidth: 460, padding: 24 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Contact {store.name}</h3>
              <button onClick={() => setContactOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20 }}><Icon name="times" /></button>
            </div>
            {csent ? (
              <p className="field-success">Message sent. You can check for a reply in your account.</p>
            ) : (
              <form onSubmit={sendContact}>
                {cerr && <p className="field-error">{cerr} {!user && <Link href="/login">Log in</Link>}</p>}
                <p>Replies will appear in your account; no email notification is sent.</p>
                <div className="field"><label>Message*</label><textarea className="textarea" required value={cform.message} onChange={(e) => setCform({ ...cform, message: e.target.value })} /></div>
                <button className="btn-green block" type="submit">Send Message</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
