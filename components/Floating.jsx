"use client";
import { useEffect, useState } from "react";
import Icon from "./icons";

export default function Floating() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLabel, setShowLabel] = useState(true);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const open = () => {
    setShowLabel(false);
    setMenuOpen((v) => !v);
  };

  return (
    <>
      <div className="chaty">
        {showLabel && !menuOpen && (
          <span className="chaty-label" onClick={open} style={{ cursor: "pointer" }}>Talk to us</span>
        )}
        <div className={`chaty-menu ${menuOpen ? "open" : ""}`}>
          <a className="c-phone" href="tel:3015501689"><Icon name="phone" size={18} /> Phone</a>
          <a className="c-wa" href="https://wa.me/13015501231" target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={18} /> WhatsApp</a>
          <a className="c-mail" href="mailto:developer@konexnafrika.com"><Icon name="mail" size={18} /> Email</a>
          <a href="#" onClick={(e) => { e.preventDefault(); setMenuOpen(false); }} style={{ color: "#999", fontSize: 13, justifyContent: "center" }}>Hide</a>
        </div>
        <button className="chaty-btn" aria-label="Chat with us" onClick={open}>
          <Icon name="chat" size={22} stroke={false} fill="currentColor" />
          <span className="badge">1</span>
        </button>
      </div>

      <button
        className={`scroll-top ${showTop ? "show" : ""}`}
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Icon name="arrowUp" size={18} />
      </button>
    </>
  );
}
