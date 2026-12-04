# Payment and launch handoff

Status: **No payment gateway is implemented or enabled.** The public Vercel production deployment currently operates as a preview. Existing checkout creates an **unpaid order request**, not a payment or payment intent. Setting a gateway environment variable alone will not enable payments.

## Decisions needed before implementation

- Select the gateway(s), supported countries/currency and whether the customer pays Konexn Afrika or the individual seller. A marketplace/split-payment product may be required; do not assume that a standard merchant account supports seller payouts.
- Decide seller onboarding, platform fees, payouts, refunds, disputes, tax/shipping and the party responsible for each. Have the provider and legal advisers review the model.
- Specify whether a checkout contains one seller or multiple sellers. The existing unpaid request accepts one seller at a time.
- Choose test and live environments, separate accounts and secret management. Do not send credentials in chat or commit them to Git.

## Minimum implementation before accepting money

1. Implement the selected provider's server-side checkout with server-validated seller, product availability, quantity and USD amount; never trust browser-supplied prices. Use a stable idempotency key for every logical payment attempt and provider request.
2. Store immutable order/price snapshots and payment attempts separately. Existing `orders.payment_status` permits only `unpaid`; a reviewed migration and data strategy are required. Existing unpaid requests must not become paid retroactively.
3. Verify provider webhook signatures using the raw request body and a server-only secret. Check provider account, environment, currency, amount and order binding. Deduplicate provider events, process concurrent/reordered deliveries safely, and acknowledge only after durable processing. Browser success redirects are never proof of payment.
4. Model payment states, failures, cancellations, partial/full refunds, disputes and payouts using the selected provider's documented semantics. Keep a durable audit trail and reconciliation procedure; distinguish authorization, capture and settlement.
5. Test success, cancellation, declines, duplicates, timeouts, retries, event reordering, concurrent requests, wrong amount/currency/account, refunds, tenant isolation and recovery. Run end-to-end provider sandbox tests and a controlled live verification before enabling. Do not collect card details in this app; use the provider's compliant hosted flow as appropriate.
6. Add rate limits, monitoring, alerting, support runbooks, backup/restore and incident procedures. Confirm privacy, terms, refunds, tax and security requirements with qualified reviewers. Set a feature flag that is off by default, and have a rollback plan that does not erase order/payment history.

These are implementation requirements, not a claim that payment infrastructure exists or is ready for live use.

## Repeatable non-payment checks

- `npm ci && npm test && npm run build && npm audit --omit=dev` runs unit tests, build and production-dependency audit. CI runs these on pushes and pull requests.
- `SMOKE_BASE_URL=https://your-public-host npm run test:smoke` runs read-only public checks: homepage, directory, login, anonymous dashboard redirects and unauthenticated checkout rejection. This does **not** test authenticated workflows, browser interaction, email delivery, uploads, database backups, access isolation, concurrency or payments.
- Run authenticated end-to-end tests with dedicated test accounts and a separate test database, not by creating or deleting fixtures in the live database. Verify signup/confirmation, email recovery and Google sign-in, storefront application and private document upload/review/deletion, vendor listings, customer requests, admin permissions and tenant isolation.
- Production SMTP is not configured; public signup and recovery require a verified sender, suitable provider, delivery and rate-limit testing. Backups, retention and restore testing, abuse controls, admin MFA, security review, legal review, monitoring and a separate staging environment remain launch blockers.
