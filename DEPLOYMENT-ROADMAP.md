# Production launch checklist

Current status: **Supabase-backed preview; not ready for real business or customer data.** No demo users or credentials are included.

## Required foundation

- A dedicated Supabase project has been provisioned and initial SQL migrations applied. The app uses Supabase Auth and Postgres. Expand cross-tenant tests to cover every operation, verify application flows against the deployed database, and designate a real super-admin through a secure bootstrap procedure.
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

The application is connected to this schema. The preview authentication redirect is configured; production SMTP and an actual super-admin have not been configured.

## Preview migration update

The application now uses Supabase Auth and the marketplace schema for storefronts, listings, requests, reviews and unpaid orders. This is an initial migration, not a completed production audit. Google OAuth is enabled with a Google Cloud OAuth client, but complete sign-in has not been verified. Email confirmations/recovery require correct site/redirect URLs and production SMTP. Admin membership must be assigned only to a verified user by a trusted administrator. No default administrator or demo users are created.

## Admin preview update

Admin announcement controls, a paginated audit view for the actions currently recorded, and approximate anonymous public page-view totals were added. Page views are not unique visitors and are untrusted; rate limiting, abuse protection, privacy/legal review and scheduled retention remain necessary. Audit coverage, payment and subscription administration, category feature flags, subdomains, and production security remain incomplete.
