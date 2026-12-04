export const ANALYTICS_KEY = 'konexn_analytics_choice';
export function readAnalyticsChoice(storage) {
  try {
    const saved = storage.getItem(ANALYTICS_KEY);
    return saved === 'allow' || saved === 'deny' ? saved : null;
  } catch { return 'deny'; }
}

// Keep prior explicit refusals and browser privacy signals effective. Undefined
// means the browser preference has not yet been read; do not record during it.
export function analyticsAllowed(choice, signals = {}) {
  return choice !== undefined && choice !== 'deny' &&
    signals.globalPrivacyControl !== true && signals.doNotTrack !== '1' && signals.windowDoNotTrack !== '1';
}

// Never transmit individual paths, identifiers or search terms, including on
// account, checkout and admin routes. Everything else falls into one bucket.
export function analyticsPage(path) {
  if (path === '/') return 'home';
  if (path === '/businesses') return 'businesses';
  if (path.startsWith('/b/') || path.startsWith('/s/')) return 'storefront';
  if (path === '/about-us') return 'about';
  if (path === '/contact') return 'contact';
  if (path === '/blog' || path === '/how-to-register-a-business-in-the-usa' || path === '/how-to-create-listing-that-gets-traffic') return 'blog';
  if (path === '/faqs') return 'faqs';
  return 'other';
}
