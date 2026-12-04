"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Icon from "@/components/icons";

const CartContext = createContext(null);
const KEY = "konexn_cart";

export function useCart() {
  return useContext(CartContext);
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }
  }, [items, hydrated]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const add = (product) => {
    setItems((prev) => {
      const found = prev.find((i) => i.productId === product.productId);
      if (found) return prev.map((i) => (i.productId === product.productId ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...product, qty: 1 }];
    });
    setOpen(true);
  };

  const setQty = (productId, qty) => {
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i)));
  };
  const remove = (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId));
  const clear = () => setItems([]);

  const count = items.reduce((a, i) => a + i.qty, 0);
  const total = items.reduce((a, i) => a + (i.priceType === "fixed" ? i.price * i.qty : 0), 0);
  const value = useMemo(() => ({ items, count, total, add, setQty, remove, clear, open, setOpen }), [items, open]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <button
        type="button"
        className="scroll-top show"
        style={{ bottom: 60, background: "var(--green)", borderColor: "var(--green-dark)", color: "#fff" }}
        aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
        onClick={() => setOpen(true)}
      >
        <Icon name="cart" size={20} />
        {count > 0 && <span className="badge" style={{ position: "static", marginLeft: 4, background: "#fff", color: "var(--green)", fontWeight: 700 }}>{count}</span>}
      </button>

      <dialog
        ref={dialogRef}
        className="cart-dialog"
        aria-labelledby="cart-title"
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        onClose={(event) => { if (!event.currentTarget.open) setOpen(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
      >
        <div className="cart-panel">
          <header className="cart-header">
            <div>
              <p className="cart-eyebrow">KONEXN AFRIKA MARKETPLACE</p>
              <h2 id="cart-title">Your cart <span>{count}</span></h2>
              <p className="cart-header-caption">{count === 1 ? "1 item saved for your order" : `${count} items saved for your order`}</p>
            </div>
            <button ref={closeRef} type="button" className="cart-close" aria-label="Close cart" onClick={() => setOpen(false)}><Icon name="times" size={20} /></button>
          </header>

          <div className="cart-content">
            {items.length === 0 ? (
              <div className="cart-empty">
                <div className="cart-empty-icon"><Icon name="cart" size={30} /></div>
                <h3>Nothing in your cart yet</h3>
                <p>Discover something special from African-owned businesses.</p>
                <Link href="/businesses" className="cart-browse" onClick={() => setOpen(false)}>Explore businesses <span aria-hidden="true">→</span></Link>
              </div>
            ) : (
              <div className="cart-items">
                <div className="cart-section-heading"><span>YOUR ITEMS</span><span>{items.length} {items.length === 1 ? "listing" : "listings"}</span></div>
                {items.map((i) => (
                  <article className="cart-item" key={i.productId}>
                    <div className="cart-item-art" style={{ backgroundColor: i.color || "#87b895" }} aria-hidden="true"><Icon name="box" size={25} /></div>
                    <div className="cart-item-details">
                      <div className="cart-item-top"><div><h3>{i.name}</h3><p>{i.storeName}</p></div><strong>{i.priceType === "fixed" ? `$${(i.price * i.qty).toFixed(2)}` : "On Call"}</strong></div>
                      <p className="cart-unit-price">{i.priceType === "fixed" ? `$${Number(i.price).toFixed(2)} each` : "Price on request"}</p>
                      <div className="cart-item-actions">
                        <div className="cart-quantity" aria-label={`Quantity for ${i.name}`}>
                          <button type="button" onClick={() => setQty(i.productId, i.qty - 1)} disabled={i.qty <= 1} aria-label={`Decrease quantity of ${i.name}`}>−</button>
                          <span aria-live="polite">{i.qty}</span>
                          <button type="button" onClick={() => setQty(i.productId, i.qty + 1)} aria-label={`Increase quantity of ${i.name}`}>+</button>
                        </div>
                        <button type="button" className="cart-remove" onClick={() => remove(i.productId)} aria-label={`Remove ${i.name}`}><Icon name="trash" size={15} /> Remove</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && <footer className="cart-footer">
            <div className="cart-subtotal"><span>Estimated subtotal</span><strong>${total.toFixed(2)}</strong></div>
            <p className="cart-footer-note">No payment is collected online. Submit a request to one seller at a time.</p>
            <Link href="/checkout" className="cart-checkout" onClick={() => setOpen(false)}>Continue to checkout <span aria-hidden="true">→</span></Link>
            <button type="button" className="cart-continue" onClick={() => setOpen(false)}>Continue browsing</button>
          </footer>}
        </div>
      </dialog>
    </CartContext.Provider>
  );
}
