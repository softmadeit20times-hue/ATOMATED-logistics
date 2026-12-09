-- ATOMATED Logistics initial schema.
-- Apply through the Supabase SQL editor or Supabase CLI.
create extension if not exists pgcrypto;

create type public.shipment_status as enum (
  'pending', 'confirmed', 'picked_up', 'in_transit',
  'out_for_delivery', 'delivered', 'on_hold', 'cancelled'
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text unique not null default (
    'ATM-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,12))
  ),
  sender_name text not null,
  sender_email text not null,
  sender_phone text not null,
  origin text not null,
  destination text not null,
  weight_kg numeric(10,2) not null check (weight_kg > 0),
  service text not null check (service in ('Economy','Standard','Express')),
  description text,
  status public.shipment_status not null default 'pending',
  estimated_delivery timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status public.shipment_status not null,
  location text,
  note text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id),
  provider text not null default 'paystack',
  provider_reference text unique,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency text not null default 'NGN',
  status text not null default 'initialized'
    check (status in ('initialized','success','failed','refunded')),
  created_at timestamptz not null default now()
);

create index shipments_tracking_idx on public.shipments(tracking_number);
create index shipments_created_idx on public.shipments(created_at desc);
create index events_shipment_idx on public.shipment_events(shipment_id, created_at desc);

-- RLS is enabled. Public users can only read safe tracking fields via a
-- dedicated server endpoint; never expose the full shipments table publicly.
alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.payments enable row level security;

-- No anon/authenticated write policies are intentionally created.
-- Use authenticated, role-checked server functions for staff operations.
