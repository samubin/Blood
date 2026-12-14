# Roktodan

A mobile-first directory for volunteer blood donors in Bangladesh, in English and Bengali.

## Local development

Install dependencies with `npm ci`. Run `npm run dev` and open the URL printed by Next.js.

Create an untracked `.env.local` with your Supabase project settings.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

The existing `NEXT_PUBLIC_SUPABASE_ANON_KEY` also works. Use one public key. Restart the development server after changing these settings and rebuild production after changing public values.

For the admin panel configure `ADMIN_SECRET_PASSWORD` and either `SUPABASE_SECRET_KEY` or the existing `SUPABASE_SERVICE_ROLE_KEY` on the server. Use a long, unique password. Keep these settings out of client code and version control. Admin sessions use an HTTP-only cookie with a one-hour expiry. Failed login throttling is per running server instance.

## Database

For a new project, execute `supabase_schema.sql` then the scripts in `supabase/migrations` in order. On an existing installation apply only pending migrations. The directory requires migration 001, and admin listing requires 003. When updating a site that still reads profiles directly, enable 002 once its public pages use `search_donors`.

- Direct profile and history reads are restricted to the owner. The public directory returns paginated listings for confirmed, available donors only, with the contact number and donation count. It excludes email, account IDs, notes and exact donation dates.
- Logged dates and the prior date entered in the profile are reconciled in one database transaction. The search switch remains the donor's choice. Listing intervals use the Asia/Dhaka date.
- Run `supabase/tests/directory.sql` in a test project after migrating. It tests visibility, dates, counts, duplicates and user isolation inside a rolled-back transaction.

## Authentication

Allow the production and development origins with paths `/login` and `/reset-password` for Supabase Auth redirects. Open standard PKCE email links in the browser that requested them. The optional `/auth/confirm` callback accepts a Supabase one-time token hash with `type=signup` or `type=recovery` for custom email templates. It redirects to fixed local paths.

## Phone installation

Serve the production build over HTTPS. On a supported browser tap **Install app**. For iPhone, use **Share → Add to Home Screen** in Safari. The service worker stores only the bilingual offline emergency page. Searches and account actions require an internet connection.

## Checks

Run `npm run lint` and `npm run build`. With the app running and Supabase configured, run `npm run test:smoke -- http://localhost:3000` or pass the deployment URL. Test admin actions only against a disposable test account. See the [illustration notes](docs/illustration.md) for the asset prompt.
