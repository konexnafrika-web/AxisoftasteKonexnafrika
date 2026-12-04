import 'server-only';
import { getVercelOidcToken } from '@vercel/oidc';

// Supabase validates this production deployment's Vercel identity before its
// Edge Function uses the service role. No service key is held by this app.
export async function recordPrivateVisit(page, ip, user) {
  if (process.env.VISIT_LOG_ENABLED !== 'true' || process.env.VERCEL_ENV !== 'production') return;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error('Visit writer unavailable');
  const token = await getVercelOidcToken();
  const response = await fetch(`${url}/functions/v1/private-visit-writer`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ page, ip, user }),
    cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Visit writer unavailable');
}
