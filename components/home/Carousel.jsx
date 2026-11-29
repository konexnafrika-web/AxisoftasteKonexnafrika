"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Artwork recovered from the current Konexn Afrika homepage. Files are local,
// so this section does not rely on the WordPress site remaining online.
const SLIDES = [
  { image: "african-spirit.png", alt: "Unleash the African spirit: rooted in culture, powered by innovation.", heading: "Rooted in culture. Powered by community.", body: "Discover and support African-owned businesses across the United States." },
  { image: "african-dreams.jpg", alt: "Empowering African dreams in the USA.", heading: "African dreams, shared possibilities.", body: "Meet entrepreneurs bringing their ideas, talents and services to our communities." },
  { image: "fuel-your-success.png", alt: "Let your struggles be the fuel to your success.", heading: "Your journey deserves to be seen.", body: "Share your business with customers looking to connect and support you." },
  { image: "collective-prosperity.png", alt: "A journey of collective prosperity with Konexn Afrika.", heading: "A marketplace built to grow together.", body: "Find businesses, discover new opportunities and strengthen our community." },
  { image: "stronger-together.jpg", alt: "Stop doing it alone: together, we stand stronger.", heading: "We are stronger together.", body: "Join a network that celebrates and supports African-owned businesses." },
  { image: "start-where-understood.jpg", alt: "Start where you're understood: your first customer might be African too.", heading: "Start where you’re understood.", body: "Connect with a community that recognizes the value of your story." },
];

export default function Carousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 7000);
    return () => clearInterval(timer);
  }, [paused]);
  const slide = SLIDES[idx];
  return (
    <section className="community-carousel" aria-label="Konexn Afrika community" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
      <div className="community-carousel-copy">
        <span className="community-eyebrow">THE KONEXN AFRIKA COMMUNITY</span>
        <h2>{slide.heading}</h2>
        <p>{slide.body}</p>
        <Link href="/businesses" className="btn-green">Explore businesses</Link>
        <div className="carousel-dots" aria-label="Choose a community story">
          {SLIDES.map((item, i) => <button key={item.image} type="button" className={i === idx ? "active" : ""} aria-label={`Show story ${i + 1}: ${item.heading}`} aria-pressed={i === idx} onClick={() => setIdx(i)} />)}
        </div>
      </div>
      <div className="community-carousel-art"><img src={`/images/wordpress/${slide.image}`} alt={slide.alt} /></div>
    </section>
  );
}
