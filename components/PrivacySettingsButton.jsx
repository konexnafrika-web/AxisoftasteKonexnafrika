"use client";
import { useEffect, useState } from 'react';
import { ANALYTICS_KEY, readAnalyticsChoice } from '@/lib/privacy.mjs';

// An optional, non-modal control; it never interrupts browsing.
export default function PrivacySettingsButton() {
  const [choice, setChoice] = useState(undefined);
  useEffect(() => {
    const sync = () => { try { setChoice(readAnalyticsChoice(window.localStorage)); } catch { setChoice('deny'); } };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('konexn:analytics-changed', sync);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('konexn:analytics-changed', sync); };
  }, []);
  function toggle() {
    try {
      localStorage.setItem(ANALYTICS_KEY, choice === 'deny' ? 'allow' : 'deny');
      window.dispatchEvent(new Event('konexn:analytics-changed'));
    } catch { setChoice('deny'); }
  }
  return <button type="button" className="privacy-settings-link" onClick={toggle} disabled={choice === undefined}>{choice === 'deny' ? 'Turn on page-view analytics' : 'Turn off page-view analytics'}</button>;
}
