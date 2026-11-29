"use client";
import { useEffect, useState } from "react";

const PHRASE = "Welcome To Konexn Afrika Business Marketplace";

export default function TypedHeading() {
  const [text, setText] = useState("");
  useEffect(() => {
    let i = 0;
    let dir = 1; // 1 type, -1 erase
    let timer;
    const step = () => {
      if (dir === 1) {
        i++;
        setText(PHRASE.slice(0, i));
        if (i >= PHRASE.length) {
          dir = 0;
          timer = setTimeout(() => { dir = -1; step(); }, 2200);
          return;
        }
      } else if (dir === -1) {
        i--;
        setText(PHRASE.slice(0, i));
        if (i <= 0) { dir = 1; }
      }
      timer = setTimeout(step, dir === 1 ? 80 : 40);
    };
    timer = setTimeout(step, 400);
    return () => clearTimeout(timer);
  }, []);
  return (
    <h1 style={{ fontSize: 46, fontWeight: 800, color: "#fff", textAlign: "center", lineHeight: 1.5, minHeight: "3.2em" }}>
      {text}
      <span style={{ opacity: .6 }}>|</span>
    </h1>
  );
}
