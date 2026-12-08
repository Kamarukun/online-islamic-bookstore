# Darul Ilmi deployment checklist

## Supabase setup

- [ ] Create a Supabase project and configure Auth email/password, redirect URLs, and site URL for the deployed domain.
- [ ] Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` in the deployment environment.
- [ ] Never add `SUPABASE_SERVICE_ROLE_KEY` to a `NEXT_PUBLIC_*` variable or client-side code.
- [ ] Apply migrations in order: `202512070001_initial_schema.sql`, `202512070002_slice_d_integrations.sql`, then `202512070003_slice_e_public_learning_and_storage.sql`.
- [ ] Run `supabase/seed.sql` after all migrations for demo/reference catalog, roadmaps, and curricula.
- [ ] Confirm `partnership-docs` is private and its storage policies permit only owner access and partnership staff review.
- [ ] Confirm RLS is enabled for application tables and test with anon, customer, and scoped staff accounts.

## Application verification

- [ ] Install the lockfile dependencies and run `npm run typecheck`, `npm test`, and `npm run build`.
- [ ] Open `/`, `/katalog`, `/roadmaps`, `/curricula`, `/bundles/custom`, `/partnerships`, and `/support`.
- [ ] Test Arabic and Latin catalog search, roadmap/curriculum package add-to-cart, DP/pre-order calculations, and Koin Ilmu limits.
- [ ] Verify non-admin roles cannot enter protected `/dashboard/*` modules.
- [ ] Test an authenticated support ticket and partnership application; verify document upload size/type checks and private access.
- [ ] Inspect response security headers and the client build to ensure no service-role key is present.
- [ ] Set production Auth redirect URLs and verify password reset and sign-in on the deployed HTTPS origin.
- [ ] Keep mock payment, notification, and shipping adapters clearly labeled until real providers are configured.

## Local test accounts

`SUPABASE_SERVICE_ROLE_KEY` and `DARUL_ILMI_SEED_TEST_USERS=true` are only for a disposable local Supabase instance. Keep the environment in development, run `npm run seed:test-users`, and remove the flag/key afterward. Never use these test accounts or a service-role key against production data.
