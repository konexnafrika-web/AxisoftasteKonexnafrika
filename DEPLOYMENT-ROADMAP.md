# Production launch checklist

Current status: **The Supabase-backed preview is deployed on a public Vercel production URL, but is not operationally ready for a full production launch or real payments.** No demo users or credentials are included. See `PAYMENT-LAUNCH.md` for gateway decisions and release checks.

## Required foundation

- A dedicated Supabase project has been provisioned and initial SQL migrations applied. The app uses Supabase Auth and Postgres. Expand cross-tenant tests to cover every operation, verify application flows against the deployed database, and review super-admin bootstrap and recovery procedures.
- Configure secret management, verified email, password recovery, rate limits and abuse protection, secure session lifecycle, backups, error monitoring and retention. Review personal data, published legal policies and accessibility.
- Establish CI and end-to-end tests, staging environments and migration/rollback procedures. Configure Vercel environment variables and verify all key workflows against the actual deployed database before production promotion.

## Marketplace parity remaining

- Real payment provider integration in USD: checkout, verified signed webhooks, idempotency, order state, refunds, reconciliation and a clear payout model. No payment is currently collected.
- Plans, subscription billing, renewals, access expiration and administration; platform payment reporting and refund controls.
- Complete quote and booking lifecycles, local-time scheduling, cancellation/rescheduling, concurrent load testing, email notifications and customer/vendor history. The preview has vendor-managed UTC availability slots and one accepted request per slot.
- Product and gallery images, richer product management and inventory, product categories, customer lists and complete communication history. The preview supports one public cover upload per storefront, editable listings, private customer profiles, a single vendor reply per message and limited in-app alerts.
- Full category-specific feature flags, wildcard DNS/hosting and store offline/expiry handling. The preview can close new category applications and record subdomain requests/decisions, but does not provision or route subdomains.
- Full admin settings and communications, comprehensive audit log, and end-to-end security and role tests. Review moderation is available in preview.

No loan or lending features are in scope.

## Database foundation applied

The new Supabase project contains the schema in `supabase/migrations`, including protected admin membership, storefront moderation with auditing, tenant-scoped policies, quote/booking requests, and atomic unpaid order-request operations. Transactional SQL checks were run for cross-vendor request isolation, self-approval denial, admin moderation/audit, public store visibility, and server-side order pricing/rollback. No sample users were added.

The application is connected to this schema. The preview authentication redirect is configured; production SMTP has not been configured. An administrator has been assigned to a verified Google account in the preview database.

## Preview migration update

The application now uses Supabase Auth and the marketplace schema for storefronts, listings, requests, reviews and unpaid orders. This is an initial migration, not a completed production audit. Google OAuth is enabled with a Google Cloud OAuth client, but complete sign-in has not been verified. Email confirmations/recovery require correct site/redirect URLs and production SMTP. Admin membership must be assigned only to a verified user by a trusted administrator. No default administrator or demo users are created.

## Admin preview update

Admin announcement controls, a paginated audit view for the actions currently recorded, and approximate anonymous public page-view totals were added. Page views are not unique visitors and are untrusted; rate limiting, abuse protection, privacy/legal review and scheduled retention remain necessary. Audit coverage, payment and subscription administration, full category feature flags, subdomain provisioning, and production security remain incomplete.

## Marketplace workflow preview update

Private customer profiles, vendor listing editing, one vendor reply per customer message, limited in-app notifications, category application controls, subdomain request decisions and UTC booking slots are implemented. Slots cannot overlap; at most one request per slot can be accepted. Existing free-form bookings remain visible but do not gain conflict protection. These are preview features: database permission and sequential conflict tests passed, but browser end-to-end, concurrency/load, rate-limiting, retention and production security tests remain. Subdomain approval is not DNS provisioning; no subscription or payment is activated.

Store cover uploads are limited to one public image per store. The server converts accepted JPEG/PNG/WebP uploads to WebP; storage policies restrict writes to the owning store. The Storage API and full upload workflow have not yet been tested end to end, and rate limiting, quotas, moderation and cleanup are still required.

## Order reporting and audit update

The admin preview now has a paginated report of customers, order-request items, USD price snapshots and unpaid status. Selected actions across stores, listings, requests, messages, reviews, bookings, profiles and orders are recorded in the audit log from installation onward. Historical activity is not backfilled and the log remains incomplete. It records order requests, not verified payments; payment-provider integration, signed webhooks, refunds, reconciliation, payment-event history, retention and access review remain required.
