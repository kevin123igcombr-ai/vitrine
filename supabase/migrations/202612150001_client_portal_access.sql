-- Vitrine client portal: isolate each customer account to its own client record.
create table if not exists public.client_portal_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  client_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  constraint client_portal_memberships_client_fk
    foreign key (organization_id, client_id)
    references public.clients(organization_id, id) on delete cascade,
  constraint client_portal_memberships_unique unique (client_id, user_id)
);
alter table public.client_portal_memberships enable row level security;
revoke all on public.client_portal_memberships from anon, public;
grant select, insert, delete on public.client_portal_memberships to authenticated;
drop policy if exists "clients can view own portal membership" on public.client_portal_memberships;
create policy "clients can view own portal membership"
on public.client_portal_memberships for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "managers can create portal memberships" on public.client_portal_memberships;
create policy "managers can create portal memberships"
on public.client_portal_memberships for insert to authenticated
with check (created_by = (select auth.uid()) and private.has_org_role(organization_id, array['owner','manager']));
drop policy if exists "managers can remove portal memberships" on public.client_portal_memberships;
create policy "managers can remove portal memberships"
on public.client_portal_memberships for delete to authenticated
using (private.has_org_role(organization_id, array['owner','manager']));
drop policy if exists "portal users can view their client record" on public.clients;
create policy "portal users can view their client record"
on public.clients for select to authenticated
using (exists (select 1 from public.client_portal_memberships m where m.client_id = clients.id and m.organization_id = clients.organization_id and m.user_id = (select auth.uid())));
drop policy if exists "portal users can view approved proposals" on public.campaign_proposals;
create policy "portal users can view approved proposals"
on public.campaign_proposals for select to authenticated
using (status = 'approved' and exists (select 1 from public.client_portal_memberships m where m.client_id = campaign_proposals.client_id and m.organization_id = campaign_proposals.organization_id and m.user_id = (select auth.uid())));
