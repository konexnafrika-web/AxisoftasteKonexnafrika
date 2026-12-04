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

// Carry a validated destination between sign-in and registration without an open redirect.
export function authPath(path, next) {
  const destination = safeNext(next);
  if (destination === '/auth/landing') return path;
  return `${path}?${new URLSearchParams({ next: destination })}`;
}

export function dashboardFor(user) {
  if (user?.role === 'admin') return '/admin';
  if (user?.hasStore) return '/vendor';
  return '/account';
}
