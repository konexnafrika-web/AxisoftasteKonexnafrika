"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/icons";

const ICONS = {
  ads: <path d="M4 4h16v12H7l-3 4z" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-5 7-5s7 1.5 7 5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 15c3 0 6 1.5 6 5" /></>,
  verified: <><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
};

function Counter({ target, label, icon, suffix = "+" }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const dur = 1600;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setVal(Math.floor(eased * target));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return (
    <div className="counter-col" ref={ref}>
      <svg className="cicon" viewBox="0 0 24 24" fill="none" stroke="#009d00" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[icon]}
      </svg>
      <div>
        <div className="num">{val}{suffix}</div>
        <div className="lbl">{label}</div>
      </div>
    </div>
  );
}

export default function Counters({ businesses, listings, locations }) {
  return (
    <section className="counter-section">
      <div className="container-k" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 30 }}>
        <Counter target={listings} label="Listings" icon="ads" suffix="" />
        <Counter target={businesses} label="Businesses" icon="users" suffix="" />
        <Counter target={locations} label="States represented" icon="verified" suffix="" />
      </div>
    </section>
  );
}
