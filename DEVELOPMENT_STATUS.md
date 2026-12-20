# Development status · 19 December 2026

## UI transformation

See DESIGN_AUDIT.md and design/QA.md for the reference study, production measurements and limitations. The public site, conditional travel passport, welcome and account layouts, customer tickets and staff review screens were redesigned. The journal now includes original editorial notes alongside published database stories. The sample envelope is illustrative. A separate customer route reads authorised itinerary snapshots and the new migration provides an owner-only release schedule. Staff can filter, search or switch to a pipeline within each 30-record page. Status changes still use the existing transactional review function.

The following checkpoint describes the original implementation. The UI update supersedes its visual details, test counts and reveal display scope. Remaining server workflows still require the continuation steps below.

## Working checkpoint

- Phase 1. Next.js App Router, strict TS, Tailwind, local fonts, Supabase SSR cookies, email auth and recovery, staff TOTP, schema for the requested entities, RLS, private bucket, audit and notification foundations. Some future tables are deliberately staff-read-only until their service workflows exist.
- Phase 2. Branded public routes, generated hero, category links, launch states, stories reader, navigation, sitemap, robots and draft policies. CMS-driven copy, founder configuration, a dedicated contact form, complete structured metadata and accessibility audit remain.
- Phase 3. Conditional questionnaire, review and edit, server validation, one server draft per signed-in user, atomic submission, unique reference, verified email plus reference claim, notifications and Resend intake adapter. Guests have no persistent draft. Drafts resume with saved answers from the first step. Matching preferences are stored with the request. No active matching.
- Phase 4 and 5 entry points. Staff can page through enquiries, read preferences, record internal notes and advance New through review to Planning. Customers can list the latest 30 owned requests and link guest enquiries.

## Verification

Production compilation with TypeScript and ESLint passed. Three Vitest tests passed using PGlite with substitute Supabase schemas and claims. They exercise migrations, ownership, reveal gates, role protection, intake, duplicate protection, claims, initial status transitions and questionnaire constraints. Nine Playwright checks passed on Edge for anonymous redirects and homepage to planner validation at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. These checks cover only the initial steps. No hosted Supabase, SMTP, Resend, Vercel, Razorpay, real mobile device, Lighthouse or accessibility certification results.

## Known gaps and exact continuation order

1. Provision staging per README. Exercise all 19 steps, guest claims, MFA and recovery with real Supabase sessions. Verify service_role privileges and private Storage policies. Harden bot controls, replace shared local rate bucket outside Vercel, add outbox retries and deletion jobs. Review direct draft writes and validate stored draft shape on read. Review deprecated ESLint 9 dependency compatibility.
2. Finish phase 4 starting at /admin/enquiries/[id]. Add assignment, filters, customer records, communication history, manual entries, Kanban and CSV. Implement destination and vendor CRUD, enforce hard exclusions, create editable itinerary days and cost lines, server paise pricing, revision history and safe proposal preview.
3. Finish phase 5 with scoped trip detail and timeline, proposal decisions, profile, support, notification and settings routes. Test adversarial access and absence of destination fields in all pre-reveal responses.
4. Phase 6. Implement test-only Razorpay orders, signature and webhook verification, reconciliation, receipts, refunds, manual booking confirmations and checked private uploads. Add development-only simulator. No payment flow is available now.
5. Phase 7. Wire timed reveal, clues, signed document access, matching filters, scoring, approval, blocks and safety review. Current database time policy only gates stored reveal snapshots.
6. Phase 8. Build CMS, moderation, settings, analytics, exports, remaining mail templates and optional WhatsApp adapter. Integrate requested UI and chart libraries as needed. Current planner uses controlled React inputs.
7. Phases 9–10. Complete the twenty mandatory journeys, audit performance and accessibility, exercise recovery, review legal templates and complete DEPLOYMENT.md gates. Do not launch or collect real sensitive information before review.

Integrations and startup steps are listed in README.md. No external credentials were supplied. No deployment performed.
