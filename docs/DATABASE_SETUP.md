# Database Setup — Contact Submissions

This document explains how to create and verify the `contact_submissions`
table used by the MatemboTech contact form.

The migration does **not** touch the existing `messages` table.

## 1. Open the Supabase SQL Editor

1. Sign in at <https://supabase.com/dashboard>.
2. Select the MatemboTech project.
3. Open **SQL Editor** in the left sidebar.
4. Click **New query**.

## 2. Run the migration

Apply this file:

```text
supabase/migrations/20261205000000_create_contact_submissions.sql
```

Steps:

1. Open the file in this repository.
2. Copy its full contents into the Supabase SQL Editor.
3. Click **Run**.
4. Confirm the editor reports success.

If you use the Supabase CLI with a linked project, you can apply it with:

```bash
supabase db push
```

Apply the migration once. It creates the table, constraints, indexes, the
`updated_at` trigger, and the Row Level Security configuration.

## 3. Verify that the table exists

Run this query in the SQL Editor:

```sql
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'contact_submissions'
order by ordinal_position;
```

Expected columns:

| Column | Type | Nullable | Default |
|---|---|---|---|
| `id` | `uuid` | no | `gen_random_uuid()` |
| `full_name` | `text` | no | — |
| `email` | `text` | no | — |
| `phone` | `text` | yes | — |
| `project_type` | `text` | no | — |
| `budget` | `text` | no | — |
| `message` | `text` | no | — |
| `status` | `text` | no | `'new'` |
| `created_at` | `timestamptz` | no | `now()` |
| `updated_at` | `timestamptz` | no | `now()` |

You can also confirm the constraints and indexes:

```sql
select conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'public.contact_submissions'::regclass
order by conname;

select indexname
from pg_indexes
where schemaname = 'public'
  and tablename = 'contact_submissions'
order by indexname;
```

## 4. Verify that RLS is enabled

```sql
select relname, relrowsecurity, relforcerowsecurity
from pg_class
where oid = 'public.contact_submissions'::regclass;
```

`relrowsecurity` must be `true`.

Check that no public policies exist:

```sql
select policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename = 'contact_submissions';
```

Expected result: **no rows**. With RLS enabled and no policies, `anon` and
`authenticated` cannot read, insert, update, or delete rows. The migration
also revokes their table privileges as defense in depth.

## 5. How the server-side API accesses the table

`app/api/contact/route.ts`:

1. Calls `getContactEnvResult()` from `lib/env.ts` at request time.
2. Returns HTTP 503 if the Supabase URL or service role key is missing or invalid.
3. Creates a Supabase client with `NEXT_PUBLIC_SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY`.
4. Inserts into `public.contact_submissions` using the service role.
5. Schedules a best-effort Web Push notification for subscribed admins.
6. Returns `{ "success": true }` after the insert succeeds, regardless of push
   delivery.

The service role bypasses RLS, which is why it must only be used on the
server. The browser never receives this key.

The API does not send email. Admins handle customer communication manually
through WhatsApp or SMS links in the admin inbox.

## 6. Optional admin Web Push tables

If enabling push notifications, apply
`supabase/migrations/20261206000000_create_admin_push_tables.sql` after the
contact submissions migration above. It creates private subscription and
deduplication tables with RLS enabled, no public policies, and no
`anon`/`authenticated` table privileges. The server accesses these tables
with the service role only after verifying the administrator session and
allowlist. See [`ADMIN_SETUP.md`](./ADMIN_SETUP.md) for VAPID configuration
and notification controls.

## 7. Why the service role key must stay private

`SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security and can read or
modify every row in the database.

- Never prefix it with `NEXT_PUBLIC_`.
- Never import `lib/env.ts` from a client component.
- Never log it or return it in an API response.
- Keep it in `.env` locally and in the hosting provider's server-side
  environment settings.
- Rotate it immediately if it is ever exposed.

`NEXT_PUBLIC_SUPABASE_URL` is public by design; it is only the project URL.

## 8. Environment variables

See `.env.example` for placeholders:

```text
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

No real credentials belong in this document or in version control.
