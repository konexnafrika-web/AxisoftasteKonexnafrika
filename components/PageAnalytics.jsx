"use client";
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ANALYTICS_KEY, readAnalyticsChoice, analyticsAllowed } from '@/lib/privacy.mjs';

function classify(path) {
  if (path === '/') return 'home';
  if (path === '/businesses') return 'businesses';
  if (path.startsWith('/b/') || path.startsWith('/s/')) return 'storefront';
  if (path === '/about-us') return 'about';
  if (path === '/contact') return 'contact';
  if (path === '/blog' || path === '/how-to-register-a-business-in-the-usa' || path === '/how-to-create-listing-that-gets-traffic') return 'blog';
  if (path === '/faqs') return 'faqs';
  return null;
}

export default function PageAnalytics() {
  const path = usePathname();
  const [choice, setChoice] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function sync() {
      try { setChoice(readAnalyticsChoice(window.localStorage)); }
      catch { setChoice('deny'); }
    }
    function manage() { setOpen(true); }
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('konexn:privacy-settings', manage);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('konexn:privacy-settings', manage); };
  }, []);
  useEffect(() => {
    const page = classify(path);
    if (!page || !analyticsAllowed(choice, { globalPrivacyControl: navigator.globalPrivacyControl, doNotTrack: navigator.doNotTrack, windowDoNotTrack: window.doNotTrack })) return;
    fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page }), keepalive: true }).catch(() => {});
  }, [path, choice]);
  function choose(value) {
    try { localStorage.setItem(ANALYTICS_KEY, value); setChoice(value); }
    catch { setChoice('deny'); }
    setOpen(false);
  }
  if (!open && choice !== null) return null;
  return <section className="privacy-banner" aria-label="Analytics preferences">
    <div><strong>Analytics preferences</strong><p>Allow optional, aggregate page-view analytics to help us understand site use? We respect Global Privacy Control and Do Not Track. <Link href="/privacy-policy">Privacy notice</Link> · <Link href="/cookie-policy">Cookie notice</Link></p></div>
    <div className="privacy-banner-actions"><button type="button" onClick={() => choose('deny')}>Decline analytics</button><button type="button" onClick={() => choose('allow')}>Allow analytics</button></div>
  </section>;
}
