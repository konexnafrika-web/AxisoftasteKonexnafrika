# Konexn Afrika marketplace preview

The Next.js app uses Supabase Auth and the row-level-secured schema in `supabase/migrations`. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then run `npm install` and `npm run dev`. Use the publishable/anon key, never the service-role key, in browser-visible environment variables.

This is a **preview**, not a production-ready marketplace. It supports email/password signup, login, password recovery, user-created storefront applications, admin approval/rejection/suspension, product listings, reviews, quote/booking requests, and unpaid order requests. The first administrator must be explicitly granted membership in `public.admin_members` by a trusted database administrator after their account is created. There are no built-in demo credentials.

Google sign-in requires the Google provider to be configured in Supabase Auth and the correct redirect URLs to be allowlisted. Supabase's default email service is restricted and is not suitable for general public signup; configure custom SMTP before launch. Payments are not configured, and no payment is collected. See `DEPLOYMENT-ROADMAP.md` for remaining work before accepting real business/customer data.

## WordPress image migration

Selected images recovered from the existing Konexn Afrika site are stored under `public/images/wordpress/` and served by this app, independent of WordPress. They include the logo, the about-page mockup, ten homepage carousel images, and the mobile-app mockup. They are not a complete export of the WordPress media library, and some are site-generated display sizes rather than originals. A complete migration requires the original `wp-content/uploads` directory (and any other media stored outside it), an inventory of which images belong to which listings, and migration of those records into durable storage. Do not retire the WordPress site until the export and data migration have been verified. The homepage hero currently references the original WordPress `banner_services_2.jpg` directly; obtain the original from `wp-content/uploads/2023/08/` and host it locally before moving the domain or retiring WordPress, otherwise the hero background will stop loading. The existing mockup and promotional images may contain old site text or QR codes and should be reviewed before launch.

## Preview admin tools

Admin membership must be granted to a confirmed account by a trusted database administrator. The admin dashboard provides storefront and review moderation, a site-wide editable announcement, a paginated audit view of selected marketplace activity, an order-request report, and approximate aggregate page views. The audit log is not comprehensive yet. Optional analytics is disabled until the visitor opts in and can be changed via Analytics preferences. It counts page views, not unique visitors; it excludes sensitive route details and stores no IP addresses, user IDs, queries or session IDs in the aggregates. It respects browser Global Privacy Control and Do Not Track, counts only a short allowlist of public route categories, and deletes old daily aggregates when new events arrive (not on a scheduled basis). Counts are untrusted and can be inflated by automated traffic. Rate limiting, abuse protection, legal/privacy review, scheduled retention, and end-to-end verification remain necessary before launch.

## Marketplace workflow preview

Customers can maintain a private profile, view messages and vendor replies, and see limited in-app alerts. Vendors can edit listings, reply once per message, request a subdomain name, and offer UTC booking slots. Admins can record subdomain decisions and close new applications in a category. Approval does not provision DNS. Only one request can be accepted per slot; older free-form bookings do not have slot conflict protection. These workflows are not production-ready: browser end-to-end and concurrent-load tests, abuse controls, retention, and additional notification events are needed.

Store owners can upload one public cover (JPEG, PNG or WebP, max 2 MB); the server converts it to WebP. Storage policies restrict writes to the owner. Full Storage API upload testing, quotas, moderation and abuse controls remain outstanding.

## Order requests and audit

The admin order report displays the customer email, item price snapshots and quantities, requested totals in USD, order status and unpaid status. It is not a payment ledger: no online payments are configured and direct arrangements outside the platform are unknown. Selected marketplace events are logged from the time the audit triggers were installed. Historical events are not backfilled, the log is not comprehensive, and sensitive message content and addresses are excluded. Payment capture, refunds, provider settlement, signed webhook verification, reconciliation and payment-event audit remain to be implemented and tested.

## AdSense readiness

Ads are disabled. See `ADSENSE-READINESS.md` for consent, legal, content moderation, verification, ads.txt, testing and launch prerequisites. The analytics preference panel is not an advertising CMP.

## U.S. storefront applications

Applications ask for a U.S. state or Washington, DC, business information and a self-reported registration status: registered, unregistered, or unsure. The status is visible to the owner and platform admins, not public, and may be updated by the owner. It is not verified and is not a license or legal approval. No EIN, SSN or registration number is requested. Existing storefronts have no reported status until their owners provide one. Owners can still apply for additional storefronts through the vendor dashboard.

The platform does not determine whether a business is legally compliant. Registration, trade-name/DBA, tax, licensing and permit obligations vary by location, structure and activity. Refer to the SBA's [business registration](https://www.sba.gov/business-guide/launch-your-business/register-your-business) and [licenses and permits](https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits) guidance and consult the relevant authorities or an adviser. Apply migration `202611290009_store_registration.sql` before deploying the corresponding app; `supabase/tests/store_registration.sql` tests access and submission in a rolled-back transaction. This guidance requires legal review before launch.
