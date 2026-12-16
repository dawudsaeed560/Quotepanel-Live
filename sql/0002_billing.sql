-- QuotePanel billing (M0)
-- Run in Supabase SQL Editor on project cgmaxcbbrhgtzicrliam.
-- Safe to re-run: every statement is idempotent.

create table if not exists public.billing (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  stripe_price_id text,
  status text not null default 'trialing',
  trial_ends_at timestamptz not null default (now() + interval '14 days'),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Owners may read their own billing row. Only the service role (server code) writes it.
alter table public.billing enable row level security;

drop policy if exists "billing_select_own" on public.billing;
create policy "billing_select_own" on public.billing
  for select to authenticated
  using (auth.uid() = user_id);

revoke all on table public.billing from anon;
revoke all on table public.billing from authenticated;
grant select on table public.billing to authenticated;
grant all on table public.billing to service_role;

-- Every new account gets a 14-day free trial, no card required.
create or replace function public.start_billing_trial()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.billing (user_id, status, trial_ends_at)
  values (new.id, 'trialing', now() + interval '14 days')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_billing on auth.users;
create trigger on_auth_user_created_billing
  after insert on auth.users
  for each row execute function public.start_billing_trial();

revoke execute on function public.start_billing_trial() from public, anon, authenticated;

-- Existing accounts: start their trial from the day billing goes live rather
-- than instantly expiring them.
insert into public.billing (user_id, status, trial_ends_at)
select id, 'trialing', now() + interval '14 days'
from auth.users
on conflict (user_id) do nothing;
