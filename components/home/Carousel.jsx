"use client";
import { useEffect, useState } from "react";

const SLIDES = [
  { title: "Discover African-Owned Businesses Near You", grad: "linear-gradient(120deg,#009d00,#181b31)" },
  { title: "List Your Business — It's Free", grad: "linear-gradient(120deg,#008500,#009d00)" },
  { title: "Support Entrepreneurs Across All 50 States", grad: "linear-gradient(120deg,#181b31,#009d00)" },
  { title: "From Catering to Cybersecurity", grad: "linear-gradient(120deg,#eae100,#009d00)" },
  { title: "Verified Sellers, Real Reviews", grad: "linear-gradient(120deg,#009d00,#008500)" },
  { title: "Join Thousands of Happy Customers", grad: "linear-gradient(120deg,#181b31,#008500)" },
  { title: "Your Marketplace, Your Community", grad: "linear-gradient(120deg,#009d00,#181b31)" },
  { title: "Grow Your Brand With Konexn Afrika", grad: "linear-gradient(120deg,#e0a400,#009d00)" },
  { title: "Shop With Purpose", grad: "linear-gradient(120deg,#008500,#181b31)" },
  { title: "Connect. Promote. Prosper.", grad: "linear-gradient(120deg,#009d00,#eae100)" },
];

export default function Carousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="carousel-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
        {SLIDES.map((s, i) => (
          <div className="carousel-slide" key={i}>
            <div className="ph" style={{ background: s.grad }}>{s.title}</div>
          </div>
        ))}
      </div>
      <div className="carousel-dots">
        {SLIDES.map((_, i) => (
          <button key={i} className={i === idx ? "active" : ""} aria-label={`Slide ${i + 1}`} onClick={() => setIdx(i)} />
        ))}
      </div>
    </div>
  );
}
