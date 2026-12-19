# Staging and release checklist

Use isolated Vercel preview and production environments with separate Supabase projects. Import as Next.js, install with npm ci, build with npm run build and set HTTPS NEXT_PUBLIC_SITE_URL before build. Scope secrets by environment. Apply migrations on a staging copy before promotion. Rebuild after changing public variables. Smoke-test registration, confirmation, recovery, staff MFA, anonymous submission, claims and role isolation against staging.

## Block public launch until all gates pass

- Review privacy, safety, refund, cancellation and tax terms professionally. Do not collect real health or identity information during development.
- Approve retention periods and implement purge jobs. Proposed defaults are 30 days for abandoned drafts, 24 hours for rate-limit fingerprints and 90 days for inactive unconverted enquiries. Minimise sensitive fields after travel. Obtain business approval for accounting, legal holds and deletion exceptions. Currently no automatic purge.
- Confirm email verification, strong password controls, staff MFA recovery, least privilege and signed private downloads. Test policies against actual PostgREST roles. Check no service key or itinerary appears in public artefacts.
- Verify trusted proxy IP handling before relying on rate limits. Add bot challenge, authentication limits, CSP nonces, security monitoring and log redaction. Configure Resend domain, retry worker and delivery status events.
- Complete Razorpay test-only checkout and signed webhook reconciliation, duplicate and refund tests before any live credentials. Configure WhatsApp Cloud only after approved templates and consent enforcement exist.
- Complete end-to-end journeys, screen reader and keyboard audits, responsive regression checks and Lighthouse measurements.
- Enable scheduled encrypted database backups and independent private object backups. Before migrations capture a recovery point. Restore into an isolated project, restore matching object versions, reconcile auth ownership, row counts, audit logs and payment events, then test RLS before switching traffic. Keep writes paused during cutover. Rehearse recovery and record recovery time and acceptable data loss.
- No deployment or restore drill has been performed.
