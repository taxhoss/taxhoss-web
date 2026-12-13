-- TaxHoss.com — Tighten public.rls_auto_enable() EXECUTE privileges and add covering FK index
-- Resolves Supabase security advisor lints 0028 & 0029 and performance lint 0001.

-- 1. Revoke public/anon/authenticated EXECUTE on the SECURITY DEFINER event trigger function
do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'rls_auto_enable'
      and pg_get_function_identity_arguments(p.oid) = ''
  ) then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;

-- 2. Add covering index for public.filing_drafts(platform_org_id) foreign key
create index if not exists idx_filing_drafts_platform_org_id
  on public.filing_drafts (platform_org_id);
