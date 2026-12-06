-- Migration: create contact_submissions
-- Phase 2: dedicated table for contact-form inquiries.
--
-- Apply this migration once in the Supabase SQL Editor (or with the
-- Supabase CLI). It does NOT modify or drop the existing `messages` table.

create extension if not exists pgcrypto;

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),

  full_name text not null,
  email text not null,
  phone text,
  project_type text not null,
  budget text not null,
  message text not null,

  status text not null default 'new',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint contact_submissions_full_name_not_blank
    check (char_length(btrim(full_name)) > 0),

  constraint contact_submissions_email_not_blank
    check (char_length(btrim(email)) > 0),

  constraint contact_submissions_message_not_blank
    check (char_length(btrim(message)) > 0),

  constraint contact_submissions_project_type_check
    check (project_type in ('website', 'app', 'graphics')),

  -- Must match BUDGET_OPTIONS in app/contact/page.tsx exactly,
  -- including the en dash (U+2013) in the range labels.
  constraint contact_submissions_budget_check
    check (
      budget in (
        'Under Tsh 150,000',
        'Tsh 150,000 – Tsh 1,000,000',
        'Tsh 1,000,000 – Tsh 2,000,000',
        'Tsh 2,000,000+'
      )
    ),

  constraint contact_submissions_status_check
    check (
      status in ('new', 'contacted', 'in_progress', 'completed', 'rejected')
    )
);

-- Useful lookup indexes for the future admin dashboard.
create index contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);

create index contact_submissions_status_idx
  on public.contact_submissions (status);

create index contact_submissions_email_idx
  on public.contact_submissions (email);

-- Keep updated_at accurate on every UPDATE.
create or replace function public.set_contact_submissions_updated_at()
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
execute function public.set_contact_submissions_updated_at();

-- Row Level Security ------------------------------------------------------
-- Enable RLS and create NO public policies. Anonymous and authenticated
-- users therefore cannot read, insert, update, or delete rows.
--
-- The Next.js API uses the Supabase service role key, which bypasses RLS,
-- for server-side inserts. That key must never reach the browser.
alter table public.contact_submissions enable row level security;

-- Defense in depth: remove any default table grants from the public roles.
-- Guarded so the migration also works on a plain PostgreSQL instance where
-- the Supabase-specific roles do not exist.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.contact_submissions from anon';
  end if;

  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on table public.contact_submissions from authenticated';
  end if;
end;
$$;

comment on table public.contact_submissions is
  'Customer inquiries submitted through the public contact form.';
