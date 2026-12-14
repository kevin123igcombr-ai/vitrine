-- Vitrine Ads: initial secure data model for Supabase/Postgres.
-- This migration stores proposals and approvals only. It does NOT publish ads,
-- call Meta/Google APIs, or move money.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 140),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','manager','analyst','viewer')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_name text not null check (char_length(trim(company_name)) between 2 and 160),
  industry text,
  company_size text check (company_size is null or company_size in ('mei','micro','small','medium','large')),
  stage text not null default 'diagnosis' check (stage in ('diagnosis','planning','active','paused','closed')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_proposals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  title text not null check (char_length(trim(title)) between 3 and 180),
  platform text not null check (platform in ('meta_ads','google_ads','youtube')),
  objective text not null check (objective in ('awareness','traffic','leads','sales','engagement')),
  proposed_monthly_budget numeric(12,2) not null check (proposed_monthly_budget > 0),
  status text not null default 'draft' check (status in ('draft','pending_approval','approved','rejected','withdrawn')),
  rationale text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_by uuid references auth.users(id) on delete restrict,
  approved_at timestamptz,
  constraint approved_fields_consistent check (
    (status = 'approved' and approved_by is not null and approved_at is not null)
    or (status <> 'approved' and approved_by is null and approved_at is null)
  )
);

create table if not exists public.approval_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  proposal_id uuid not null references public.campaign_proposals(id) on delete cascade,
  actor_id uuid not null references auth.users(id) on delete restrict,
  decision text not null check (decision in ('approved','rejected')),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_members_user on public.organization_members(user_id);
create index if not exists idx_clients_org on public.clients(organization_id);
create index if not exists idx_proposals_org_status on public.campaign_proposals(organization_id,status);
create index if not exists idx_approval_events_proposal on public.approval_events(proposal_id,created_at desc);
create index if not exists idx_audit_org_created on public.audit_events(organization_id,created_at desc);

create or replace function public.has_org_role(p_org uuid, p_roles text[] default array['owner','manager','analyst','viewer'])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = p_org
      and m.user_id = (select auth.uid())
      and m.role = any(p_roles)
  );
$$;

revoke all on function public.has_org_role(uuid,text[]) from public;
grant execute on function public.has_org_role(uuid,text[]) to authenticated;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.clients enable row level security;
alter table public.campaign_proposals enable row level security;
alter table public.approval_events enable row level security;
alter table public.audit_events enable row level security;

create policy "members can view their organizations"
on public.organizations for select to authenticated
using (public.has_org_role(id));

create policy "authenticated users can create an organization"
on public.organizations for insert to authenticated
with check (created_by = (select auth.uid()));

create policy "members can view memberships"
on public.organization_members for select to authenticated
using (public.has_org_role(organization_id));

create policy "owners can manage memberships"
on public.organization_members for all to authenticated
using (public.has_org_role(organization_id, array['owner']))
with check (public.has_org_role(organization_id, array['owner']));

create policy "members can read clients"
on public.clients for select to authenticated
using (public.has_org_role(organization_id));

create policy "operators can create clients"
on public.clients for insert to authenticated
with check (
  created_by = (select auth.uid())
  and public.has_org_role(organization_id, array['owner','manager','analyst'])
);

create policy "operators can update clients"
on public.clients for update to authenticated
using (public.has_org_role(organization_id, array['owner','manager','analyst']))
with check (public.has_org_role(organization_id, array['owner','manager','analyst']));

create policy "owners can delete clients"
on public.clients for delete to authenticated
using (public.has_org_role(organization_id, array['owner']));

create policy "members can read proposals"
on public.campaign_proposals for select to authenticated
using (public.has_org_role(organization_id));

create policy "operators can create proposals"
on public.campaign_proposals for insert to authenticated
with check (
  created_by = (select auth.uid())
  and status in ('draft','pending_approval')
  and approved_by is null and approved_at is null
  and public.has_org_role(organization_id, array['owner','manager','analyst'])
);

create policy "operators can edit unapproved proposals"
on public.campaign_proposals for update to authenticated
using (
  status in ('draft','pending_approval')
  and public.has_org_role(organization_id, array['owner','manager','analyst'])
)
with check (
  status in ('draft','pending_approval')
  and approved_by is null and approved_at is null
  and public.has_org_role(organization_id, array['owner','manager','analyst'])
);

create policy "members can read approval events"
on public.approval_events for select to authenticated
using (public.has_org_role(organization_id));

create policy "members can read audit events"
on public.audit_events for select to authenticated
using (public.has_org_role(organization_id));

-- Only an owner/manager can record an approval decision.
-- Approval is an internal business sign-off only; it never publishes an ad.
create or replace function public.decide_campaign_proposal(
  p_proposal_id uuid,
  p_decision text,
  p_note text default null
)
returns public.campaign_proposals
language plpgsql
security definer
set search_path = public
as $$
declare
  v_proposal public.campaign_proposals;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception 'Invalid decision';
  end if;

  select * into v_proposal
  from public.campaign_proposals
  where id = p_proposal_id
  for update;

  if not found then
    raise exception 'Proposal not found';
  end if;
  if not public.has_org_role(v_proposal.organization_id, array['owner','manager']) then
    raise exception 'Only an organization owner or manager may decide';
  end if;
  if v_proposal.status <> 'pending_approval' then
    raise exception 'Proposal is not awaiting approval';
  end if;

  update public.campaign_proposals
  set status = p_decision,
      approved_by = case when p_decision = 'approved' then auth.uid() else null end,
      approved_at = case when p_decision = 'approved' then now() else null end,
      updated_at = now()
  where id = p_proposal_id
  returning * into v_proposal;

  insert into public.approval_events(organization_id,proposal_id,actor_id,decision,note)
  values (v_proposal.organization_id,v_proposal.id,auth.uid(),p_decision,left(p_note,2000));

  insert into public.audit_events(organization_id,actor_id,event_type,entity_type,entity_id,details)
  values (v_proposal.organization_id,auth.uid(),'proposal_' || p_decision,'campaign_proposal',v_proposal.id,
          jsonb_build_object('decision',p_decision,'note',left(p_note,2000)));

  return v_proposal;
end;
$$;

revoke all on function public.decide_campaign_proposal(uuid,text,text) from public;
grant execute on function public.decide_campaign_proposal(uuid,text,text) to authenticated;


-- Automatically make the creator the first organization owner.
create or replace function public.add_organization_creator_as_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $
begin
  insert into public.organization_members(organization_id,user_id,role)
  values (new.id,new.created_by,'owner')
  on conflict (organization_id,user_id) do nothing;
  return new;
end;
$;

drop trigger if exists on_organization_created_add_owner on public.organizations;
create trigger on_organization_created_add_owner
after insert on public.organizations
for each row execute function public.add_organization_creator_as_owner();

-- Explicit least-privilege grants for authenticated application users.
grant select, insert on public.organizations to authenticated;
grant select, insert, update, delete on public.organization_members to authenticated;
grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update on public.campaign_proposals to authenticated;
grant select on public.approval_events to authenticated;
grant select on public.audit_events to authenticated;

-- Do not create public policies for audit_events or approval_events.
-- Do not store Meta/Google OAuth tokens in browser storage or public tables.
