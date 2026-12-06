# Admin Dashboard Setup

The admin dashboard is a minimal, server-rendered view of
`public.contact_submissions`. Access requires three things:

1. A Supabase Auth user.
2. That user's email listed in the server-only `ADMIN_EMAILS` variable.
3. A valid Supabase session stored in HttpOnly cookies.

There is no public registration. Creating an account is an explicit
Supabase Dashboard action.

## Required environment variables

Add these to `.env.local` (development) or the deployment environment. Never
commit real keys.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL. Must be `http://` or `https://`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Anon/publishable key used only for Supabase Auth on the server. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is accepted as a fallback. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only key used to read `contact_submissions` after authorization. Never send it to the browser. |
| `ADMIN_EMAILS` | Yes | Comma-separated allowlist, for example `admin@example.com,owner@example.com`. Empty denies everyone. |

`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `RESEND_TO_EMAIL` remain required
for the public contact form's email notification, but they are not required
to view inquiries.

## 1. Apply the database migration

Run `supabase/migrations/20261205000000_create_contact_submissions.sql` in the
Supabase SQL Editor or with the Supabase CLI. See
[`DATABASE_SETUP.md`](./DATABASE_SETUP.md).

Do not add public read policies. RLS stays enabled with no policies; the
dashboard reads through the service role only after the session and allowlist
checks pass.

## 2. Create the administrator user

In the Supabase Dashboard:

1. Open **Authentication → Users**.
2. Choose **Add user → Create new user**.
3. Enter the administrator email and a strong password.
4. Confirm the user (enable **Auto Confirm User**, or use the confirmation
   email).
5. Copy the exact email address.

Supabase Auth verifies the password. The dashboard does not store passwords
and does not create users.

### Recommended: disable public sign-ups

In **Authentication → Providers → Email**, turn off **Allow new users to sign
up** so only users you create in the Dashboard can authenticate.

## 3. Configure the allowlist

Set the same email in `.env.local`:

```text
ADMIN_EMAILS=techmatembo@gmail.com
```

Multiple administrators are comma-separated:

```text
ADMIN_EMAILS=admin@example.com,owner@example.com
```

Matching is case-insensitive. Whitespace around entries is ignored.

Restart the dev server after changing environment variables.

## 4. Sign in

1. Start the app with `npm run dev`.
2. Open `/admin/login`.
3. Sign in with the Supabase user's email and password.
4. On success you are redirected to `/admin/inquiries`.

If the environment is incomplete, the login page shows a configuration
notice and the form stays disabled.

## Security model

- **Session storage:** `@supabase/ssr` writes the session to HttpOnly,
  SameSite=Lax cookies. `Secure` is enabled in production.
- **Route protection:** `proxy.ts` refreshes the session and blocks
  `/admin/*` and `/api/admin/*` unless the verified user's email is in
  `ADMIN_EMAILS`.
- **Page protection:** `requireAdmin()` repeats the check in the admin layout
  and pages before any data access. The proxy is defense in depth, not the
  only control.
- **Database access:** the service role client is created in
  `lib/supabase/server.ts`, which imports `server-only`. It is used only after
  `requireAdmin()` succeeds. No browser code imports it.
- **RLS:** remains enabled with no public policies. The public contact API
  still inserts with the service role from the server.
- **No registration, no deletes:** the dashboard only lists and reads
  inquiries. It does not create users, change statuses, or delete rows.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Login page says admin access is not configured | Missing URL, anon/publishable key, service role key, or `ADMIN_EMAILS`. |
| “Invalid email or password.” | Wrong credentials, or the email is not in `ADMIN_EMAILS`. |
| Redirected back to `/admin/login` immediately | Supabase user is unconfirmed, session cookie expired, or `ADMIN_EMAILS` does not match the Auth email. |
| “Unable to load inquiries.” | Service role key is wrong, the migration was not applied, or Supabase is unreachable. Check the server logs for a safe PostgREST diagnostic. |
| Redirect loop on login | Session exists but the user is not allowlisted; confirm the exact email in Supabase Auth and `ADMIN_EMAILS`. |

## Verification checklist

- [ ] Migration applied; `contact_submissions` exists.
- [ ] RLS enabled; no public policies.
- [ ] Supabase Auth user created and confirmed.
- [ ] `ADMIN_EMAILS` contains the exact Auth email.
- [ ] `NEXT_PUBLIC_SUPABASE_URL` and anon/publishable key are set.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set server-side only.
- [ ] `/admin/inquiries` redirects to login when signed out.
- [ ] Signed-in allowlisted user sees inquiries.
- [ ] Signed-in non-allowlisted user is rejected.
- [ ] Sign out clears the session.
