-- ATOMATED Logistics secure staff access and operational policies.
-- Apply AFTER 0001_initial_schema.sql.
create table if not exists public.staff_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','operations')),
  created_at timestamptz not null default now()
);
alter table public.staff_roles enable row level security;

create or replace function public.has_staff_role()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_roles
    where user_id = auth.uid() and role in ('admin','operations')
  );
$$;

create policy "Staff can read staff roles"
on public.staff_roles for select to authenticated
using (user_id = auth.uid());

create policy "Staff can read shipments"
on public.shipments for select to authenticated
using (public.has_staff_role());

create policy "Staff can update shipments"
on public.shipments for update to authenticated
using (public.has_staff_role())
with check (public.has_staff_role());

create policy "Staff can read shipment events"
on public.shipment_events for select to authenticated
using (public.has_staff_role());

create policy "Staff can add shipment events"
on public.shipment_events for insert to authenticated
with check (public.has_staff_role());

create policy "Staff can read payments"
on public.payments for select to authenticated
using (public.has_staff_role());

-- Automatically append an event whenever staff changes shipment status.
create or replace function public.log_shipment_status_change()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.shipment_events(shipment_id,status,note)
    values(new.id,new.status,'Shipment status updated');
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists shipment_status_audit on public.shipments;
create trigger shipment_status_audit before update on public.shipments
for each row execute function public.log_shipment_status_change();
