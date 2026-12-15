-- Vitrine hardening migration.
-- Applied to the hosted project and kept here for reproducibility.
-- Restricts role-check helpers to a private schema, simplifies membership
-- policies, adds supporting indexes, and prevents cross-organization client links.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.has_org_role(
  p_org uuid,
  p_roles text[] default array['owner','manager','analyst','viewer']
)
returns boolean
language sql stable security definer set search_path = ''
as $$
 select exists (
  select 1 from public.organization_members m
  where m.organization_id=p_org
    and m.user_id=(select auth.uid())
    and m.role=any(p_roles)
 );
$$;
revoke all on function private.has_org_role(uuid,text[]) from public,anon;
grant execute on function private.has_org_role(uuid,text[]) to authenticated;

drop policy if exists "members can view their organizations" on public.organizations;
create policy "members can view their organizations" on public.organizations for select to authenticated using (private.has_org_role(id));

drop policy if exists "members can view memberships" on public.organization_members;
drop policy if exists "owners can manage memberships" on public.organization_members;
create policy "members can view memberships" on public.organization_members for select to authenticated using (private.has_org_role(organization_id));
create policy "owners can insert memberships" on public.organization_members for insert to authenticated with check (private.has_org_role(organization_id,array['owner']));
create policy "owners can update memberships" on public.organization_members for update to authenticated using (private.has_org_role(organization_id,array['owner'])) with check (private.has_org_role(organization_id,array['owner']));
create policy "owners can delete memberships" on public.organization_members for delete to authenticated using (private.has_org_role(organization_id,array['owner']));

drop policy if exists "members can read clients" on public.clients;
create policy "members can read clients" on public.clients for select to authenticated using (private.has_org_role(organization_id));
drop policy if exists "operators can create clients" on public.clients;
create policy "operators can create clients" on public.clients for insert to authenticated with check (created_by=(select auth.uid()) and private.has_org_role(organization_id,array['owner','manager','analyst']));
drop policy if exists "operators can update clients" on public.clients;
create policy "operators can update clients" on public.clients for update to authenticated using (private.has_org_role(organization_id,array['owner','manager','analyst'])) with check (private.has_org_role(organization_id,array['owner','manager','analyst']));
drop policy if exists "owners can delete clients" on public.clients;
create policy "owners can delete clients" on public.clients for delete to authenticated using (private.has_org_role(organization_id,array['owner']));

drop policy if exists "members can read proposals" on public.campaign_proposals;
create policy "members can read proposals" on public.campaign_proposals for select to authenticated using (private.has_org_role(organization_id));
drop policy if exists "operators can create proposals" on public.campaign_proposals;
create policy "operators can create proposals" on public.campaign_proposals for insert to authenticated with check (created_by=(select auth.uid()) and status in ('draft','pending_approval') and approved_by is null and approved_at is null and private.has_org_role(organization_id,array['owner','manager','analyst']));
drop policy if exists "operators can edit unapproved proposals" on public.campaign_proposals;
create policy "operators can edit unapproved proposals" on public.campaign_proposals for update to authenticated using (status in ('draft','pending_approval') and private.has_org_role(organization_id,array['owner','manager','analyst'])) with check (status in ('draft','pending_approval') and approved_by is null and approved_at is null and private.has_org_role(organization_id,array['owner','manager','analyst']));

drop policy if exists "members can read approval events" on public.approval_events;
create policy "members can read approval events" on public.approval_events for select to authenticated using (private.has_org_role(organization_id));
drop policy if exists "members can read audit events" on public.audit_events;
create policy "members can read audit events" on public.audit_events for select to authenticated using (private.has_org_role(organization_id));

drop function public.has_org_role(uuid,text[]);

create index if not exists idx_organizations_created_by on public.organizations(created_by);
create index if not exists idx_clients_created_by on public.clients(created_by);
create index if not exists idx_proposals_client_id on public.campaign_proposals(client_id);
create index if not exists idx_proposals_created_by on public.campaign_proposals(created_by);
create index if not exists idx_proposals_approved_by on public.campaign_proposals(approved_by);
create index if not exists idx_approval_events_org_created on public.approval_events(organization_id,created_at desc);
create index if not exists idx_approval_events_actor on public.approval_events(actor_id);
create index if not exists idx_audit_events_actor on public.audit_events(actor_id);
create index if not exists idx_proposals_org_client on public.campaign_proposals(organization_id,client_id);

alter table public.clients add constraint clients_organization_id_id_key unique (organization_id,id);
alter table public.campaign_proposals drop constraint if exists campaign_proposals_client_id_fkey;
alter table public.campaign_proposals add constraint campaign_proposals_client_same_org_fkey foreign key (organization_id,client_id) references public.clients(organization_id,id) on delete restrict;

-- Approval RPC is intentionally unavailable to browser clients until a
-- server-side, adult-authorized approval workflow is implemented.
revoke all on function public.decide_campaign_proposal(uuid,text,text) from public,anon,authenticated;
grant execute on function public.decide_campaign_proposal(uuid,text,text) to service_role;
revoke all on function public.add_organization_creator_as_owner() from public,anon,authenticated;
