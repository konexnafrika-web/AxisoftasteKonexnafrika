"use client";
import { useEffect, useState } from "react";

// Original homepage slides, in the same order as the WordPress site.
const SLIDES = [
  { image: "african-spirit.png", alt: "Unleash the African spirit: rooted in culture, powered by innovation." },
  { image: "africa-connect.jpg", alt: "Konexn Afrika community artwork." },
  { image: "african-dreams.jpg", alt: "Empowering African dreams in the USA." },
  { image: "fuel-your-success.png", alt: "Let your struggles be the fuel to your success." },
  { image: "collective-prosperity.png", alt: "A journey of collective prosperity with Konexn Afrika." },
  { image: "cropped-photo.jpg", alt: "Konexn Afrika artwork." },
  { image: "avatar.jpg", alt: "Konexn Afrika community artwork." },
  { image: "stronger-together.jpg", alt: "Together, we stand stronger." },
  { image: "start-where-understood.jpg", alt: "Start where you're understood." },
  { image: "join-us.png", alt: "Join the Konexn Afrika community." },
];

export default function Carousel() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (paused || stopped || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, [paused, stopped]);
  return (
    <section className="original-carousel" aria-label="Konexn Afrika community images" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
      <img src={`/images/wordpress/${SLIDES[idx].image}`} alt={SLIDES[idx].alt} />
      <div className="carousel-dots" aria-label="Choose an image">
        {SLIDES.map((item, i) => <button key={item.image} type="button" className={i === idx ? "active" : ""} aria-label={`Show image ${i + 1} of ${SLIDES.length}`} aria-pressed={i === idx} onClick={() => setIdx(i)} />)}
      </div>
      <button type="button" className="carousel-pause" onClick={() => setStopped(!stopped)}>{stopped ? "Play slideshow" : "Pause slideshow"}</button>
    </section>
  );
}
