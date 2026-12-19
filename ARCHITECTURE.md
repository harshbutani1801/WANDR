# WANDR. architecture and implementation plan

One Next.js App Router deployment serves public pages, /dashboard and /admin. Server components resolve verified Supabase identities per request. PostgreSQL policies independently scope reads. Server actions validate input before invoking narrow transactional database functions. Keep privileged credentials in server modules. Store secret itinerary data separately from public proposal snapshots. Use private Storage and issue short-lived links after database time and ownership checks.

## Sequence and gates
1. Foundation. Establish strict builds, responsive shell, Auth, roles, schema and isolation tests.
2. Public site. Build editorial routes and check keyboard and viewport behaviour.
3. Intake. Validate conditional steps, persist private drafts and submit atomically with consent and notification.
4. CRM. Review requests, plan with supplier records and calculate prices in paise.
5. Portal. Expose scoped timelines and versioned proposals with customer decisions.
6. Payments. Verify Razorpay captures idempotently before manual vendor confirmations.
7. Reveal and matching. Gate secrets on database time and contacts on mutual consent.
8. Publishing and analytics. Moderate content and reconcile operational reports.
9. QA. Run the brief's twenty journeys, accessibility, performance and production checks.
10. Release. Document provisioning, recovery and launch gates.
