// Receives visits only from this project's Vercel production functions.
// Supabase injects the service key into Edge Functions; it never leaves Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@6';

const issuer = 'https://oidc.vercel.com/konexn-afrika';
const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks`));
const pages = new Set(['home','businesses','storefront','about','contact','blog','faqs','other']);

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const authorization = req.headers.get('authorization') || '';
  if (!authorization.startsWith('Bearer ')) return new Response(null, { status: 401 });
  try {
    const { payload } = await jwtVerify(authorization.slice(7), jwks, {
      issuer, audience: 'https://vercel.com/konexn-afrika',
      subject: 'owner:konexn-afrika:project:axisoftastekonexnafrika:environment:production',
      algorithms: ['RS256'], maxTokenAge: '2h', requiredClaims: ['exp', 'iat'],
    });
    if (payload.owner_id !== 'team_68pJejJjDbuRu5e3Krc4ueAm' ||
        payload.project_id !== 'prj_GM1PaPbrqBzkelnpHmp4hzCSqGb3' || payload.environment !== 'production') {
      return new Response(null, { status: 403 });
    }
  } catch { return new Response(null, { status: 401 }); }

  try {
    const body = await req.text();
    if (body.length > 512) return new Response(null, { status: 400 });
    const input = JSON.parse(body);
    if (!pages.has(input.page) || typeof input.ip !== 'string' || input.ip.length > 45 ||
        (input.user !== null && (typeof input.user !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.user)))) {
      return new Response(null, { status: 400 });
    }
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await db.rpc('record_private_visit', { p_page: input.page, p_ip: input.ip, p_user: input.user });
    return new Response(null, { status: error ? 503 : 204 });
  } catch { return new Response(null, { status: 503 }); }
});
