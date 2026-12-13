-- TaxHoss.com — Automated IRS Pub. 4557 Post-Acceptance PII / Raw XML Retention Purge
-- Scrubs encrypted_mef_xml (which holds raw SSNs/EINs for IRS transmission) after a configurable
-- retention window (default 30 days after IRS acceptance/rejection, 7 days for abandoned unpaid rows),
-- while preserving IRS Submission ID, acceptance timestamps, masked TINs, and IRC §7216 consent logs.

alter table public.filings
  add column if not exists pii_purged_at timestamptz;

create index if not exists idx_filings_pii_purge_eligible
  on public.filings (updated_at)
  where pii_purged_at is null
    and status in ('irs_accepted', 'irs_rejected', 'expired', 'authorized_unpaid');

create or replace function public.purge_expired_filing_xml(
  p_retention_days integer default 30,
  p_abandoned_unpaid_days integer default 7
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_safe_retention integer := greatest(1, least(365, coalesce(p_retention_days, 30)));
  v_safe_abandoned integer := greatest(1, least(90, coalesce(p_abandoned_unpaid_days, 7)));
  v_purged bigint := 0;
begin
  update public.filings
  set
    encrypted_mef_xml = null,
    encrypted_irs_ack = null,
    pii_purged_at = now(),
    updated_at = now()
  where pii_purged_at is null
    and (
      (
        status in ('irs_accepted', 'irs_rejected', 'expired')
        and updated_at < now() - make_interval(days => v_safe_retention)
      )
      or (
        status = 'authorized_unpaid'
        and updated_at < now() - make_interval(days => v_safe_abandoned)
      )
    );

  get diagnostics v_purged = row_count;
  return v_purged;
end;
$$;

revoke all on function public.purge_expired_filing_xml(integer, integer) from public, anon, authenticated;
grant execute on function public.purge_expired_filing_xml(integer, integer) to service_role;
