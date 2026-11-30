// Only allow same-origin paths as post-authentication destinations.
export function safeNext(value, fallback = '/auth/landing') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const base = 'https://example.invalid';
    if (new URL(value, base).origin !== base) return fallback;
    return value;
  } catch {
    return fallback;
  }
}

export function dashboardFor(user) {
  if (user?.role === 'admin') return '/admin';
  if (user?.hasStore) return '/vendor';
  return '/account';
}
