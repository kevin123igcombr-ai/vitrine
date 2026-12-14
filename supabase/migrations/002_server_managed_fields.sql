-- Guard server-managed fields from being changed by ordinary authenticated users.

create or replace function public.guard_store_managed_fields()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is not null and not public.current_user_is_admin() then
    if new.owner_id <> old.owner_id then
      raise exception 'store owner cannot be changed by client';
    end if;
    if new.status <> old.status then
      raise exception 'store status is managed by marketplace moderation';
    end if;
  end if;
  return new;
end;
$$;
create trigger stores_guard_managed_fields
before update on public.stores
for each row execute function public.guard_store_managed_fields();

drop policy if exists "store owner create" on public.stores;
create policy "store owner create" on public.stores for insert to authenticated
with check (owner_id=auth.uid() and status='pending');

-- Only trusted server-side functions may promote stores, approve products,
-- settle payments, issue refunds, create orders, or change subscriptions.
-- Client-side product updates remain restricted to draft/pending/paused.
