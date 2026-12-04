"use client";
import { useEffect, useState } from "react";
import { WELCOME_HEADING, nextTypewriterStep, typewriterDelay } from "@/lib/typewriter.mjs";

export default function TypedHeading() {
  // Server-render the complete heading, so it remains available without JS.
  const [step, setStep] = useState({ length: WELCOME_HEADING.length, deleting: false });
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setMotionAllowed(!query.matches);
      setStep({ length: query.matches ? WELCOME_HEADING.length : 0, deleting: false });
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!motionAllowed || paused) return;
    const timer = setTimeout(() => setStep(current => nextTypewriterStep(current, WELCOME_HEADING.length)), typewriterDelay(step, WELCOME_HEADING.length));
    return () => clearTimeout(timer);
  }, [motionAllowed, paused, step]);

  return <>
    <h1 className="home-typed-heading">
      <span className="sr-only">{WELCOME_HEADING}</span>
      {/* The hidden full phrase reserves the same space throughout the animation. */}
      <span className="home-typed-placeholder" aria-hidden="true">{WELCOME_HEADING}</span>
      <span className="home-typed-visible" aria-hidden="true">{WELCOME_HEADING.slice(0, step.length)}{motionAllowed && <span className="home-typed-cursor">|</span>}</span>
    </h1>
    {motionAllowed && <button className="home-typed-pause" type="button" onClick={() => setPaused(value => !value)}>{paused ? 'Resume heading animation' : 'Pause heading animation'}</button>}
  </>;
}
