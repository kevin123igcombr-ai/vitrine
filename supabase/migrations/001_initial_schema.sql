-- Vitrine marketplace — PostgreSQL/Supabase foundation
-- Apply with a trusted project owner. Never expose service_role keys in the browser.

create extension if not exists pgcrypto;

create type public.app_role as enum ('buyer','seller','moderator','admin');
create type public.product_status as enum ('draft','pending','approved','rejected','paused','archived');
create type public.order_status as enum ('pending_payment','paid','processing','shipped','delivered','completed','cancelled','refunded','partially_refunded');
create type public.payment_status as enum ('created','pending','paid','failed','cancelled','refunded','partially_refunded');
create type public.payment_method as enum ('pix','card');
create type public.plan_code as enum ('free','premium');
create type public.subscription_status as enum ('trialing','active','past_due','cancelled','expired');
create type public.ad_billing_model as enum ('cpc','cpm','fixed_period');
create type public.ad_status as enum ('draft','pending_review','active','paused','rejected','completed');
create type public.shipping_mode as enum ('seller_defined','platform_quote');
create type public.moderation_decision as enum ('approved','rejected','needs_changes');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  phone text,
  role public.app_role not null default 'buyer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id),
  name text not null,
  slug text not null unique,
  description text not null default '',
  logo_url text,
  status text not null default 'pending' check (status in ('pending','active','suspended','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  active boolean not null default true
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  category_id bigint references public.categories(id),
  name text not null,
  slug text not null,
  description text not null default '',
  price_cents bigint not null check (price_cents >= 0),
  compare_at_price_cents bigint check (compare_at_price_cents is null or compare_at_price_cents >= price_cents),
  sku text,
  inventory_quantity integer not null default 0 check (inventory_quantity >= 0),
  status public.product_status not null default 'pending',
  rejection_reason text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(store_id, slug)
);
create index products_public_catalog_idx on public.products(category_id, created_at desc) where status = 'approved';

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0
);

create table public.plans (
  code public.plan_code primary key,
  name text not null,
  monthly_price_cents integer not null check (monthly_price_cents >= 0),
  active_product_limit integer,
  features jsonb not null default '{}'::jsonb
);
insert into public.plans(code,name,monthly_price_cents,active_product_limit,features) values
 ('free','Gratuito',0,10,'{"own_store":true,"basic_dashboard":true,"organic_search_priority":false,"ads_access":true}'::jsonb),
 ('premium','Premium',4990,null,'{"own_store":true,"advanced_reports":true,"organic_search_priority":true,"ads_access":true}'::jsonb)
on conflict (code) do update set name=excluded.name,monthly_price_cents=excluded.monthly_price_cents,active_product_limit=excluded.active_product_limit,features=excluded.features;

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  plan_code public.plan_code not null references public.plans(code),
  status public.subscription_status not null default 'active',
  provider text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  grace_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_store_status_idx on public.subscriptions(store_id,status);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  recipient text not null,
  postal_code text not null,
  street text not null,
  number text not null,
  complement text,
  district text not null,
  city text not null,
  state char(2) not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null unique references public.profiles(id),
  updated_at timestamptz not null default now()
);
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  unique(cart_id,product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  buyer_id uuid not null references public.profiles(id),
  status public.order_status not null default 'pending_payment',
  subtotal_cents bigint not null check (subtotal_cents >= 0),
  shipping_cents bigint not null default 0 check (shipping_cents >= 0),
  discount_cents bigint not null default 0 check (discount_cents >= 0),
  total_cents bigint not null check (total_cents >= 0),
  shipping_address_snapshot jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_buyer_created_idx on public.orders(buyer_id,created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  store_id uuid not null references public.stores(id),
  product_name_snapshot text not null,
  unit_price_cents bigint not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  commission_rate_bps integer not null check (commission_rate_bps between 0 and 10000),
  commission_cents bigint not null check (commission_cents >= 0)
);

create table public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  rate_bps integer not null check (rate_bps between 0 and 10000),
  applies_from timestamptz not null default now(),
  applies_until timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (applies_until is null or applies_until > applies_from)
);

create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  provider text not null,
  provider_payment_id text,
  method public.payment_method not null,
  status public.payment_status not null default 'created',
  amount_cents bigint not null check (amount_cents >= 0),
  idempotency_key text not null unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique(provider,provider_payment_id)
);

create table public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(provider,provider_event_id)
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payment_transactions(id),
  amount_cents bigint not null check (amount_cents > 0),
  reason text not null,
  provider_refund_id text,
  status text not null default 'requested' check (status in ('requested','processing','succeeded','failed')),
  created_at timestamptz not null default now()
);

create table public.shipping_quotes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  store_id uuid not null references public.stores(id),
  mode public.shipping_mode not null,
  carrier text,
  service_name text,
  amount_cents bigint not null check (amount_cents >= 0),
  estimated_days integer,
  provider_quote_id text,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  store_id uuid not null references public.stores(id),
  carrier text,
  tracking_code text,
  label_url text,
  status text not null default 'awaiting_dispatch',
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id),
  product_id uuid references public.products(id),
  name text not null,
  billing_model public.ad_billing_model not null,
  budget_cents bigint not null check (budget_cents > 0),
  spent_cents bigint not null default 0 check (spent_cents >= 0),
  bid_cents bigint not null check (bid_cents > 0),
  status public.ad_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.ad_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ad_campaigns(id),
  event_type text not null check (event_type in ('impression','click')),
  visitor_hash text,
  occurred_at timestamptz not null default now()
);
create index ad_events_campaign_time_idx on public.ad_events(campaign_id,occurred_at desc);

create table public.moderation_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  moderator_id uuid references public.profiles(id),
  decision public.moderation_decision not null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_is_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','moderator')); $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.profiles(id,display_name)
  values(new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- RLS: public catalog only shows approved products in active stores.
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.addresses enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.commission_rules enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.refunds enable row level security;
alter table public.shipping_quotes enable row level security;
alter table public.shipments enable row level security;
alter table public.ad_campaigns enable row level security;
alter table public.ad_events enable row level security;
alter table public.moderation_logs enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles read own" on public.profiles for select to authenticated using (id=auth.uid() or public.current_user_is_admin());
create policy "profiles update own" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid() and role='buyer');
create policy "active stores public" on public.stores for select to anon,authenticated using (status='active' or owner_id=auth.uid() or public.current_user_is_admin());
create policy "store owner create" on public.stores for insert to authenticated with check (owner_id=auth.uid());
create policy "store owner update" on public.stores for update to authenticated using (owner_id=auth.uid() or public.current_user_is_admin()) with check (owner_id=auth.uid() or public.current_user_is_admin());
create policy "categories public" on public.categories for select to anon,authenticated using (active=true or public.current_user_is_admin());
create policy "approved products public" on public.products for select to anon,authenticated using ((status='approved' and exists(select 1 from public.stores s where s.id=store_id and s.status='active')) or exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or public.current_user_is_admin());
create policy "seller submit products" on public.products for insert to authenticated with check (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid() and s.status='active') and status in ('draft','pending'));
create policy "seller edit own products" on public.products for update to authenticated using (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid())) with check (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) and status in ('draft','pending','paused'));
create policy "product images visible with product" on public.product_images for select to anon,authenticated using (exists(select 1 from public.products p where p.id=product_id and (p.status='approved' or exists(select 1 from public.stores s where s.id=p.store_id and s.owner_id=auth.uid()) or public.current_user_is_admin())));
create policy "plans public" on public.plans for select to anon,authenticated using (true);
create policy "subscription owner read" on public.subscriptions for select to authenticated using (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or public.current_user_is_admin());
create policy "address owner all" on public.addresses for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "cart owner all" on public.carts for all to authenticated using (buyer_id=auth.uid()) with check (buyer_id=auth.uid());
create policy "cart items owner all" on public.cart_items for all to authenticated using (exists(select 1 from public.carts c where c.id=cart_id and c.buyer_id=auth.uid())) with check (exists(select 1 from public.carts c where c.id=cart_id and c.buyer_id=auth.uid()));
create policy "buyer orders read" on public.orders for select to authenticated using (buyer_id=auth.uid() or public.current_user_is_admin());
create policy "seller order items read" on public.order_items for select to authenticated using (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or exists(select 1 from public.orders o where o.id=order_id and o.buyer_id=auth.uid()) or public.current_user_is_admin());
create policy "commission rules admin read" on public.commission_rules for select to authenticated using (public.current_user_is_admin());
create policy "payment private read" on public.payment_transactions for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and o.buyer_id=auth.uid()) or public.current_user_is_admin());
create policy "webhooks admin only" on public.payment_webhook_events for select to authenticated using (public.current_user_is_admin());
create policy "refund buyer or admin read" on public.refunds for select to authenticated using (exists(select 1 from public.payment_transactions p join public.orders o on o.id=p.order_id where p.id=payment_id and o.buyer_id=auth.uid()) or public.current_user_is_admin());
create policy "shipping buyer or seller read" on public.shipping_quotes for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and o.buyer_id=auth.uid()) or exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or public.current_user_is_admin());
create policy "shipment buyer or seller read" on public.shipments for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and o.buyer_id=auth.uid()) or exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or public.current_user_is_admin());
create policy "seller campaigns read" on public.ad_campaigns for select to authenticated using (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) or public.current_user_is_admin());
create policy "seller campaigns create" on public.ad_campaigns for insert to authenticated with check (exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid()) and status='draft');
create policy "ad events admin only" on public.ad_events for select to authenticated using (public.current_user_is_admin());
create policy "moderation admin only" on public.moderation_logs for select to authenticated using (public.current_user_is_admin());
create policy "audit admin only" on public.audit_logs for select to authenticated using (public.current_user_is_admin());

-- Intentionally no client-side INSERT/UPDATE policies for payments, refunds, orders,
-- commissions, webhook events, moderation logs or ad metering. Trusted server functions
-- must perform these actions after validation and provider signature verification.
