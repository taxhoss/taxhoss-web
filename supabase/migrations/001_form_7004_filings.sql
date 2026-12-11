-- TaxHoss.com — Form 7004 Encrypted Draft, Filing & IRC §7216 Consent Schema
-- Designed for IRS Pub. 4557 taxpayer data isolation and 30-minute unpaid draft TTLs.
-- All tables enforce Row Level Security with no anon/authenticated policies (service_role only).

-- 1. Ephemeral 30-minute hosted review drafts (/7004/<token>)
create table if not exists public.filing_drafts (
  id bigint generated always as identity primary key,
  filing_id text not null unique,
  token_hash text not null unique, -- SHA-256 hex of high-entropy URL token
  mode text not null check (mode in ('sandbox', 'production')),
  source_channel text not null check (
    source_channel in ('pdf_acroform', 'pdf_text', 'json', 'manual', 'api', 'mcp')
  ),
  encrypted_payload bytea not null, -- AES-256-GCM ciphertext of validated Form 7004 JSON
  encryption_key_version text not null default 'v1',
  form_code text not null check (form_code in ('09', '25', '12')),
  tax_year smallint not null check (tax_year between 2024 and 2035),
  price_usd numeric(10, 2) not null default 9.00 check (price_usd >= 0),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_filing_drafts_unconsumed_expires
  on public.filing_drafts (expires_at)
  where consumed_at is null;

alter table public.filing_drafts enable row level security;
alter table public.filing_drafts force row level security;

-- 2. Authorized Form 7004 filings & IRS MeF transmission state machine
create table if not exists public.filings (
  id bigint generated always as identity primary key,
  filing_id text not null unique,
  mode text not null check (mode in ('sandbox', 'production')),
  status text not null check (
    status in (
      'pending_review',
      'authorized_unpaid',
      'paid_queued',
      'transmitted_to_irs',
      'irs_accepted',
      'irs_rejected',
      'expired'
    )
  ),
  form_code text not null check (form_code in ('09', '25', '12')),
  tax_year smallint not null check (tax_year between 2024 and 2035),
  derived_name_control text not null,
  original_due_date date,
  extended_due_date date,
  encrypted_filing_payload bytea not null, -- AES-256-GCM encrypted Form 7004 record
  encrypted_mef_xml bytea, -- Generated IRS MeF Form 7004 XML archive
  encrypted_irs_ack bytea, -- Raw IRS MeF acknowledgement XML archive
  irs_submission_id text unique, -- 20-digit IRS MeF Submission ID
  irs_rejection_errors jsonb not null default '[]'::jsonb,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_filings_status_updated
  on public.filings (status, updated_at desc);

alter table public.filings enable row level security;
alter table public.filings force row level security;

-- 3. Immutable IRC §7216 consent & IRC §7701(a)(36) self-file attestation audit log
create table if not exists public.consent_audit_logs (
  id bigint generated always as identity primary key,
  authorization_id text not null unique,
  filing_id text not null references public.filings (filing_id) on delete restrict,
  consent_version text not null,
  signer_name text not null,
  accuracy_attested boolean not null check (accuracy_attested = true),
  irc_7216_consent boolean not null check (irc_7216_consent = true),
  extension_scope_acknowledged boolean not null check (extension_scope_acknowledged = true),
  ip_hash text, -- Salted SHA-256 hash of requester IP (anti-fraud telemetry without raw IP retention)
  user_agent text,
  consented_at timestamptz not null default now()
);

create index if not exists idx_consent_audit_logs_filing_id
  on public.consent_audit_logs (filing_id);

alter table public.consent_audit_logs enable row level security;
alter table public.consent_audit_logs force row level security;

-- 4. Flat-fee payment records (Stripe Checkout / Apple Pay — never card PANs)
create table if not exists public.filing_payments (
  id bigint generated always as identity primary key,
  filing_id text not null references public.filings (filing_id) on delete restrict,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  amount_usd numeric(10, 2) not null check (amount_usd >= 0),
  currency text not null default 'usd',
  payment_status text not null check (
    payment_status in ('pending', 'succeeded', 'failed', 'refunded')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_filing_payments_filing_id
  on public.filing_payments (filing_id);

alter table public.filing_payments enable row level security;
alter table public.filing_payments force row level security;

-- 5. Helper function to purge expired unpaid drafts (service_role / pg_cron only)
create or replace function public.purge_expired_filing_drafts()
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  deleted_count bigint;
begin
  delete from public.filing_drafts
  where consumed_at is null
    and expires_at < now();
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_expired_filing_drafts() from public, anon, authenticated;
grant execute on function public.purge_expired_filing_drafts() to service_role;
