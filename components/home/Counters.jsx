"use client";
import { useEffect, useRef, useState } from "react";

const ICONS = {
  ads: <path d="M4 4h16v12H7l-3 4z" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-5 7-5s7 1.5 7 5" /><circle cx="17" cy="9" r="2.5" /><path d="M16 15c3 0 6 1.5 6 5" /></>,
  verified: <><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
};

function Counter({ target, label, icon }) {
  const [value, setValue] = useState(target === null ? null : 0);
  const ref = useRef(null);
  useEffect(() => {
    if (target === null) { setValue(null); return; }
    let frame;
    let started = false;
    let observer;
    const start = () => {
      if (started) return;
      started = true;
      if (target === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return; }
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - startTime) / 1600, 1);
        setValue(Math.floor((1 - Math.pow(1 - progress, 3)) * target));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    setValue(0);
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => { if (entries.some(entry => entry.isIntersecting)) start(); });
      if (ref.current) observer.observe(ref.current);
    } else start();
    return () => { observer?.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [target]);
  const accessibleValue = target === null ? 'temporarily unavailable' : target.toLocaleString('en-US');
  return (
    <div className="counter-col" ref={ref} aria-label={`${label}: ${accessibleValue}`}>
      <svg className="cicon" viewBox="0 0 24 24" fill="none" stroke="#009d00" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[icon]}</svg>
      <div aria-hidden="true"><div className="num">{value === null ? '—' : value.toLocaleString('en-US')}</div><div className="lbl">{label}</div></div>
    </div>
  );
}

export default function Counters({ stats }) {
  return (
    <div className="counter-section">
      <div className="container-k" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 30 }}>
        <Counter target={stats?.listings ?? null} label="Active listings" icon="ads" />
        <Counter target={stats?.businesses ?? null} label="Businesses" icon="users" />
        <Counter target={stats?.locations ?? null} label="States & DC represented" icon="verified" />
      </div>
    </div>
  );
}
