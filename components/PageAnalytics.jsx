"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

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
  useEffect(() => {
    const page = classify(path);
    if (!page || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page }), keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}
