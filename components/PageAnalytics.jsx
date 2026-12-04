"use client";
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { readAnalyticsChoice, analyticsAllowed, analyticsPage } from '@/lib/privacy.mjs';

export default function PageAnalytics() {
  const path = usePathname();
  // Do not emit until a previously saved choice has been read.
  const [choice, setChoice] = useState(undefined);
  useEffect(() => {
    const sync = () => { try { setChoice(readAnalyticsChoice(window.localStorage)); } catch { setChoice('deny'); } };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('konexn:analytics-changed', sync);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('konexn:analytics-changed', sync); };
  }, []);
  useEffect(() => {
    if (!path || !analyticsAllowed(choice, { globalPrivacyControl: navigator.globalPrivacyControl, doNotTrack: navigator.doNotTrack, windowDoNotTrack: window.doNotTrack })) return;
    fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: analyticsPage(path) }), keepalive: true }).catch(() => {});
  }, [path, choice]);
  return null;
}
