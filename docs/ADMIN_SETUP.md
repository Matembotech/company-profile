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
| `VAPID_PUBLIC_KEY` | For push | Public Web Push application-server key returned only to an authenticated administrator. |
| `VAPID_PRIVATE_KEY` | For push | Private Web Push key. Keep server-side; never expose or log it. |
| `VAPID_SUBJECT` | For push | Contact URI, such as `mailto:admin@example.com`, or an HTTPS URL. |

The contact API requires only the Supabase URL and server-side service role
key to save an inquiry. It does not send email. Admins contact customers
manually through the WhatsApp and SMS links in the inquiry detail page. Web
Push is sent to administrator devices only after the administrator enables it
from the inbox; the customer is never messaged automatically.

## 1. Configure Web Push (optional)

Generate one VAPID key pair and use the same pair in development and
production as appropriate. Do not regenerate keys after subscriptions have
been created, or those subscriptions will need to be recreated. Set all three
VAPID variables in `.env.local` and in the server-side deployment environment.

With the project's installed dependency, generate a pair with
`npx web-push generate-vapid-keys`. Copy the values directly into the
environment configuration; do not commit them or include them in logs.

The public key may be returned to an authenticated administrator to create a
browser subscription. The private key must remain server-only. The subject
must be a `mailto:` address or HTTPS URL.

## 2. Apply the database migrations

Apply these migrations in order, using the Supabase SQL Editor or the
Supabase CLI:

1. `supabase/migrations/20261205000000_create_contact_submissions.sql`
2. `supabase/migrations/20261206000000_create_admin_push_tables.sql`

The second migration creates the private administrator subscription table
and an inquiry notification deduplication ledger. Both tables have RLS
enabled, no public policies, and no `anon` or `authenticated` table grants.
The server uses the service role only after verifying the authenticated
allowlisted administrator. Do not add public read or write policies.

## 3. Create the administrator user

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

## 4. Configure the allowlist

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

## 5. Sign in

1. Start the app with `npm run dev`.
2. Open `/admin/login`.
3. Sign in with the Supabase user's email and password.
4. On success you are redirected to `/admin/inquiries`.

If the environment is incomplete, the login page shows a configuration
notice and the form stays disabled.

## Install MatemboTech Inbox on Android Chrome

1. Sign in and open `/admin/inquiries` in Chrome on Android.
2. Tap **Install inbox** when the browser offers the native install prompt.
3. If the prompt is unavailable, tap **Install help**, then open Chrome's
   **⋮** menu and choose **Install app** or **Add to Home screen**.
4. Launch **MatemboTech Inbox** from the home screen and sign in.
5. In the inbox, tap **Enable notifications** and accept the browser prompt.

The install experience is limited to the admin inbox. Its service worker only
passes requests to the network and does not cache pages, inquiry data, API
responses, or messages. Push events display a notification with only the
customer name (or a generic fallback) and inquiry ID; message, phone, and
email are not included. Notification permission is requested only after the
administrator taps the explicit enable control. Push delivery is best-effort;
failed notifications do not affect contact submission. Real-device delivery
depends on browser, operating-system, and notification settings.

## Security model

- **Session storage:** `@supabase/ssr` writes the session to HttpOnly,
  SameSite=Lax cookies. `Secure` is enabled in production.
- **Route protection:** `proxy.ts` refreshes the session and blocks
  `/admin/*` and `/api/admin/*` unless the verified user's email is in
  `ADMIN_EMAILS`.
- **Page protection:** `requireAdmin()` repeats the check in the admin layout
  and pages before any data access. The proxy is defense in depth, not the
  only control.
- **Brute-force protection:** the login action allows five failed attempts per
  client address and email in a ten-minute window
  (`lib/admin/rate-limit.ts`). Supabase Auth also rate-limits its own sign-in
  endpoint. The limiter is per server instance, so it complements rather than
  replaces Supabase's limits.
- **Private responses:** admin pages send `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a
  restrictive `Permissions-Policy`. Admin metadata sets `noindex` and
  `nocache`.
- **Database access:** the service role client is created in
  `lib/supabase/server.ts`, which imports `server-only`. It is used only after
  `requireAdmin()` succeeds. No browser code imports it.
- **RLS:** remains enabled with no public policies. The public contact API
  still inserts with the service role from the server.
- **Push subscriptions:** stored in `admin_push_subscriptions`, associated
  with the authenticated Supabase user. Only the server service role can
  access them. Duplicate user/endpoint pairs are upserted, and HTTP 404/410
  push endpoints are removed. A unique inquiry ledger prevents duplicate
  notification attempts; failed attempts are not retried automatically.
- **No registration, no deletes:** the dashboard lists and reads inquiries
  and can update their status. It does not create users or delete rows.
  Status updates are server actions that call `requireAdmin()` again and
  accept only `new`, `contacted`, `in_progress`, `completed`, or `rejected`.
  The service-role update is scoped to one validated UUID.
- **Customer communication:** WhatsApp and SMS links open a prefilled or
  ready-to-compose message in the administrator's app. The administrator
  reviews and sends each message manually; the API does not send messages.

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
- [ ] Admin push migration applied if push notifications will be used.
- [ ] All three VAPID variables are set server-side if push notifications
  will be used.
- [ ] `/admin/inquiries` redirects to login when signed out.
- [ ] Signed-in allowlisted user sees inquiries.
- [ ] Signed-in non-allowlisted user is rejected.
- [ ] Sign out clears the session.
- [ ] Push permission is requested only after **Enable notifications** is
  selected.
