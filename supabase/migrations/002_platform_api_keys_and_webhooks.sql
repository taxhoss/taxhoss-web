-- TaxHoss.com — B2B Platform API Keys, Prepaid Credit Ledger & Signed Webhooks
-- Enforces Row Level Security (service_role only), SHA-256 key hashing (zero plaintext keys),
-- and atomic row-locked prepaid credit deductions.

-- 1. B2B accounting / AI platform organizations
create table if not exists public.platform_orgs (
  id bigint generated always as identity primary key,
  org_id text not null unique,
  name text not null,
  billing_email text not null,
  credit_balance_usd numeric(12, 2) not null default 0.00 check (credit_balance_usd >= 0),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.platform_orgs enable row level security;
alter table public.platform_orgs force row level security;

-- 2. Scoped Bearer API keys (th_test_... / th_live_...) — stores SHA-256 hash ONLY
create table if not exists public.platform_api_keys (
  id bigint generated always as identity primary key,
  org_id text not null references public.platform_orgs (org_id) on delete cascade,
  key_prefix text not null,
  key_hash text not null unique,
  env text not null check (env in ('test', 'live')),
  label text,
  scopes text[] not null default array['7004:write', '4868:write', 'status:read'],
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_platform_api_keys_org_id
  on public.platform_api_keys (org_id);

alter table public.platform_api_keys enable row level security;
alter table public.platform_api_keys force row level security;

-- 3. Append-only prepaid credit ledger (idempotent per filing/top-up)
create table if not exists public.credit_ledger (
  id bigint generated always as identity primary key,
  org_id text not null references public.platform_orgs (org_id) on delete restrict,
  entry_type text not null check (
    entry_type in ('topup', 'filing_deduction', 'rejection_refund', 'adjustment')
  ),
  delta_usd numeric(12, 2) not null,
  balance_after_usd numeric(12, 2) not null check (balance_after_usd >= 0),
  filing_id text,
  stripe_payment_intent_id text,
  idempotency_key text not null unique,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_ledger_org_created
  on public.credit_ledger (org_id, created_at desc);

alter table public.credit_ledger enable row level security;
alter table public.credit_ledger force row level security;

-- 4. Platform webhook endpoints & delivery audit log
create table if not exists public.platform_webhooks (
  id bigint generated always as identity primary key,
  webhook_id text not null unique,
  org_id text not null references public.platform_orgs (org_id) on delete cascade,
  target_url text not null,
  encrypted_signing_secret bytea not null,
  events text[] not null default array['filing.accepted', 'filing.rejected'],
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_platform_webhooks_org_active
  on public.platform_webhooks (org_id)
  where active = true;

alter table public.platform_webhooks enable row level security;
alter table public.platform_webhooks force row level security;

create table if not exists public.webhook_deliveries (
  id bigint generated always as identity primary key,
  delivery_id text not null unique,
  webhook_id text not null references public.platform_webhooks (webhook_id) on delete cascade,
  filing_id text,
  event_type text not null,
  http_status smallint,
  delivered boolean not null default false,
  error_message text,
  attempted_at timestamptz not null default now()
);

create index if not exists idx_webhook_deliveries_webhook_attempted
  on public.webhook_deliveries (webhook_id, attempted_at desc);

alter table public.webhook_deliveries enable row level security;
alter table public.webhook_deliveries force row level security;

-- 5. Atomic row-locked prepaid credit deduction (service_role only — prevents overdraft & double-charge)
create or replace function public.deduct_platform_credit(
  p_org_id text,
  p_amount_usd numeric(12, 2),
  p_filing_id text,
  p_idempotency_key text
)
returns table (ok boolean, balance_after_usd numeric(12, 2), reason text)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_existing numeric(12, 2);
  v_current numeric(12, 2);
  v_next numeric(12, 2);
begin
  if p_amount_usd <= 0 then
    return query select false, 0.00::numeric(12, 2), 'INVALID_AMOUNT';
    return;
  end if;

  -- Idempotency check
  select cl.balance_after_usd into v_existing
  from public.credit_ledger cl
  where cl.idempotency_key = p_idempotency_key;

  if found then
    return query select true, v_existing, 'IDEMPOTENT_REPLAY';
    return;
  end if;

  -- Lock organization row
  select po.credit_balance_usd into v_current
  from public.platform_orgs po
  where po.org_id = p_org_id and po.status = 'active'
  for update;

  if not found then
    return query select false, 0.00::numeric(12, 2), 'ORG_NOT_FOUND_OR_SUSPENDED';
    return;
  end if;

  if v_current < p_amount_usd then
    return query select false, v_current, 'INSUFFICIENT_CREDITS';
    return;
  end if;

  v_next := v_current - p_amount_usd;

  update public.platform_orgs
  set credit_balance_usd = v_next, updated_at = now()
  where org_id = p_org_id;

  insert into public.credit_ledger (
    org_id, entry_type, delta_usd, balance_after_usd, filing_id, idempotency_key, note
  ) values (
    p_org_id, 'filing_deduction', -p_amount_usd, v_next, p_filing_id, p_idempotency_key, 'Form extension transmission credit deduction'
  );

  return query select true, v_next, 'DEDUCTED';
end;
$$;

revoke all on function public.deduct_platform_credit(text, numeric, text, text) from public, anon, authenticated;
grant execute on function public.deduct_platform_credit(text, numeric, text, text) to service_role;
