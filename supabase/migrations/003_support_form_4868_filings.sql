-- TaxHoss.com — Extend Encrypted Draft & Filing Tables for IRS Form 4868 ($5 Individual / Single-Member LLC)
-- Non-destructive migration preserving existing Form 7004 rows and strict service_role-only RLS.

-- 1. Add form_type discriminator to filing_drafts & filings
alter table public.filing_drafts
  add column if not exists form_type text not null default '7004';

alter table public.filings
  add column if not exists form_type text not null default '7004';

-- 2. Replace form_code CHECK constraints on filing_drafts & filings to include '4868'
do $$
declare
  c_name text;
begin
  for c_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'filing_drafts'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%form_code%'
  loop
    execute format('alter table public.filing_drafts drop constraint if exists %I', c_name);
  end loop;

  for c_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'filings'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%form_code%'
  loop
    execute format('alter table public.filings drop constraint if exists %I', c_name);
  end loop;
end
$$;

alter table public.filing_drafts
  add constraint filing_drafts_form_code_check
  check (form_code in ('09', '25', '12', '4868'));

alter table public.filing_drafts
  drop constraint if exists filing_drafts_form_type_check;
alter table public.filing_drafts
  add constraint filing_drafts_form_type_check
  check (form_type in ('7004', '4868'));

alter table public.filings
  add constraint filings_form_code_check
  check (form_code in ('09', '25', '12', '4868'));

alter table public.filings
  drop constraint if exists filings_form_type_check;
alter table public.filings
  add constraint filings_form_type_check
  check (form_type in ('7004', '4868'));

-- 3. Composite index for worker queue polling by form_type & status
create index if not exists idx_filings_form_type_status_updated
  on public.filings (form_type, status, updated_at desc);
