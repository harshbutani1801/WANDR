# WANDR. development guide

Working foundation through enquiry review. See [architecture](ARCHITECTURE.md), [status](DEVELOPMENT_STATUS.md) and [release gates](DEPLOYMENT.md).

## Local development

Use Node 24 and npm 11. Run `npm ci`, copy `.env.example` to `.env.local`, then run `npm run dev`. Visit http://localhost:3000. Without credentials, public routes and planner preview work. Authentication and submission explicitly report unavailable services.

For persistence use a new Supabase project. Run the four SQL files in supabase/migrations in filename order as the project database owner. They expect Supabase auth.users, standard roles, auth.uid(), auth.jwt() and storage.buckets. Only in a disposable development database, optionally run supabase/seed.sql for one inactive example. Keep private outside exposed API schemas. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and server-only SUPABASE_SERVICE_ROLE_KEY. Restart after changes.

Enable email confirmation, password auth and TOTP. Configure the Auth site URL, allowed redirects and SMTP. Use the recovery code variable `{{ .Token }}` in the password recovery email. Register and confirm an account. To provision the first operator, check their UUID in Auth and run the following as database owner using that UUID.

```sql
update public.user_roles set role='super_admin' where user_id='<verified UUID>';
```

Sign in, open Staff workspace and enrol a personal authenticator. Staff policies require aal2. Staff access to all planning preferences is intentional. Use synthetic test data only.

Set RESEND_API_KEY, verified EMAIL_FROM and ADMIN_EMAIL for intake emails. Without these, unsent jobs remain in notification_outbox. A provider ID indicates API acceptance only. WHATSAPP_CONTACT enables a public link using international digits. Other provider variables are reserved for future work.

## Checks

- `npm test` uses disposable PGlite databases with Auth and Storage schema fixtures.
- `npm run lint`, `npm run typecheck`, `npm run build`.
- After building, run `npm run e2e` with Microsoft Edge installed and port 3145 free. Tests start a production server and exercise unauthenticated navigation.
- `npm start` serves the last build on port 3000.

The art direction and original generated travel scenes are documented in [the design audit](DESIGN_AUDIT.md) and [asset inventory](design/ASSETS.md). Set WANDR_INSTAGRAM to a public account handle to enable the social link. Run a production server on port 3188 for the scripts in design. Use node design/capture.mjs after for screenshots and node design/check.mjs for axe.

Existing installations must apply supabase/migrations/202612190004_passport.sql for the release schedule. The passport reads confirmed bookings with trip_reveals and supports a customer_itinerary JSON object containing destination (string), optional days (string array), packing and emergency (strings). Never put supplier-only information in that field. No booking creation or reveal scheduling UI exists yet. The text brief supplied visual direction. No customer images, reviews or activity metrics are seeded.
