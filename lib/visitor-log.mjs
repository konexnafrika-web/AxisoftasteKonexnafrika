import { isIP } from 'node:net';

// Vercel overwrites this header; when behind another proxy it may represent the
// proxy. Never trust a forwarded IP from an arbitrary non-Vercel deployment.
export function trustedVisitorIp(headers, vercelEnv) {
  if (vercelEnv !== 'production') return null;
  const raw = headers.get('x-vercel-forwarded-for');
  if (!raw) return null;
  const ip = raw.trim();
  return isIP(ip) ? ip : null;
}
