-- Store authenticated administrator push subscriptions and deduplicate
-- inquiry notifications without changing contact_submissions.

create table public.admin_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint admin_push_subscriptions_endpoint_https
    check (
      endpoint ~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|web\.push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)(:443)?(/|[?]|$)'
    ),
  constraint admin_push_subscriptions_p256dh_not_blank
    check (char_length(btrim(p256dh)) > 0),
  constraint admin_push_subscriptions_auth_not_blank
    check (char_length(btrim(auth)) > 0),
  constraint admin_push_subscriptions_user_endpoint_unique
    unique (user_id, endpoint)
);

create table public.admin_push_notification_deliveries (
  inquiry_id uuid primary key
    references public.contact_submissions(id) on delete cascade,
  claimed_at timestamptz not null default now()
);

create or replace function public.set_admin_push_subscription_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger admin_push_subscriptions_set_updated_at
before update on public.admin_push_subscriptions
for each row
execute function public.set_admin_push_subscription_updated_at();

alter table public.admin_push_subscriptions enable row level security;
alter table public.admin_push_notification_deliveries enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on table public.admin_push_subscriptions from anon';
    execute 'revoke all on table public.admin_push_notification_deliveries from anon';
  end if;

  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on table public.admin_push_subscriptions from authenticated';
    execute 'revoke all on table public.admin_push_notification_deliveries from authenticated';
  end if;

  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant all on table public.admin_push_subscriptions to service_role';
    execute 'grant all on table public.admin_push_notification_deliveries to service_role';
  end if;
end;
$$;

revoke all on function public.set_admin_push_subscription_updated_at()
  from public;

comment on table public.admin_push_subscriptions is
  'Web Push subscriptions belonging to allowlisted MatemboTech administrators.';

comment on table public.admin_push_notification_deliveries is
  'At-most-once claims for push notifications sent for contact inquiries.';
