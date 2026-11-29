# Production launch checklist

Current status: **local prototype only; do not deploy for real use**. The `.data` file and in-memory cache are unsuitable for Vercel functions, which do not share a durable writable disk. Demo users and predictable credentials must never be exposed publicly.

## Required foundation

- A dedicated Supabase project has been provisioned and initial SQL migrations applied. Replace the JSON database with transactional Postgres tables and migrations, and migrate every existing route and server action to persistent storage. Use Supabase Auth and the deployed row-level security policies; expand cross-tenant tests to cover every operation. Set up a real super-admin through a secure bootstrap procedure; remove all sample credentials and records.
- Configure secret management, verified email, password recovery, rate limits and abuse protection, secure session lifecycle, backups, error monitoring and retention. Review personal data, published legal policies and accessibility.
- Establish CI and end-to-end tests, staging environments and migration/rollback procedures. Configure Vercel environment variables and verify all key workflows against the actual deployed database before production promotion.

## Marketplace parity remaining

- Real payment provider integration in USD: checkout, verified signed webhooks, idempotency, order state, refunds, reconciliation and a clear payout model. No payment is currently collected.
- Plans, subscription billing, renewals, access expiration and administration; platform payment reporting and refund controls.
- Full quote and booking lifecycles, availability, time zones, calendar conflict protection, communications, notifications and customer/vendor history. Current requests are basic only.
- Storefront assets and uploads, rich product management, inventory, product categories, customer addresses and profile, customer lists, moderation, message replies and notifications.
- Category-specific feature flags, subdomain requests and approvals, wildcard DNS/hosting and store offline/expiry handling.
- Admin settings and communications, review moderation, comprehensive audit log, and end-to-end security and role tests.

No loan or lending features are in scope.

## Database foundation applied

The new Supabase project contains the schema in `supabase/migrations`, including protected admin membership, storefront moderation with auditing, tenant-scoped policies, quote/booking requests, and atomic unpaid order-request operations. Transactional SQL checks were run for cross-vendor request isolation, self-approval denial, admin moderation/audit, public store visibility, and server-side order pricing/rollback. No sample users were added.

**The Next.js application is not connected to this schema yet.** It still uses the local JSON prototype and must remain off Vercel until every page, action and auth flow is migrated and verified. Supabase Auth confirmation redirects currently point to localhost, and SMTP and an actual super-admin have not been configured.

## Preview migration update

The application now uses Supabase Auth and the marketplace schema for storefronts, listings, requests, reviews and unpaid orders. This is an initial migration, not a completed production audit. Google OAuth requires provider configuration in Supabase and a Google Cloud OAuth client. Email confirmations/recovery require correct site/redirect URLs and production SMTP. Admin membership must be assigned only to a verified user by a trusted administrator. No default administrator or demo users are created.
