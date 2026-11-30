import 'server-only';
import { createClient } from '@supabase/supabase-js';

// This client bypasses RLS. Its secret is production-only and must never be
// imported by client components, committed, or used for user-facing reads.
export function visitWriter() {
  if (process.env.VISIT_LOG_ENABLED !== 'true' || process.env.VERCEL_ENV !== 'production') return null;
  const key = process.env.SUPABASE_VISIT_LOG_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
