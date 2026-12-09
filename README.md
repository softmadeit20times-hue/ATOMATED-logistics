# ATOMATED Logistics — starter project

A responsive React/Vite website starter for a Nigeria-headquartered local and international logistics business.

## Included
- Responsive navy/orange marketing site
- Shipment tracking UI (requires backend connection)
- Quote estimator marked as illustrative
- Shipment request form
- Admin dashboard preview with sample shipments, search, status filters and demo status updates
- Supabase schema for shipments, scan events and payments
- Paystack Edge Function scaffolds (not payment-enabled yet)

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your Supabase project URL and anon key.
4. Run `npm run dev`.

Without Supabase credentials, the site runs in preview mode and explains which backend actions are not connected.

## Connect Supabase
1. Create a Supabase project.
2. Apply `supabase/migrations/0001_initial_schema.sql`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Build secure Edge Functions for public tracking, booking, staff authentication and status updates.
5. Do not add permissive RLS policies. The initial migration intentionally creates no public write access.

## Payments
Paystack scaffolds are included under `supabase/functions/`. They are intentionally not live. Before accepting money:
- Verify shipment ownership and calculate price on the server.
- Store payment references and expected amount/currency.
- Verify webhook signatures and event amounts.
- Make webhook processing idempotent.
- Never put `PAYSTACK_SECRET_KEY` in frontend environment variables.

For international customers, confirm Paystack country/account eligibility and supported currencies, or add a suitable second provider after commercial onboarding.

## Production launch checklist
- Confirm legal company name, registration details, address and support contacts.
- Configure carrier contracts/APIs and serviceable routes.
- Implement volumetric weight, customs, insurance and surcharge pricing.
- Add secure staff roles, audit logs, rate limits and spam protection.
- Add privacy policy, terms, prohibited-items policy and refund policy.
- Test payments and webhooks in sandbox before production.
- Deploy frontend to a hosting provider and configure a domain + HTTPS.

This is a starter codebase, not a launched production service. No real carrier, payment or admin integrations are active yet.


## Admin dashboard status
The Admin dashboard is a front-end preview populated with sample records. Search, filters, print/export and sample status cycling work locally in the browser only. It is not protected by staff login and does not write to Supabase. Before using it operationally, implement Supabase Auth, staff roles/RLS policies, server-side status update functions, audit logging and connect the table to authorized database queries. Do not expose an admin dashboard publicly without authentication.


## Connect the live database and secure admin

This project includes Supabase integration scaffolding. It cannot connect to your hosted project until you create a Supabase project and add its URL/key.

1. Create a project at https://supabase.com and keep its database password private.
2. In Project Settings → API, copy the Project URL and publishable/anon key into a local `.env` file based on `.env.example`. These are browser-safe keys; never put the `service_role` key in the frontend.
3. In SQL Editor, run `supabase/migrations/0001_initial_schema.sql`, then `0002_staff_access.sql`.
4. Deploy the Edge Functions in `supabase/functions/create-booking` and `supabase/functions/track-shipment`. Set the server-side secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for those functions. The service-role key must stay server-side only.
5. In Supabase Authentication, create staff users manually (disable public sign-ups). Copy the staff user's UUID and insert a role row in SQL Editor:
   `insert into public.staff_roles(user_id, role) values ('STAFF-AUTH-USER-UUID', 'admin');`
   Use `operations` for day-to-day staff access.
6. Set your production site's URL in Supabase Auth URL Configuration, then deploy the website with the two `VITE_` environment variables.

The admin page now uses Supabase password authentication and queries live shipments subject to RLS. Public booking and tracking call Edge Functions so anonymous visitors never receive direct access to private shipment rows.

Important production hardening before launch: add CAPTCHA/rate limiting to public booking and tracking endpoints, configure strict CORS for your actual domain, add email verification and password recovery, review database policies, and test with separate admin/operations accounts. Tracking numbers are public bearer references; avoid returning sender contact details in the public tracking response.
