# MatemboTech Contact System Audit

**Project:** MatemboTech Company Website  
**Audit scope:** Historical review of the contact page, contact API, Supabase persistence, former Resend email delivery, authentication/admin readiness, security, reliability, and zero-cost production architecture.
**Audit date:** 5 December 2026  
**Status:** Historical audit. The current contact workflow is described below.

## Current contact workflow

The contact form remains a four-step form and submits the same request payload
to `POST /api/contact`. The API saves valid inquiries to
`public.contact_submissions` and returns `{ "success": true }` only after a
successful insert. After saving, it makes a best-effort attempt to send a
privacy-limited Web Push notification to subscribed administrators. Push
failures do not change the customer response. It no longer sends email or
requires any email-provider configuration.

Admins communicate with customers manually from the inquiry detail page using
the WhatsApp click-to-chat and SMS links. These links open the administrator's
messaging app; the administrator reviews and sends every message. WhatsApp
registration is not checked. The customer's email field and database column
remain in place.

The remaining sections below document the system as it existed during the
5 December 2026 audit and are retained as historical findings.

---

## Audit Method and Limitations

This audit was based on the actual files in this workspace, not assumptions. The following were inspected directly:

- `app/contact/page.tsx`
- `app/api/contact/route.ts`
- `app/layout.tsx`
- `app/context/AuthContext.tsx`
- `components/Auth/signinform.tsx`
- `components/Auth/signupform.tsx`
- `app/(auth)/*`
- `app/privacy-policy/page.tsx`
- `app/terms-and-conditions/page.tsx`
- `components/NavBar/index.tsx`
- `components/Footer.tsx`
- `components/BookCallButton.tsx`
- `package.json`, `tsconfig.json`, `next.config.ts`, `.gitignore`, `README.md`
- `.env` key names (values were **not** printed)
- `node_modules/resend` type definitions and runtime behavior
- `node_modules/@supabase/supabase-js` runtime behavior

Verified runtime observations:

1. `POST /api/contact` currently returns **HTTP 500** when environment variables are empty.
2. In development, the response exposes a stack trace containing `supabaseUrl is required.`
3. `createClient("", "")` throws `supabaseUrl is required.`
4. `new Resend("")` throws `Missing API key. Pass it to the constructor`.
5. `npm ls zod --depth=0` is empty. `zod@4.3.6` exists only transitively through `eslint-config-next`, not as a declared dependency.
6. There is no `app/admin`, no `app/api/admin`, no `middleware.ts`, no `proxy.ts`, no `lib/`, no Prisma schema, and no SQL migration file.
7. `app/api/` contains only `contact/route.ts`.
8. `.env` exists with five keys, all currently empty. `.env.example` does not exist.
9. The Express backend described in `README.md` is **not present in this workspace**. Only the Next.js app was auditable.

Limitations:

- The remote Supabase schema was not accessible from this workspace. Statements about the existing `messages` table are based on the code that queries it.
- No real Resend domain or API key was used, so live delivery could not be tested.
- The Express auth backend could not be audited because its source is not in this workspace.

---

## A. Executive Summary

The contact page is a polished four-step React form, and the API already follows the correct high-level order: validate, save to the database, then send email. The foundation is usable, but the system is **not production-ready**.

The most important findings are:

| Severity | Finding |
|---|---|
| **Critical** | The API crashes at module load when environment variables are empty. The contact form cannot submit at all. |
| **Critical** | The API writes to a table named `messages`, not the requested `contact_submissions`. No schema, migration, or RLS policy exists in the repository. |
| **High** | Server-side validation is only presence checks plus a basic email regex. Types, lengths, phone format, project type, budget allowlist, and message minimum are not validated. |
| **High** | Resend errors are silently ignored. The SDK returns `{ data, error }`; it does not throw on API-level failures. The current `try/catch` only catches transport exceptions. |
| **High** | No customer confirmation email exists. The business email also omits the submission date required by the brief. |
| **High** | User input is interpolated into HTML email templates without escaping. This permits HTML/attribute injection into the notification email. |
| **High** | No rate limiting, CAPTCHA, honeypot, origin check, or duplicate protection. A public POST endpoint can be spammed, filling the database and consuming Resend quota. |
| **High** | No admin dashboard, no admin API, and no server-side admin authorization exists. |
| **High** | The existing auth implementation is not safe to reuse as-is for admin: it uses hardcoded `localhost` endpoints, stores JWTs in `localStorage`, and accepts `token`/`user` from URL query parameters. |
| **Medium** | Email delivery is awaited before responding, with no timeout, retry, or notification-status record. A slow Resend call can leave the user waiting. |
| **Medium** | The frontend calls `res.json()` without checking `res.ok`; a non-JSON error response produces a technical error message instead of a friendly one. |
| **Medium** | No request-body size limit, no invalid-JSON handling as 400, and no server-side minimum message length. |
| **Medium** | Privacy policy does not mention Supabase, Resend, retention periods, SMS consent, or data deletion. |
| **Low** | Form labels are `<span>` elements, inputs lack `id`/`name`, there is no `<form>` element, and step changes do not manage focus or announce errors. |
| **Low** | Contact page displays a personal Gmail address while the privacy policy references `support@matembotech.com`. |

What is already correct:

- The database insert happens before the success screen.
- The API does not show the success screen if the database insert fails.
- Email failure does not delete or roll back the database record.
- The service role key is **not** prefixed with `NEXT_PUBLIC_`.
- `.env` is gitignored.
- No hardcoded API keys or Supabase secrets were found in application code.
- Supabase query builder usage is parameterized, so classic SQL injection risk is low.
- The frontend uses React text rendering, so stored XSS in the website UI is low risk unless admin code uses `dangerouslySetInnerHTML`.

**Overall rating:** Not production-ready. The correct next step is to stabilize configuration and database connectivity before adding admin features or SMS.

---

## B. Existing Architecture

### Current flow

```mermaid
flowchart LR
  A["Browser: /contact"] --> B["POST /api/contact"]
  B --> C["Presence + email regex"]
  C -->|invalid| C1["400 JSON error"]
  C -->|valid| D["Supabase insert into messages"]
  D -->|error| D1["500 JSON error"]
  D -->|saved| E["Resend business email"]
  E -->|success or silent error| F["200 { success: true }"]
  F --> G["Step 4: Thank You"]
```

### Frontend

`app/contact/page.tsx` is a client component:

- Four steps: About You, Project Type, Details, Done.
- Collects name, email, optional phone, project type, budget, and message.
- Validates only on the client:
  - name required
  - email required and basic regex
  - project type required
  - budget required
  - message required
- Message is limited to 1000 characters on the client.
- Sends JSON to `POST /api/contact`.
- Shows the success step only after the API returns `{ success: true }`.
- Displays API errors on step 3.

### Backend

`app/api/contact/route.ts`:

- Creates Supabase and Resend clients at module scope.
- Reads five environment variables with non-null assertions.
- Validates required fields and email format.
- Inserts into `messages`.
- Sends one business notification email.
- Catches email exceptions but does not inspect Resend's returned error object.
- Returns `{ success: true }` after the email attempt.

### Database

- Supabase PostgreSQL via `@supabase/supabase-js`.
- Server-side service role client.
- Existing code references a table named `messages`.
- No repository migrations, schema file, RLS policy, or seed file exists.
- The actual remote table structure is unknown from this workspace.

### Email

- Resend SDK `6.12.2`.
- One business notification email with inline HTML.
- `replyTo` is set to the customer's email.
- No customer confirmation email.
- No plain-text alternative.
- No delivery-status tracking.
- No retry or outbox.

### Authentication and admin

- Contact system does not use authentication.
- Customer auth is handled by a separate Express backend through `AuthContext`.
- Auth endpoints are hardcoded to `http://localhost:5000` and Google OAuth to `http://localhost:4000`.
- No admin routes or admin API exist.
- No `middleware.ts` or `proxy.ts` exists.

---

## C. Existing Files

| File | Responsibility | Contact-system relevance |
|---|---|---|
| `app/contact/page.tsx` | Four-step contact form UI, client validation, submit handling, success/error states. | Primary frontend. |
| `app/api/contact/route.ts` | Contact API: validation, Supabase insert, Resend email, JSON response. | Primary backend. |
| `app/layout.tsx` | Root layout, providers, fonts, metadata. | Hosts `AuthProvider`; no contact logic. |
| `app/context/AuthContext.tsx` | Client-side JWT auth via Express backend, `localStorage` persistence. | Relevant if admin reuses existing auth; currently unsafe for server-side admin protection. |
| `components/Auth/signinform.tsx` | Customer sign-in UI. | Shows current auth conventions and hardcoded backend URLs. |
| `components/Auth/signupform.tsx` | Customer sign-up UI. | Same. |
| `app/(auth)/layout.tsx` | Auth route group layout. | No protection. |
| `app/(auth)/signin/page.tsx` | Sign-in page wrapper. | Public. |
| `app/(auth)/signup/page.tsx` | Sign-up page wrapper. | Public. |
| `app/privacy-policy/page.tsx` | Public privacy policy. | Incomplete for contact data, email, SMS, retention. |
| `app/terms-and-conditions/page.tsx` | Public terms. | No contact-data terms. |
| `components/NavBar/index.tsx` | Site navigation and auth-aware avatar. | No admin link; no contact logic. |
| `components/Footer.tsx` | Site footer, newsletter UI. | Contact/brand links; newsletter has no handler. |
| `components/BookCallButton.tsx` | Cal.com booking button. | Alternative contact path; not part of form flow. |
| `README.md` | Architecture and environment documentation. | Contains mismatches with actual code. |
| `package.json` | Dependencies and scripts. | Confirms stack and missing test script. |
| `next.config.ts` | Next.js config. | No security headers; only remote image config. |
| `tsconfig.json` | TypeScript config. | Strict mode enabled. |
| `.gitignore` | Git exclusions. | `.env` and `.env.*` ignored; `.env.example` allowed. |
| `.env` | Local environment file. | Five keys present, all empty. Not committed. |
| `node_modules/resend` | Installed email SDK. | Confirms `{ data, error }` response shape. |
| `node_modules/@supabase/supabase-js` | Installed Supabase client. | Confirms empty-URL throw. |

No files exist for:

- `lib/`
- `app/admin/`
- `app/api/admin/`
- `middleware.ts` / `proxy.ts`
- Prisma schema
- SQL migrations
- Test files
- `.env.example`
- SMS integration

---

## D. Current Problems

### D.1 Critical: Empty environment variables crash the API at module load

**Verified.** `app/api/contact/route.ts` creates both clients at module scope:

- `createClient(supabaseUrl, supabaseServiceKey)` at line 11
- `new Resend(resendApiKey)` at line 12

With empty values:

- Supabase throws `supabaseUrl is required.`
- Resend throws `Missing API key. Pass it to the constructor`.

Because these run during module evaluation, the route fails before the `POST` handler's `try/catch` can return a controlled error.

**Observed result:** `POST /api/contact` returned HTTP 500. In development, the response exposed a stack trace containing `supabaseUrl is required.`

**Impact:** The form is completely unusable until environment variables are configured. In production, users receive an opaque 500; in development, internal details are exposed.

**Recommendation:** Validate environment variables explicitly and initialize clients lazily inside the handler. Return a controlled `503` JSON response when configuration is missing. Add `.env.example`.

---

### D.2 Critical: Wrong table and no database schema in the repository

**Verified.** The API inserts into `messages`:

```ts
supabase.from("messages").insert({ ... })
```

The requested production table is `contact_submissions`. There is no migration, schema, RLS policy, or Prisma file in the repository.

**Impact:**

- The actual remote table may not match the code.
- `sms_consent` does not exist.
- `created_at`/`updated_at` behavior is unknown.
- RLS status is unknown.
- The target `contact_submissions` table does not exist in code.
- Future admin queries have no canonical schema.

**Recommendation:** Inspect the existing `messages` table in the Supabase dashboard, back it up if it contains data, create `contact_submissions` with explicit constraints and indexes, then update the API. Do not drop `messages` until the new table is verified.

---

### D.3 High: Server-side validation is incomplete

Current validation:

- Required: `name`, `email`, `project_type`, `budget`, `message`.
- Email: basic regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
- No type checks.
- No trimming.
- No maximum length for name, email, phone, budget, or project type.
- No minimum message length.
- No phone format validation.
- No project-type allowlist.
- No budget allowlist.
- No `sms_consent` handling.

Specific verified gaps:

- A whitespace-only name (`"   "`) passes the required check.
- A whitespace-only budget or project type passes.
- A whitespace-only message passes.
- `phone: "   "` is stored because `phone || null` treats whitespace as truthy.
- Any `project_type` value is accepted; unknown values silently render as "Graphics Design".
- Any `budget` string is accepted.
- Non-string values are not rejected before insertion.
- Invalid JSON is caught by the outer handler and returned as 500 instead of 400.
- A JSON body of `null` causes destructuring to throw and returns 500.

**Recommendation:** Use a single Zod schema for server-side validation, with explicit trimming, length limits, enums, and optional phone normalization. Mirror the important constraints in the database.

---

### D.4 High: Resend API errors are silently ignored

**Verified from installed `resend` types and runtime:**

`resend.emails.send()` returns:

```ts
{ data: CreateEmailResponseSuccess; error: null }
| { data: null; error: ErrorResponse }
```

It does **not** throw for API-level errors such as invalid sender, unverified domain, invalid recipient, or rate limiting.

The current code only wraps the call in `try/catch` and ignores the returned `error`:

```ts
await resend.emails.send({ ... });
```

**Impact:** A failed email is treated as success. The database record is saved, the user sees "Thank you", but MatemboTech never receives the notification. This is especially likely with an unverified `RESEND_FROM_EMAIL` or an empty sender.

**Recommendation:** Destructure `{ data, error }`, check `error`, record the failure, and only mark notification status as sent when `data` exists.

---

### D.5 High: No customer confirmation email

The brief requires:

- Email A: business notification.
- Email B: customer confirmation.

Only Email A exists. There is no second Resend call and no confirmation template.

**Recommendation:** Add a customer confirmation template and send it after the database insert. A customer email failure must not fail the submission.

---

### D.6 High: Business email omits the submission date

The required business notification must include:

- Customer name
- Email
- Phone
- Project type
- Budget
- Project description
- Submission date

The current template includes all of these except the submission date.

**Recommendation:** Add a formatted date/time, preferably in `Africa/Dar_es_Salaam`, plus a stable inquiry reference ID.

---

### D.7 High: HTML/attribute injection in email templates

`buildEmailHtml()` interpolates user input directly into HTML:

- `${data.name}`
- `${data.email}` inside `href="mailto:..."`
- `${data.phone}`
- `${data.budget}`
- `${data.message}`

No escaping is applied.

**Impact:**

- An attacker can inject HTML into the business notification.
- An email containing a quote can break out of the `mailto:` attribute.
- Injected links, tracking pixels, or spoofed content can appear in the notification.
- Email clients usually strip scripts, but HTML injection is still a real integrity and phishing risk.

**Recommendation:** Escape all interpolated text with an HTML-escaping helper. Do not build `mailto:` URLs from raw input without encoding. Sanitize the subject line and reject CR/LF.

---

### D.8 High: No spam, bot, or abuse protection

There is no:

- Rate limiting
- CAPTCHA / Turnstile
- Honeypot field
- Origin check
- Request timestamp check
- IP-based throttling
- Duplicate submission protection
- Body-size limit

**Impact:** Anyone can POST repeatedly. This can:

- Fill the database.
- Consume Resend's free quota.
- Generate abusive email content.
- Cause operational noise and cost.

**Recommendation:** Add Cloudflare Turnstile (free), a honeypot, a server-side rate limit (Upstash Redis free tier or equivalent), and a `submission_id` unique constraint. Do not rely on in-memory rate limiting in serverless functions.

---

### D.9 High: No admin dashboard, admin API, or admin authorization

**Verified:** No `/admin` route, no `app/api/admin` route, no `proxy.ts`/`middleware.ts`, no role check, no admin link, no inquiry management UI.

The current workflow is effectively "view rows in the Supabase dashboard."

**Recommendation:** Build a server-protected admin area. Do not expose customer submissions through a public API. See Section H.

---

### D.10 High: Existing auth is not safe to reuse as-is

`app/context/AuthContext.tsx` has these verified characteristics:

- `signup` posts to `http://localhost:5000/api/auth/register`.
- `login` posts to `http://localhost:5000/api/auth/login`.
- Google login redirects to `http://localhost:4000/api/auth/google`.
- JWT and user JSON are stored in `localStorage`.
- `token` and `user` are accepted from URL query parameters and persisted.
- There is no server-side session verification.
- There is no role/authorization check.
- There is no protected route wrapper.

**Impact if reused for admin:**

- Hardcoded localhost URLs break in production.
- A crafted URL can inject a token/user into client state.
- `localStorage` tokens are exposed to XSS.
- Client-side checks can be bypassed.
- There is no reliable admin role.

**Recommendation:** Do not build admin authorization on the current client-side context. Either:

1. Fix and extend the Express JWT backend with a real admin role and server-side verification, or
2. Use Supabase Auth with server-side cookies for the admin area.

See Section H for the recommended option.

---

### D.11 Medium: Email is awaited before responding, with no timeout or retry

The API awaits the Resend call before returning success. There is no timeout, retry, or background processing.

**Impact:**

- A slow Resend API can delay the user response.
- A hung request can consume serverless execution time.
- There is no record of which notifications succeeded.
- There is no way for an admin to resend a failed notification.

**Recommendation:** Save the database row first, return success, and send notifications with Next.js `after()` or a controlled `Promise.allSettled` flow. Record notification status and errors in the database. Add an admin resend action. Keep retries simple: one or two attempts with short backoff.

---

### D.12 Medium: Frontend error handling can show technical messages

`app/contact/page.tsx`:

- Calls `res.json()` without checking `res.ok`.
- If the server returns HTML (for example, a Next.js 500 page), `res.json()` throws a JSON parse error.
- The catch block displays `err.message` directly, which can be "Unexpected token '<'..." or another technical message.

**Recommendation:** Check `res.ok`, parse defensively, and map all failures to a friendly message such as "We could not send your message. Please try again or email us directly."

---

### D.13 Medium: No request timeout or duplicate-submit guard

- `fetch` has no `AbortController` timeout.
- `loading` disables the submit button, but there is no ref-based guard against rapid double clicks.
- The Back button is not disabled while a request is in flight, so a user can navigate away while the request completes.
- There is no idempotency key.

**Recommendation:** Add a timeout, a loading ref, disable navigation while submitting, and send a client-generated `submission_id` for idempotency.

---

### D.14 Medium: No data retention, consent, or privacy coverage

The privacy policy:

- Mentions name/email generally.
- Does not mention phone, project details, budget, or message content.
- Does not mention Supabase or Resend as processors.
- Does not state a retention period.
- Does not describe deletion/export rights.
- Does not mention SMS consent.
- Does not mention international transfers or security measures in detail.

**Recommendation:** Update the privacy policy and add a contact-form consent link. Define a retention period (for example, 24 months after last contact) and a deletion process. Add an SMS consent checkbox only when SMS is implemented.

---

### D.15 Low: Accessibility and form semantics

- `Field` uses `<span>` for labels, not `<label htmlFor>`.
- Inputs lack `id` and `name`.
- There is no `<form>` element, so Enter does not submit.
- Step changes do not move focus or announce the new step.
- Errors are not connected with `aria-describedby`.
- Project-type and budget buttons lack `aria-pressed`.
- The progress indicator lacks `aria-valuenow`/`aria-valuemin`/`aria-valuemax`.

**Recommendation:** Keep the visual design, but add proper labels, IDs, `name`, `autoComplete`, `aria-*`, and focus management.

---

### D.16 Low: Documentation and configuration mismatches

- `README.md` says auth is "JWT + Passport ... Supabase Auth", but `AuthContext` uses a local Express backend.
- `README.md` lists `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, but the code does not use it.
- `README.md` does not document the `messages` table or `contact_submissions`.
- `.env.example` does not exist.
- The Express backend is referenced but absent from this workspace.
- Contact page uses `ibrahimmaulid551@gmail.com`; privacy policy uses `support@matembotech.com`.

**Recommendation:** Align documentation and environment examples with the actual implementation.

---

## E. Database Assessment

### E.1 Current state

| Item | Finding |
|---|---|
| Supabase package | `@supabase/supabase-js@2.105.3` |
| Supabase SSR package | `@supabase/ssr@0.10.2` installed but unused |
| Client initialization | Module scope in `app/api/contact/route.ts` |
| Credential | `SUPABASE_SERVICE_ROLE_KEY` server-only |
| Public URL | `NEXT_PUBLIC_SUPABASE_URL` |
| Table used | `messages` |
| Columns inserted | `name`, `email`, `phone`, `project_type`, `budget`, `message`, `status` |
| Migrations | None in repository |
| Prisma | Not used |
| RLS policies | Not present in repository; remote status unknown |
| Actual remote schema | Not verifiable from workspace |

### E.2 Does Supabase already exist partially?

Yes. The frontend does not query Supabase directly, but the contact API is already wired to Supabase using the service role. The integration is partial because:

- There is no schema in the repository.
- The table name does not match the target.
- No RLS policy is documented.
- No error mapping beyond `dbError`.
- No inserted row is returned.
- No notification status is stored.

### E.3 Proposed table: `contact_submissions`

Recommended schema:

```sql
create extension if not exists pgcrypto;

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),

  -- Client-generated idempotency key. Unique to prevent duplicate records
  -- when the browser retries or the user double-submits.
  submission_id uuid not null unique,

  full_name text not null
    check (char_length(btrim(full_name)) between 2 and 120),

  email text not null
    check (
      char_length(email) <= 254
      and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),

  phone text null
    check (phone is null or phone ~ '^\+255[67][0-9]{8}$'),

  project_type text not null
    check (project_type in ('website', 'app', 'graphics')),

  budget text not null,

  message text not null
    check (char_length(btrim(message)) between 10 and 1000),

  sms_consent boolean not null default false,

  status text not null default 'new'
    check (status in ('new', 'contacted', 'in_progress', 'completed', 'rejected')),

  -- Lightweight notification reliability fields.
  business_notified_at timestamptz null,
  customer_confirmed_at timestamptz null,
  notification_attempts integer not null default 0,
  last_notification_error text null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- If SMS consent is true, a phone number is required.
  constraint contact_submissions_sms_phone_check
    check (sms_consent = false or phone is not null)
);

create index contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);

create index contact_submissions_status_idx
  on public.contact_submissions (status);

create index contact_submissions_project_type_idx
  on public.contact_submissions (project_type);

create index contact_submissions_email_lower_idx
  on public.contact_submissions (lower(email));

-- Optional for admin search:
-- create extension if not exists pg_trgm;
-- create index contact_submissions_full_name_trgm_idx
--   on public.contact_submissions using gin (full_name gin_trgm_ops);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger contact_submissions_set_updated_at
before update on public.contact_submissions
for each row
execute function public.set_updated_at();

alter table public.contact_submissions enable row level security;

-- Server-only access model: the Next.js API uses the service role.
-- No anon/authenticated policies are created.
revoke all on table public.contact_submissions from anon, authenticated;
```

### E.4 Field rationale

| Field | Reason |
|---|---|
| `id` | Stable primary key for admin URLs and email references. |
| `submission_id` | Idempotency key generated by the client. Prevents duplicate rows on retry. |
| `full_name` | Matches the target naming; API maps current `name` to this field. |
| `email` | Required contact channel; indexed lowercase for search. Not unique because one customer can submit multiple inquiries. |
| `phone` | Optional; required only when SMS consent is true. Normalize to `+255...`. |
| `project_type` | Enum-like check constraint. Prevents invalid values. |
| `budget` | Keep the display label for compatibility. For analytics, add `budget_min_tzs`/`budget_max_tzs` later. |
| `message` | Inquiry description; enforce 10–1000 characters to match the UI. |
| `sms_consent` | Explicit opt-in for future SMS. Default false. |
| `status` | Workflow state for admin. |
| `business_notified_at` | Records whether MatemboTech was notified. |
| `customer_confirmed_at` | Records whether the customer received confirmation. |
| `notification_attempts` | Supports simple retry/backoff logic. |
| `last_notification_error` | Admin-visible failure reason; do not expose to customers. |
| `created_at` | Submission time; used in business email and admin filters. |
| `updated_at` | Status-change timestamp; maintained by trigger. |

### E.5 Optional fields to consider

Add only if the business needs them:

- `source text not null default 'website'` — future channels.
- `assigned_to uuid null` — if multiple admins handle inquiries.
- `status_changed_at timestamptz null` and `status_changed_by uuid null` — audit trail.
- `deleted_at timestamptz null` — soft delete instead of hard delete.
- `ip_hash text null` — abuse investigation and rate limiting; hash, do not store raw IP.
- `user_agent text null` — abuse investigation; optional and privacy-sensitive.
- `budget_min_tzs integer null`, `budget_max_tzs integer null` — analytics.
- `reference_code text unique` — human-friendly reference such as `MT-2026-0001`.

Do not add all of these by default. Start with the core schema and add fields when a concrete need appears.

### E.6 Status model

Recommended statuses:

- `new` — submitted, not yet reviewed.
- `contacted` — initial response sent.
- `in_progress` — active conversation or work.
- `completed` — inquiry resolved.
- `rejected` — declined or spam.

Optional additional status:

- `spam` — if spam needs separate reporting from legitimate rejections.
- `archived` — if records need to be hidden without deletion.

### E.7 RLS model

Recommended:

- Enable RLS.
- Revoke all privileges from `anon` and `authenticated`.
- Only the server-side service role writes and reads.
- Admin API performs authentication and authorization **before** using the service role.
- Never expose the service role key to the browser.

If the admin dashboard queries Supabase directly from the browser instead of through a server API, add a restrictive policy:

```sql
create policy "Admins can read contact submissions"
on public.contact_submissions
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

The recommended architecture is server-only, so this policy is not required initially.

### E.8 Migration plan from `messages`

1. Open the Supabase SQL editor and inspect `messages`:

   ```sql
   select column_name, data_type, is_nullable
   from information_schema.columns
   where table_schema = 'public' and table_name = 'messages';

   select count(*) from public.messages;
   ```

2. Export/back up existing rows.
3. Create `contact_submissions`.
4. Backfill existing rows:

   - `name` → `full_name`
   - `email` → lower(trim(email))
   - `phone` → normalized or null
   - `project_type` → validate against enum
   - `budget` → preserve label
   - `message` → preserve
   - `status` → preserve if valid, otherwise `new`
   - `created_at` → preserve if present, otherwise `now()`
   - `sms_consent` → false
   - `submission_id` → generated UUID per row

5. Update the API to insert into `contact_submissions`.
6. Verify new submissions and admin reads.
7. Keep `messages` read-only for 30 days.
8. Archive or drop `messages` only after a verified backup.

### E.9 Supabase Free Plan considerations

The free plan is appropriate for this project's expected volume, but confirm current limits before launch:

- Database storage is limited (hundreds of MB).
- Projects may be paused after inactivity.
- Backups/PITR are limited on Free.
- Egress and MAU limits apply.
- Free projects are not suitable for high-traffic or mission-critical use without monitoring.

For a small contact system, contact submissions are tiny. The main risks are inactivity pausing and lack of strong backup guarantees, not storage.

---

## F. Email Assessment

### F.1 Current implementation

| Item | Status |
|---|---|
| Provider | Resend |
| SDK | `resend@6.12.2` |
| API key | `RESEND_API_KEY` |
| Sender | `Matembo Tech <${RESEND_FROM_EMAIL}>` |
| Recipient | `RESEND_TO_EMAIL` |
| Reply-to | Customer email |
| Template | Inline HTML string |
| Business notification | Yes |
| Customer confirmation | No |
| Submission date in email | No |
| HTML escaping | No |
| Plain-text fallback | No |
| Error checking | No (`{ error }` ignored) |
| Retry | No |
| Delivery webhook | No |
| Idempotency key | No |

### F.2 What works

- Email is sent after the database insert.
- Email failure does not delete the database row.
- `replyTo` lets the business reply directly to the customer.
- The template uses the brand accent color and a readable table layout.
- `white-space: pre-wrap` preserves message line breaks.

### F.3 What is missing or broken

1. **Resend API errors are ignored.** The SDK returns `{ data, error }`; it does not throw for API-level failures.
2. **Empty sender/key crashes at module load.** Verified.
3. **No customer confirmation.** Required by the brief.
4. **No submission date.** Required by the brief.
5. **No HTML escaping.** Injection risk.
6. **No plain-text version.** Deliverability and accessibility gap.
7. **No idempotency key.** Retries can duplicate emails.
8. **No notification status.** Failures are invisible to admins.
9. **No retry strategy.** Transient failures are lost.
10. **No delivery webhook.** Bounces/complaints are not tracked.
11. **No domain verification documentation.** `RESEND_FROM_EMAIL` must use a verified domain.
12. **No viewport meta tag.** Minor email responsiveness issue.
13. **No reference ID.** Support cannot easily match a customer email to a DB row.

### F.4 Recommended email workflow

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as Next.js API
  participant D as Supabase
  participant R as Resend
  participant B as MatemboTech inbox

  U->>A: POST /api/contact
  A->>A: Validate, rate limit, verify Turnstile
  A->>D: Insert contact_submissions
  alt insert fails
    D-->>A: error
    A-->>U: 503 JSON error
  else insert succeeds
    D-->>A: id + reference
    A-->>U: 200 JSON success
    A->>R: Business notification
    R-->>B: Email
    A->>R: Customer confirmation
    R-->>U: Email
    A->>D: Update notification status
  end
```

Recommended behavior:

- Save the database row first.
- Return success only after the row is confirmed.
- Send both emails after the save.
- Use `Promise.allSettled` so one email failure does not block the other.
- Check `{ data, error }` from each Resend call.
- Record `business_notified_at`, `customer_confirmed_at`, `notification_attempts`, and `last_notification_error`.
- Use Next.js `after()` for post-response work, or await with a short timeout if the host does not support `after()`.
- Do not fail the HTTP response if email fails.
- Provide an admin "resend notification" action.

### F.5 Template requirements

Business notification:

- Subject: `New inquiry: {project type} — {full name}`
- Header with MatemboTech branding and accent color.
- Fields: name, email, phone, project type, budget, submission date/time, reference ID.
- Message body with preserved line breaks.
- `replyTo` = customer email.
- Plain-text version.

Customer confirmation:

- Subject: `We received your inquiry — MatemboTech`
- Greeting with customer name.
- Confirmation that the inquiry was received.
- Summary of project type and budget.
- Expected response time (24–48 hours).
- Reference ID.
- MatemboTech contact details.
- Link to privacy policy.
- `replyTo` = business inbox or support address.
- Plain-text version.

Both templates should:

- Escape all user-provided values.
- Use inline CSS and a max-width around 560–600px.
- Include `<meta name="viewport">`.
- Avoid remote scripts.
- Use a verified sending domain.
- Avoid marketing language; these are transactional emails.

### F.6 Deliverability requirements

- Verify the sending domain in Resend.
- Configure SPF, DKIM, and DMARC.
- Use a branded sender such as `Matembo Tech <hello@matembotech.com>`.
- Do not use a Gmail address as the production `From` address.
- Keep `RESEND_TO_EMAIL` as a monitored business inbox.
- Monitor bounces and complaints through Resend.
- Add a Resend webhook for `email.delivered`, `email.bounced`, and `email.complained` if notification status matters.

### F.7 Free-tier and retry considerations

Resend's free tier is suitable for a small business, but confirm current limits before launch. Typical constraints include a monthly email cap, a daily cap, and a limited number of verified domains.

If two emails are sent per submission, the daily cap effectively limits submissions per day. For example, at 100 emails/day, two emails per submission allows about 50 submissions/day.

Recommended retry strategy for this scale:

- Immediate attempt.
- One retry after a short delay for transient failures.
- Record the final error.
- Expose an admin resend action.
- Add a scheduled retry job only if failures become frequent.

Do not build a full queue/worker system for the initial version unless volume justifies it.

---

## G. SMS Assessment

SMS is a future feature. Do not implement it in the initial contact release.

### G.1 Suitable providers for Tanzania

| Provider | Strengths | Considerations |
|---|---|---|
| **Beem Africa** | Tanzania-focused SMS API, sender IDs, delivery reports, local support. | Account/API credentials required; prepaid credits; sender ID approval; confirm current pricing. |
| **Africa's Talking** | Established pan-African SMS API, delivery reports, developer-friendly. | Account/username/API key required; prepaid; sender ID registration; confirm Tanzania coverage and pricing. |

Both are viable. Do not assume free credits or an existing account. Confirm pricing, sender ID registration, and delivery-report support directly with the provider before committing.

### G.2 Required architecture

```mermaid
flowchart LR
  A["Contact submission"] --> B{"sms_consent = true?"}
  B -->|no| C["No SMS"]
  B -->|yes| D["Normalize phone to +255"]
  D --> E["SMS provider adapter"]
  E --> F["Beem Africa or Africa's Talking"]
  F --> G["Delivery webhook"]
  G --> H["Update sms_status"]
```

Suggested modules:

- `lib/sms/provider.ts` — common interface.
- `lib/sms/beem.ts` — Beem Africa adapter.
- `lib/sms/africastalking.ts` — Africa's Talking adapter.
- `app/api/webhooks/sms/route.ts` — delivery-status callback.
- `contact_submissions.sms_consent` — opt-in flag.
- `contact_submissions.sms_status` — `pending`, `sent`, `delivered`, `failed`, `not_requested`.
- `contact_submissions.sms_sent_at` — timestamp.

### G.3 Phone validation and normalization

- Accept local formats such as `0712 345 678`, `0712345678`, and international `+255712345678`.
- Normalize to E.164: `+255` followed by 9 digits.
- Tanzanian mobile numbers generally start with `6` or `7` after the country code.
- Reject landlines or unsupported formats for SMS.
- Store the normalized number, not the raw input.
- If `sms_consent` is true, require a valid phone number.
- If `sms_consent` is false, phone remains optional.

### G.4 Consent and compliance

- Add an optional, unchecked checkbox: "Send me SMS updates about this inquiry."
- Do not pre-check it.
- Do not block form submission if the customer declines.
- Store the consent flag and timestamp.
- Include an opt-out instruction in every SMS (for example, "Reply STOP to opt out").
- Honor opt-outs immediately.
- Review Tanzania's data protection and electronic-communications requirements with legal counsel.
- Register the sender ID with the relevant authority/provider as required.

### G.5 Delivery tracking

- Use provider delivery-report webhooks.
- Store provider message ID.
- Update `sms_status` on `sent`, `delivered`, `failed`, and `rejected`.
- Do not retry indefinitely; cap attempts.
- Log provider error codes for admin review.

### G.6 Cost and limitations

- SMS is not free. Both providers require prepaid credits.
- Cost depends on destination, sender ID, and volume.
- Sender ID registration may take time and may have fees.
- Delivery is not guaranteed; handsets offline or operator issues can delay messages.
- SMS content length affects cost; keep messages short.
- Confirm current per-SMS pricing directly with Beem Africa and Africa's Talking.

### G.7 Recommendation

Defer SMS until:

- Email notifications are stable.
- The admin dashboard exists.
- There is a clear customer need for SMS.
- The business has a provider account and sender ID.
- Consent and opt-out processes are documented.

Add the `sms_consent` field now so the database is ready, but do not send SMS yet.

---

## H. Admin Dashboard Assessment

### H.1 What exists

- No `/admin` route.
- No `/admin/inquiries` route.
- No admin API.
- No admin role.
- No middleware/proxy protection.
- No admin navigation link.
- No audit log.
- No search, filter, status update, delete, or export UI.

Current workaround: view rows in the Supabase dashboard.

### H.2 Existing authentication

The existing auth is a client-side context backed by an Express API:

- Login/register: `http://localhost:5000/api/auth/...`
- Google OAuth: `http://localhost:4000/api/auth/google`
- JWT and user stored in `localStorage`
- No server-side session verification
- No role enforcement
- No protected route wrapper

The Express backend is referenced in `README.md` but is not present in this workspace. It reportedly has JWT, Passport, and role middleware, but that cannot be verified here.

### H.3 Options

#### Option A — Reuse the Express JWT backend

Use this only if:

- The backend is deployed and maintained.
- It has a real admin role.
- It exposes a server-verifiable `/me` or token-verification endpoint.
- The frontend replaces hardcoded localhost URLs with environment variables.

Required work:

- Add `role: "admin"` to the user model and JWT.
- Add an admin authorization middleware.
- Add `/api/admin/inquiries` endpoints in Express, or verify the JWT in Next.js with the same secret.
- Replace `localStorage` trust with server-side verification for admin routes.
- Fix the Google OAuth port mismatch.

Trade-off: More moving parts and a dependency on a backend not present in this repository.

#### Option B — Supabase Auth for the admin area (recommended)

Use the already-installed `@supabase/ssr` package.

Why:

- Already a dependency.
- Free tier is sufficient.
- Server-side cookies are safer than `localStorage`.
- Role can live in `app_metadata.role` or an `admin_users` table.
- The contact data already lives in Supabase.
- No new auth framework is introduced.

Required work:

- Enable Supabase Auth email/password for admins.
- Disable public sign-up for the admin project.
- Create the admin user manually in the Supabase dashboard.
- Set `app_metadata.role = "admin"` server-side.
- Add `lib/supabase/server.ts` using `@supabase/ssr`.
- Add `proxy.ts` to protect `/admin` and `/api/admin`.
- Add `/admin/login`.
- Add server-side admin API routes.
- Use the service role only after the admin check.

Trade-off: Adds Supabase Auth wiring, but it is the cleanest self-contained option.

#### Option C — Single admin password with a signed HttpOnly cookie

Simplest possible option, but not recommended unless there is exactly one admin and no audit requirement.

Trade-offs:

- Custom crypto/session code.
- No multi-admin support.
- No audit trail.
- Easy to get wrong.

### H.4 Recommended admin architecture

```mermaid
flowchart LR
  A["Admin browser"] --> B["/admin/login"]
  B --> C["Supabase Auth"]
  C --> D["HttpOnly session cookie"]
  D --> E["proxy.ts: session + admin role"]
  E -->|not admin| F["Redirect / 403"]
  E -->|admin| G["/admin/inquiries"]
  G --> H["/api/admin/inquiries"]
  H --> I["Verify admin session"]
  I --> J["Supabase service role"]
  J --> K[("contact_submissions")]
```

Recommended routes:

- `app/admin/login/page.tsx`
- `app/admin/inquiries/page.tsx`
- `app/admin/inquiries/[id]/page.tsx`
- `app/api/admin/inquiries/route.ts`
- `app/api/admin/inquiries/[id]/route.ts`
- `proxy.ts`

Recommended API behavior:

- `GET /api/admin/inquiries` — paginated list, search, filters.
- `GET /api/admin/inquiries/[id]` — single inquiry.
- `PATCH /api/admin/inquiries/[id]` — update status.
- `DELETE /api/admin/inquiries/[id]` — soft delete or hard delete with confirmation.
- `POST /api/admin/inquiries/[id]/resend` — resend business/customer email.

Recommended dashboard features:

- Secure login.
- List with pagination.
- Search by name, email, or phone.
- Filter by project type, status, and date range.
- Detail view with all fields.
- Status update.
- Delete/archive with confirmation.
- Email and WhatsApp quick actions.
- Notification status and resend action.
- CSV export (optional).
- Audit log (optional but recommended).

### H.5 Security requirements

- Admin routes must be protected server-side, not only in the UI.
- Use HttpOnly, Secure, SameSite cookies.
- Verify the admin role on every API request.
- Never expose the service role key to the browser.
- Use CSRF protection for state-changing requests.
- Rate-limit login attempts.
- Enable MFA for admins if available.
- Disable public sign-up for the admin auth project.
- Log admin actions (status changes, deletes, exports).
- Use soft delete where possible.
- Do not render customer messages with `dangerouslySetInnerHTML`.
- Do not expose customer data through public API endpoints.

### H.6 Decision needed

Choose one:

1. **Reuse Express JWT** — only if the backend is deployed and can be extended with an admin role and server-side verification.
2. **Supabase Auth** — recommended if you want a self-contained Next.js + Supabase solution.
3. **Single admin password** — only for a minimal single-admin setup.

---

## I. Security Assessment

### I.1 Risk register

| Risk | Severity | Evidence | Recommendation |
|---|---|---|---|
| Empty env crashes route | Critical | Verified HTTP 500, `supabaseUrl is required.` | Lazy init + env validation + controlled 503. |
| Wrong table / no schema | Critical | `from("messages")`; no migrations | Create `contact_submissions`; migrate. |
| Missing server validation | High | Only presence + email regex | Zod schema with types, lengths, enums. |
| Resend errors ignored | High | `await send()` without `{ error }` check | Check `{ data, error }`; record failure. |
| HTML injection in email | High | Raw interpolation into HTML | Escape all values; encode `mailto:`. |
| No spam protection | High | No rate limit/CAPTCHA/honeypot | Turnstile + rate limit + honeypot. |
| No duplicate protection | High | No idempotency key | `submission_id` unique constraint. |
| No admin auth | High | No admin route/proxy/API | Supabase Auth or fixed Express JWT. |
| Unsafe existing auth | High | localStorage, URL token, localhost | Do not reuse as-is; fix or use Supabase Auth. |
| Email awaited without timeout | Medium | `await resend.emails.send` | `after()` or timeout + retry. |
| Frontend technical errors | Medium | `res.json()` without `res.ok` | Check `res.ok`; friendly errors. |
| No body size limit | Medium | No explicit limit | Reject oversized bodies. |
| Invalid JSON returns 500 | Medium | Outer catch only | Return 400 for parse errors. |
| Whitespace-only values | Medium | `!name` passes `"   "` | Trim before validation. |
| No message minimum | Medium | Only `!message.trim()` | Enforce 10+ characters. |
| No phone validation | Medium | `type="tel"` only | Normalize + `+255` regex. |
| Privacy policy gaps | Medium | Generic policy | Add processors, retention, rights, SMS. |
| No retention policy | Medium | No cleanup | Define 24-month retention and deletion. |
| No security headers | Low | `next.config.ts` only images | Add CSP/HSTS/referrer headers. |
| Accessibility gaps | Low | Span labels, no form/ids | Add labels, IDs, aria, focus management. |
| Documentation mismatch | Low | README vs code | Align docs and `.env.example`. |

### I.2 Verified protections already in place

- Service role key is not `NEXT_PUBLIC_`.
- `.env` is gitignored.
- No hardcoded secrets found.
- Supabase query builder parameterizes values; classic SQL injection risk is low.
- React escapes rendered text in the public UI.
- Database insert occurs before the success screen.
- Email failure does not delete the database row.

### I.3 SQL injection

Low risk in the current code because Supabase's query builder parameterizes values. Preserve this by:

- Never concatenating raw SQL with user input.
- Using `.eq`, `.ilike`, `.gte`, `.lte`, `.order`, `.range` in admin queries.
- Avoiding raw `rpc`/SQL with unsanitized input.
- Escaping `%` and `_` in admin search if wildcard behavior is not desired.

### I.4 Cross-site scripting

Public UI:

- React escapes text.
- Do not introduce `dangerouslySetInnerHTML`.

Email:

- Escape all interpolated values.
- Encode `mailto:` attributes.
- Reject CR/LF in subject fields.

Admin:

- Render messages as plain text.
- If rich text is ever needed, sanitize with a vetted library.

### I.5 Rate limiting and spam

Recommended layered approach:

1. Cloudflare Turnstile (free) on the form.
2. Honeypot field hidden from users.
3. Server-side IP + email rate limit.
4. `submission_id` unique constraint.
5. Optional time-trap (reject submissions faster than 2 seconds).

For serverless rate limiting, use a shared store such as Upstash Redis free tier. Do not use in-memory counters; they reset across invocations.

### I.6 Environment and secret exposure

- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Keep `RESEND_API_KEY` server-only.
- Keep `RESEND_FROM_EMAIL` and `RESEND_TO_EMAIL` server-only.
- Keep CAPTCHA secret and SMS provider secrets server-only.
- Never log secrets or full environment objects.
- Never return stack traces to clients.
- Add `.env.example` with placeholders only.
- Confirm `.env` remains gitignored.

### I.7 Personal data protection

Data collected:

- Name
- Email
- Phone
- Project type
- Budget
- Message
- SMS consent (future)
- Submission timestamp

Recommendations:

- Collect only what is needed.
- State the purpose in the privacy policy.
- Define retention and deletion.
- Restrict admin access.
- Encrypt in transit (HTTPS).
- Avoid logging message content.
- Hash IP addresses if used for abuse prevention.
- Provide a contact method for data requests.
- Review Tanzania's data protection requirements with legal counsel.

---

## J. Recommended Architecture

### J.1 Target architecture

```mermaid
flowchart LR
  subgraph Public["Public contact flow"]
    A["Browser /contact"] --> B["POST /api/contact"]
    B --> C["Zod validation"]
    C --> D["Turnstile + rate limit + honeypot"]
    D -->|invalid| D1["400 JSON error"]
    D -->|valid| E[("Supabase contact_submissions")]
    E -->|insert error| E1["503 JSON error"]
    E -->|saved| F["Notification dispatcher"]
    F --> G["Resend business email"]
    F --> H["Resend customer confirmation"]
    G --> I["Update notification status"]
    H --> I
    I --> J["200 JSON success"]
  end

  subgraph Admin["Admin flow"]
    K["Admin /admin/login"] --> L["Supabase Auth"]
    L --> M["HttpOnly session cookie"]
    M --> N["proxy.ts: admin role check"]
    N -->|not admin| N1["Redirect / 403"]
    N -->|admin| O["/admin/inquiries"]
    O --> P["/api/admin/inquiries"]
    P --> Q["Verify admin session"]
    Q --> R["Supabase service role"]
    R --> E
  end

  subgraph Future["Future SMS"]
    S["sms_consent + normalized phone"] --> T["Beem/Africa's Talking adapter"]
    T --> U["SMS delivery webhook"]
    U --> E
  end
```

### J.2 Design principles

- **Database first:** save the inquiry before sending notifications.
- **Server-side trust:** validate and authorize on the server.
- **Single source of truth:** `contact_submissions` is the canonical record.
- **No secrets in the browser:** service role and provider keys stay server-only.
- **Graceful degradation:** email/SMS failure must not lose the inquiry.
- **Simple reliability:** record notification status and allow admin resend; add a queue only if volume demands it.
- **Zero-cost first:** Supabase Free + Resend Free + Turnstile Free + optional Upstash Free; defer paid SMS.
- **No overengineering:** no Prisma, no separate worker service, no microservices, no paid Supabase Pro for this volume.

### J.3 Recommended module layout

```text
lib/
  env.ts                     # server-only env validation
  supabase/
    server.ts                # service-role client factory
    admin.ts                 # admin-auth server client
  contact/
    schema.ts                # Zod validation
    normalize.ts             # trim/lowercase/phone normalization
    insert.ts                # DB insert + idempotency
  email/
    send.ts                  # Resend wrapper + error checking
    escape.ts                # HTML escaping
    templates/
      business.ts
      customer.ts
  sms/
    provider.ts              # future interface
    beem.ts                  # future adapter
    africastalking.ts        # future adapter
  auth/
    admin.ts                 # role checks
```

This is a recommendation, not a requirement. The current single route can be refactored incrementally.

---

## K. Implementation Roadmap

### Phase 1 — Fix and establish database connectivity

**Objective:** Eliminate the module-load crash and make configuration failures controlled.

**Files affected:**

- `app/api/contact/route.ts`
- new `lib/env.ts`
- new `.env.example`
- `README.md`

**Technical implementation:**

- Validate required server env vars at request time, not module load.
- Create Supabase and Resend clients lazily inside the handler or via cached factory functions.
- Return `503 { success: false, error: "Contact service is not configured" }` when env is missing.
- Do not expose stack traces.
- Add `.env.example` with placeholders.
- Document the exact sender format and required Supabase values.
- Add `import "server-only"` to server modules if desired.

**Testing requirements:**

- Unset env → 503 JSON, no stack trace.
- Set placeholder env → route reaches validation logic.
- Build and typecheck pass.
- No secret appears in client bundles.

**Acceptance criteria:**

- No module-load throw with missing env.
- Controlled JSON error.
- `.env.example` exists.
- Documentation matches actual variables.

---

### Phase 2 — Create `contact_submissions` and configure security

**Objective:** Establish the canonical table, constraints, indexes, timestamps, and RLS.

**Files affected:**

- new `supabase/migrations/<timestamp>_contact_submissions.sql` (or SQL editor file)
- `README.md`

**Technical implementation:**

- Inspect and back up `messages`.
- Create `contact_submissions` using the schema in Section E.
- Add indexes and `updated_at` trigger.
- Enable RLS and revoke anon/authenticated access.
- Backfill existing rows if any.
- Keep `messages` read-only during verification.

**Testing requirements:**

- Apply migration on a test Supabase project.
- Verify constraints reject invalid data.
- Verify `updated_at` changes.
- Verify anon/authenticated cannot read/write.
- Verify service role can insert/read.
- Verify indexes exist.

**Acceptance criteria:**

- Table exists with correct columns.
- RLS enabled.
- No public access.
- Existing data preserved.
- Migration is committed.

---

### Phase 3 — Implement reliable server-side validation and insertion

**Objective:** Validate every field server-side, normalize data, and prevent duplicates.

**Files affected:**

- new `lib/contact/schema.ts`
- new `lib/contact/normalize.ts`
- `app/api/contact/route.ts`
- `app/contact/page.tsx`

**Technical implementation:**

- Add `zod` as a direct dependency.
- Define schema:
  - `full_name`: string, trim, 2–120.
  - `email`: string, trim, lowercase, valid email, max 254.
  - `phone`: optional, normalized to `+255...`, max 20.
  - `project_type`: enum `website | app | graphics`.
  - `budget`: enum of the four allowed ranges.
  - `message`: string, trim, 10–1000.
  - `sms_consent`: boolean, default false.
  - `submission_id`: UUID.
- Reject invalid JSON with 400.
- Reject oversized bodies.
- Insert into `contact_submissions` with `.select().single()`.
- Use `submission_id` unique constraint for idempotency.
- Return `201 { success: true, id, reference }`.
- Map database errors to generic 503/500 responses.
- Frontend: send `submission_id`, check `res.ok`, handle non-JSON, add timeout, prevent double submit, disable navigation while loading.

**Testing requirements:**

- Valid payload succeeds.
- Missing fields fail.
- Wrong types fail.
- Whitespace-only values fail.
- Invalid email/phone/enum fail.
- Oversized payload fails.
- Duplicate `submission_id` does not create a second row.
- DB failure does not show success.
- Frontend shows friendly errors.

**Acceptance criteria:**

- No invalid data reaches the database.
- Duplicate retries are idempotent.
- DB failure never shows the success screen.
- Frontend handles non-JSON errors gracefully.

---

### Phase 4 — Integrate Resend business notifications

**Objective:** Send a reliable, safe business notification after the database save.

**Files affected:**

- new `lib/email/send.ts`
- new `lib/email/escape.ts`
- new `lib/email/templates/business.ts`
- `app/api/contact/route.ts`

**Technical implementation:**

- Check `{ data, error }` from Resend.
- Escape all user values.
- Include submission date/time and reference ID.
- Add plain-text version.
- Add idempotency key.
- Record `business_notified_at`, `notification_attempts`, `last_notification_error`.
- Retry once or twice for transient failures.
- Do not fail the HTTP response if email fails.
- Use `after()` or a bounded await.

**Testing requirements:**

- Mock Resend success and error.
- Verify HTML escaping.
- Verify date and reference.
- Verify DB row remains on email failure.
- Verify retry behavior.
- Verify no success-before-DB path.

**Acceptance criteria:**

- Business email received for valid submissions.
- Failures recorded and visible to admin.
- No HTML injection.
- Submission remains saved if email fails.

---

### Phase 5 — Integrate customer confirmation emails

**Objective:** Send a professional confirmation to the customer without affecting the submission result.

**Files affected:**

- new `lib/email/templates/customer.ts`
- `lib/email/send.ts`
- `app/api/contact/route.ts`

**Technical implementation:**

- Send after the database save.
- Use `Promise.allSettled` with the business email.
- Check `{ error }`.
- Record `customer_confirmed_at`.
- Use `replyTo` = business inbox/support.
- Include reference, summary, response time, contact details, and privacy link.
- Do not fail the request if the customer email is invalid or delivery fails.

**Testing requirements:**

- Confirmation received for valid email.
- Invalid customer email does not fail submission.
- Business email still sends if confirmation fails.
- Status fields update correctly.

**Acceptance criteria:**

- Customer receives confirmation.
- Submission and business notification are unaffected by confirmation failure.
- No duplicate confirmation on retry.

---

### Phase 6 — Test the complete contact workflow

**Objective:** Verify the full flow against real infrastructure.

**Files affected:**

- new test files
- `README.md`

**Technical implementation:**

- Use a Supabase test project and Resend test domain.
- Test at 375px, 768px, and 1280px.
- Test success, validation failure, DB failure, email failure, duplicate submit, and rate limit.
- Verify DB row, business email, customer email, and status fields.

**Testing requirements:**

- End-to-end Playwright test.
- API integration tests.
- Manual mobile/desktop checks.
- Email rendering checks.
- Database constraint checks.

**Acceptance criteria:**

- All paths pass.
- No horizontal scroll or clipped form controls.
- No success screen before DB confirmation.
- No duplicate records on retry.
- Emails arrive and render correctly.

---

### Phase 7 — Build secure admin authentication and inquiry management

**Objective:** Give MatemboTech a secure way to manage inquiries.

**Files affected:**

- new `proxy.ts`
- new `app/admin/login/page.tsx`
- new `app/admin/inquiries/page.tsx`
- new `app/admin/inquiries/[id]/page.tsx`
- new `app/api/admin/inquiries/route.ts`
- new `app/api/admin/inquiries/[id]/route.ts`
- new `lib/supabase/server.ts`
- new `lib/supabase/admin.ts`
- new `lib/auth/admin.ts`

**Technical implementation:**

- Use Supabase Auth (recommended) or a fixed Express JWT.
- Protect `/admin` and `/api/admin` server-side.
- Verify admin role on every request.
- Use service role only after authorization.
- Implement pagination, search, filters, status updates, soft delete, and resend.
- Add audit logging.
- Add email/WhatsApp quick actions.

**Testing requirements:**

- Unauthenticated user redirected.
- Non-admin gets 403.
- Admin can list, search, filter, view, update, and delete.
- RLS blocks direct anon access.
- CSRF/session expiry tested.
- No service role in client bundle.

**Acceptance criteria:**

- Only admins can access inquiries.
- Customer data is never exposed publicly.
- All dashboard actions work.
- Audit trail exists.

---

### Phase 8 — Integrate optional SMS notifications

**Objective:** Add SMS only if the business needs it.

**Files affected:**

- new `lib/sms/provider.ts`
- new `lib/sms/beem.ts`
- new `lib/sms/africastalking.ts`
- new `app/api/webhooks/sms/route.ts`
- `app/contact/page.tsx`
- `contact_submissions` schema

**Technical implementation:**

- Add consent checkbox.
- Normalize `+255` phone numbers.
- Send only when consent is true and phone is valid.
- Store provider message ID and status.
- Handle delivery webhooks.
- Cap retries.
- Do not fail submission if SMS fails.

**Testing requirements:**

- Consent false → no SMS.
- Invalid phone → validation error or no SMS.
- Provider success/failure.
- Delivery webhook updates status.
- Opt-out honored.

**Acceptance criteria:**

- SMS is optional.
- No submission failure on SMS failure.
- Costs controlled.
- Consent recorded.

---

### Phase 9 — Final security and production-readiness testing

**Objective:** Confirm the system is safe and operable.

**Files affected:**

- all relevant files
- `next.config.ts`
- privacy policy
- `README.md`

**Technical implementation:**

- Add security headers.
- Add rate limiting and Turnstile.
- Add monitoring/logging.
- Define retention and backup.
- Update privacy policy.
- Run secret scan.
- Run load/spam tests.
- Document incident response.

**Testing requirements:**

- OWASP-style checks.
- Rate-limit and CAPTCHA tests.
- Header checks.
- Retention/delete tests.
- Backup/restore test.
- Production smoke test.

**Acceptance criteria:**

- Security checklist complete.
- Privacy policy accurate.
- Monitoring and retention in place.
- Production deployment verified.

---

## L. Environment Variables

### L.1 Current variables

| Variable | Purpose | Exposure | Required now | Notes |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Public | Yes | Public prefix is not strictly necessary; only the server uses it. Could rename to `SUPABASE_URL` later. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase access | **Server-only** | Yes | Never expose to browser. Bypasses RLS. |
| `RESEND_API_KEY` | Resend API authentication | **Server-only** | Yes | Never expose to browser. |
| `RESEND_FROM_EMAIL` | Verified sender address | **Server-only** | Yes | Must be on a verified domain. |
| `RESEND_TO_EMAIL` | Business notification recipient | **Server-only** | Yes | Use a monitored business inbox. |

### L.2 Recommended future variables

| Variable | Purpose | Exposure | When |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Auth browser/server client | Public | Phase 7 |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for auth redirects/emails | Public | Phase 7 |
| `TURNSTILE_SECRET_KEY` | Server-side CAPTCHA verification | **Server-only** | Phase 3/9 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Client CAPTCHA widget | Public | Phase 3/9 |
| `UPSTASH_REDIS_REST_URL` | Rate-limit store | **Server-only** | Phase 3/9 |
| `UPSTASH_REDIS_REST_TOKEN` | Rate-limit store auth | **Server-only** | Phase 3/9 |
| `RESEND_WEBHOOK_SECRET` | Verify Resend webhooks | **Server-only** | Phase 4/9 |
| `BEEM_API_KEY` | Beem Africa SMS | **Server-only** | Phase 8 |
| `BEEM_SECRET_KEY` | Beem Africa SMS | **Server-only** | Phase 8 |
| `BEEM_SENDER_ID` | Beem sender ID | **Server-only** | Phase 8 |
| `AFRICASTALKING_USERNAME` | Africa's Talking username | **Server-only** | Phase 8 |
| `AFRICASTALKING_API_KEY` | Africa's Talking API key | **Server-only** | Phase 8 |
| `AFRICASTALKING_SENDER_ID` | Africa's Talking sender ID | **Server-only** | Phase 8 |
| `SMS_WEBHOOK_SECRET` | Verify SMS delivery callbacks | **Server-only** | Phase 8 |
| `CONTACT_RETENTION_DAYS` | Retention policy | **Server-only** | Phase 9 |

### L.3 Current configuration notes

- `.env` exists and contains five keys, all empty.
- `.env.example` does not exist.
- `README.md` lists a sixth key, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which the code does not use.
- Never commit `.env`.
- Use placeholder values only in `.env.example`.
- Restart the dev server after changing environment variables.

---

## M. Dependencies

### M.1 Existing relevant dependencies

| Package | Version | Role | Notes |
|---|---|---|---|
| `next` | `16.1.6` | Framework | App Router. |
| `react` / `react-dom` | `19.2.3` | UI | Client contact form. |
| `typescript` | `^5` | Type safety | Strict mode. |
| `@supabase/supabase-js` | `2.105.3` | Database client | Used by contact API. |
| `@supabase/ssr` | `0.10.2` | Server auth helpers | Installed but unused; recommended for admin auth. |
| `resend` | `6.12.2` | Email | Business notification. |
| `framer-motion` | `12.38.0` | Animations | Contact step transitions. |
| `axios` | `1.13.5` | HTTP client | Used only by `AuthContext`. |
| `zod` | `4.3.6` (transitive) | Validation | Not a direct dependency; add explicitly. |
| `lucide-react` | `^0.575.0` | Icons | Contact form icons. |
| `reshaped` | `^3.9.0` | UI primitives | Navbar avatar, not contact form. |
| `@calcom/embed-react` | `^1.5.3` | Booking | Alternative contact path. |
| `tailwindcss` | `^4` | Styling | Contact page styling. |

### M.2 Additional packages genuinely needed

| Package | Why | Required? |
|---|---|---|
| `zod` | Server-side schema validation. | **Yes** — Phase 3. |
| `@upstash/ratelimit` + `@upstash/redis` | Serverless-safe rate limiting. | Recommended — Phase 3/9. |
| `@marsidev/react-turnstile` | Turnstile widget wrapper. | Optional; a plain script works. |
| `libphonenumber-js` | Robust phone parsing/normalization. | Optional; a `+255` regex is sufficient initially. |
| `@react-email/components` | Maintainable email templates. | Optional; not necessary for two templates. |
| `server-only` | Prevent accidental client imports. | Optional. |
| `vitest` + `@testing-library/react` | Unit/component tests. | Recommended — Phase 6. |
| `playwright` | End-to-end tests. | Recommended — Phase 6. |

### M.3 Packages not needed

- Prisma — Supabase client is sufficient.
- A second auth framework — use Supabase Auth or the existing Express JWT.
- A queue/worker library initially — use `after()` + DB status + admin resend.
- An SMS SDK — a small `fetch` adapter is enough.
- Supabase Pro — not justified for this volume.

---

## N. Testing Strategy

### N.1 Unit tests

- Zod schema accepts valid payloads.
- Zod schema rejects missing, wrong-type, whitespace-only, and oversized values.
- Email normalization lowercases and trims.
- Phone normalization handles `07...`, `255...`, `+255...`.
- Budget mapping is correct.
- HTML escaping handles `&`, `<`, `>`, `"`, `'`.
- Status transition rules are valid.
- Idempotency logic returns the existing record for a duplicate `submission_id`.

### N.2 Integration tests

- API route with mocked Supabase and Resend.
- DB insert success → 201/200 success.
- DB insert failure → 503/500, no success.
- Resend success → notification status updated.
- Resend `{ error }` → failure recorded, submission still saved.
- Duplicate `submission_id` → no second row.
- Invalid JSON → 400.
- Oversized body → 413.
- Rate limit exceeded → 429.
- Turnstile failure → 400/403.
- Honeypot filled → silent drop or 400.

### N.3 API contract tests

- Required fields.
- Optional phone.
- Enum values.
- Maximum lengths.
- Unicode and emoji.
- HTML/XSS payloads.
- CR/LF in name/subject.
- SQL-injection-like strings (should be stored safely or rejected).
- Non-JSON content type.
- Empty body.
- `null` body.
- Array body.

### N.4 Database tests

- Migration applies cleanly.
- Constraints reject invalid project type, budget, phone, message length.
- `updated_at` trigger works.
- Indexes exist.
- RLS blocks `anon` and `authenticated`.
- Service role can insert/read.
- `submission_id` uniqueness works.
- Backfill from `messages` preserves data.

### N.5 Email tests

- Business template renders all required fields.
- Customer template renders all required fields.
- Submission date is present.
- Reference ID is present.
- HTML escaping works.
- Plain-text version exists.
- Links are correct.
- Mobile rendering at 375px.
- `replyTo` is correct.
- Resend error handling works.
- No duplicate email on retry.

### N.6 Security tests

- Rate limit per IP/email.
- Turnstile verification.
- Honeypot.
- Origin check.
- Body size limit.
- Secret scan.
- Admin route protection.
- Non-admin 403.
- CSRF on state-changing admin requests.
- XSS payloads in message/name/email.
- SQL injection attempts in admin search.
- Service role key absent from client bundle.
- Error responses contain no stack traces or secrets.

### N.7 End-to-end tests

- Complete four-step submission at 375px, 768px, and 1280px.
- Validation errors at each step.
- Back/next navigation.
- Loading state and double-click prevention.
- Network failure.
- Server 500.
- Duplicate submit.
- Success screen only after DB save.
- Admin login.
- Admin list/search/filter.
- Admin detail view.
- Status update.
- Delete confirmation.
- Resend notification.
- WhatsApp/email quick actions.

### N.8 Manual production checks

- Real Supabase row created.
- Business email received.
- Customer confirmation received.
- Emails not in spam.
- Sender domain verified.
- No Google Fonts or unrelated network failures.
- Mobile form usable.
- Admin access restricted.
- Retention/delete process works.

---

## O. Final Recommendations

### O.1 Simplest reliable zero-cost architecture

Use:

- **Next.js App Router** for the contact page, API, and admin.
- **Supabase Free PostgreSQL** for `contact_submissions`.
- **Resend Free** for business and customer emails.
- **Zod** for server-side validation.
- **Cloudflare Turnstile Free** for bot protection.
- **Upstash Redis Free** for rate limiting (optional but recommended).
- **Supabase Auth** for admin authentication.
- **Vercel Hobby** for hosting, after confirming commercial-use terms.
- **Beem Africa or Africa's Talking** only when SMS is actually needed.

Do not add:

- Prisma.
- A separate worker service.
- A queue system initially.
- A second auth framework.
- Supabase Pro at this volume.
- SMS before email and admin are stable.

### O.2 Recommended implementation order

1. Fix environment/config crash.
2. Create `contact_submissions` with RLS.
3. Add Zod validation + idempotent insert.
4. Send business notification correctly.
5. Send customer confirmation.
6. Test end-to-end.
7. Build admin auth + dashboard.
8. Add SMS only if needed.
9. Final security and production readiness.

### O.3 Prioritized implementation checklist

**P0 — Must fix before any production use**

- [ ] Lazy-init Supabase/Resend clients; return controlled 503 when env missing.
- [ ] Create `.env.example`; align README.
- [ ] Create `contact_submissions` table with constraints, indexes, timestamps, RLS.
- [ ] Replace `messages` insert with `contact_submissions`.
- [ ] Add Zod server-side validation for all fields.
- [ ] Check Resend `{ data, error }`.
- [ ] Escape all email template values.
- [ ] Ensure DB save succeeds before success response.
- [ ] Add friendly frontend error handling (`res.ok`, non-JSON, timeout).
- [ ] Add rate limiting + Turnstile + honeypot.
- [ ] Add idempotency (`submission_id`).

**P1 — Required for a complete system**

- [ ] Add customer confirmation email.
- [ ] Add submission date and reference ID to emails.
- [ ] Add notification status fields and admin resend.
- [ ] Add admin authentication and `/admin/inquiries`.
- [ ] Add search, filters, status update, delete.
- [ ] Add audit logging.
- [ ] Update privacy policy and retention policy.
- [ ] Add tests (unit, integration, E2E).

**P2 — Recommended improvements**

- [ ] Add security headers.
- [ ] Add Resend delivery webhooks.
- [ ] Add CSV export.
- [ ] Add accessibility improvements.
- [ ] Add SMS consent UI.
- [ ] Add SMS provider integration.
- [ ] Add monitoring/alerts.
- [ ] Add backup/restore runbook.

### O.4 Decision points for the owner

1. **Admin auth:** Reuse the Express JWT backend, or use Supabase Auth?  
   Recommendation: Supabase Auth unless the Express backend is already deployed and can be extended safely.

2. **Existing `messages` data:** Is there production data to migrate?  
   Recommendation: inspect, back up, and backfill before switching tables.

3. **Budget storage:** Keep display labels or normalize to keys plus numeric ranges?  
   Recommendation: keep labels initially; add normalized numeric fields only if analytics is needed.

4. **SMS:** Is SMS required at launch?  
   Recommendation: no. Add consent now, integrate later.

5. **Hosting:** Is Vercel Hobby acceptable for a commercial site?  
   Recommendation: verify Vercel's commercial-use terms; use a free host that permits commercial use if needed.

### O.5 Exact first implementation task

**Phase 1 / Task 1 — Configuration safety and controlled failure**

Create `lib/env.ts` (server-only) and `.env.example`, then refactor `app/api/contact/route.ts` so that:

- Supabase and Resend clients are created lazily inside the request handler or through cached factory functions.
- Missing or invalid environment variables return:

  ```json
  { "success": false, "error": "Contact service is not configured" }
  ```

  with HTTP `503`.
- No stack trace or internal detail is returned to the client.
- The existing validation, database table, and email template are **not** changed in this task.

Verification for this task:

- With env unset, `POST /api/contact` returns `503` JSON with no stack trace.
- With valid env, the route proceeds to validation/database logic.
- `npm run build` and `npm run lint` pass.
- `.env.example` contains placeholders only.
- `README.md` matches the actual variable names.

**Do not start Phase 2 until this task is reviewed and approved.**

---

## Appendix: Quick Reference

### Current API contract

Request:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "+2557XXXXXXXX",
  "project_type": "website",
  "budget": "Tsh 150,000 – Tsh 1,000,000",
  "message": "Description of the project"
}
```

Success:

```json
{ "success": true }
```

Validation error:

```json
{ "success": false, "error": "Missing required fields" }
```

Database error:

```json
{ "success": false, "error": "Failed to save submission" }
```

Unexpected error:

```json
{ "success": false, "error": "Internal server error" }
```

### Current status values

- `new`

Only `new` is written by the API. No admin workflow exists yet.

### Proposed status values

- `new`
- `contacted`
- `in_progress`
- `completed`
- `rejected`

### Current table

- `messages`

### Target table

- `contact_submissions`

### Current email count

- 1 business notification

### Target email count

- 1 business notification
- 1 customer confirmation

### Current SMS

- None

### Target SMS

- Optional, consent-based, future.

---

**End of audit. No application code was modified. Awaiting approval before implementation.**
