"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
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
      {/* Floating cart button */}
      <button
        className="scroll-top show"
        style={{ bottom: 60, background: "var(--green)", borderColor: "var(--green-dark)", color: "#fff" }}
        aria-label="Open cart"
        onClick={() => setOpen(true)}
      >
        <Icon name="cart" size={20} />
        {count > 0 && <span className="badge" style={{ position: "static", marginLeft: 4, background: "#fff", color: "var(--green)", fontWeight: 700 }}>{count}</span>}
      </button>

      {/* Drawer */}
      {open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1500 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)" }} onClick={() => setOpen(false)} />
          <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(420px,92vw)", background: "#fff", boxShadow: "-4px 0 24px rgba(0,0,0,.2)", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 20px", borderBottom: "1px solid var(--line)" }}>
              <strong style={{ fontSize: 18 }}>Your Cart ({count})</strong>
              <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--heading)" }}><Icon name="times" /></button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
              {items.length === 0 && <p className="muted" style={{ textAlign: "center", marginTop: 30 }}>Your cart is empty.</p>}
              {items.map((i) => (
                <div key={i.productId} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
                  <div style={{ width: 54, height: 54, borderRadius: 4, background: i.color || "var(--green)", flex: "none" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{i.name}</div>
                    <div className="muted" style={{ fontSize: 13 }}>
                      {i.priceType === "fixed" ? `$${i.price}` : "On Call"} · {i.storeName}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                      <button className="btn-ghost" style={{ padding: "2px 10px" }} onClick={() => setQty(i.productId, i.qty - 1)}>−</button>
                      <span>{i.qty}</span>
                      <button className="btn-ghost" style={{ padding: "2px 10px" }} onClick={() => setQty(i.productId, i.qty + 1)}>+</button>
                      <button className="muted" style={{ fontSize: 12, marginLeft: "auto", background: "none", border: "none", cursor: "pointer" }} onClick={() => remove(i.productId)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: 18, borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span>Subtotal</span>
                <strong>${total.toFixed(2)}</strong>
              </div>
              <Link href="/checkout" className="btn-green block" onClick={() => setOpen(false)}>Checkout</Link>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}
