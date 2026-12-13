-- TaxHoss.com — Attribute Hosted Drafts & Filings to Authenticated B2B Platform Orgs
-- Enables automatic signed outbound webhooks (filing.paid, filing.transmitted, filing.accepted, filing.rejected).

alter table public.filing_drafts
  add column if not exists platform_org_id text references public.platform_orgs (org_id) on delete set null;

alter table public.filings
  add column if not exists platform_org_id text references public.platform_orgs (org_id) on delete set null;

create index if not exists idx_filings_platform_org_id
  on public.filings (platform_org_id)
  where platform_org_id is not null;
