-- Align the hosted client portal RLS policies and index its membership lookups.
-- Applied to Supabase as migration 20261215023006_optimize_client_portal_rls.

create index if not exists idx_client_portal_memberships_user_id
  on public.client_portal_memberships (user_id);
create index if not exists idx_client_portal_memberships_org_client
  on public.client_portal_memberships (organization_id, client_id);
create index if not exists idx_client_portal_memberships_created_by
  on public.client_portal_memberships (created_by);

drop policy if exists "members can read clients" on public.clients;
drop policy if exists "portal users can view their client record" on public.clients;
drop policy if exists "clients readable by members or assigned portal users" on public.clients;
create policy "clients readable by members or assigned portal users"
on public.clients for select to authenticated
using (
  private.has_org_role(organization_id)
  or exists (
    select 1 from public.client_portal_memberships m
    where m.organization_id = clients.organization_id
      and m.client_id = clients.id
      and m.user_id = (select auth.uid())
  )
);

drop policy if exists "members can read proposals" on public.campaign_proposals;
drop policy if exists "portal users can view approved proposals" on public.campaign_proposals;
drop policy if exists "proposals readable by members or assigned portal users" on public.campaign_proposals;
create policy "proposals readable by members or assigned portal users"
on public.campaign_proposals for select to authenticated
using (
  private.has_org_role(organization_id)
  or (
    status = 'approved'
    and exists (
      select 1 from public.client_portal_memberships m
      where m.organization_id = campaign_proposals.organization_id
        and m.client_id = campaign_proposals.client_id
        and m.user_id = (select auth.uid())
    )
  )
);
