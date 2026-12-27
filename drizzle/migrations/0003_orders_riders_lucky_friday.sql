-- Today's date at the cafe.
create or replace function public.cafe_today()
returns date language sql stable set search_path = public as $$
  select (now() at time zone 'Africa/Nairobi')::date
$$;

-- ---------- Menu ----------
create table public.menu_items (
  id text primary key default gen_random_uuid()::text,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  category text not null check (category in ('Chicken', 'Snacks', 'Drinks')),
  price integer not null check (price between 1 and 100000),
  photo_path text,
  bundled_photo text,
  dietary text not null default 'Ingredients awaiting confirmation' check (char_length(dietary) <= 200),
  spice text not null default 'To be confirmed' check (char_length(spice) <= 80),
  is_available boolean not null default true,
  sort_order integer not null default 1000,
  created_at timestamptz not null default now()
);
comment on column public.menu_items.bundled_photo is 'Name of a photo shipped with the website; photo_path is one staff uploaded.';
grant select on public.menu_items to anon, authenticated;
grant insert (name, description, category, price, photo_path, dietary, spice, is_available) on public.menu_items to authenticated;
grant update (name, description, category, price, photo_path, bundled_photo, dietary, spice, is_available) on public.menu_items to authenticated;
grant delete on public.menu_items to authenticated;
grant all on public.menu_items to service_role;
alter table public.menu_items enable row level security;
create policy "Everyone can read the menu" on public.menu_items
  for select to anon, authenticated using (true);
create policy "Staff can add dishes" on public.menu_items
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can edit dishes" on public.menu_items
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can remove dishes" on public.menu_items
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- ---------- Till number and delivery rates ----------
create table public.order_settings (
  id boolean primary key default true check (id),
  till_number text check (till_number ~ '^[0-9]{4,10}$'),
  delivery_base_fee integer check (delivery_base_fee between 0 and 100000),
  delivery_per_km integer check (delivery_per_km between 0 and 10000),
  check ((delivery_base_fee is null) = (delivery_per_km is null))
);
grant select on public.order_settings to anon, authenticated;
grant update (till_number, delivery_base_fee, delivery_per_km) on public.order_settings to authenticated;
grant all on public.order_settings to service_role;
alter table public.order_settings enable row level security;
create policy "Everyone can read the till number and delivery rates" on public.order_settings
  for select to anon, authenticated using (true);
create policy "Staff can change the till number and delivery rates" on public.order_settings
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- ---------- Riders ----------
create table public.riders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  email text not null unique check (email = lower(btrim(email)) and email like '%_@_%'),
  phone text check (phone ~ '^\+254[17][0-9]{8}$'),
  is_active boolean not null default true,
  user_id uuid unique,
  created_at timestamptz not null default now()
);
comment on column public.riders.user_id is 'Set by the database once the rider confirms a login with this email.';
grant select on public.riders to authenticated;
grant insert (name, email, phone, is_active) on public.riders to authenticated;
grant update (name, email, phone, is_active) on public.riders to authenticated;
grant all on public.riders to service_role;
alter table public.riders enable row level security;
create policy "Staff see riders and riders see themselves" on public.riders
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or user_id = (select auth.uid()));
create policy "Staff can add riders" on public.riders
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can edit riders" on public.riders
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- A rider row and a confirmed login with the same email belong together.
create or replace function public.link_rider_account()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := (
    select u.id from auth.users u
    where lower(u.email) = new.email and u.email_confirmed_at is not null
    limit 1
  );
  return new;
end $$;
create trigger link_rider_account
  before insert or update of email on public.riders
  for each row execute function public.link_rider_account();

create or replace function public.sync_rider_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op <> 'INSERT' and old.user_id is not null then
    delete from public.user_roles where user_id = old.user_id and role = 'rider';
  end if;
  if tg_op <> 'DELETE' and new.user_id is not null and new.is_active then
    insert into public.user_roles (user_id, role) values (new.user_id, 'rider')
    on conflict (user_id, role) do nothing;
  end if;
  return null;
end $$;
create trigger sync_rider_role
  after insert or update or delete on public.riders
  for each row execute function public.sync_rider_role();

create or replace function public.link_rider_on_auth()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.riders set user_id = null
  where user_id = new.id and (new.email_confirmed_at is null or email is distinct from lower(new.email));
  if new.email_confirmed_at is not null then
    update public.riders set user_id = new.id
    where email = lower(new.email) and user_id is distinct from new.id;
  end if;
  return new;
end $$;
create trigger link_rider_on_confirm
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function public.link_rider_on_auth();
revoke execute on function public.link_rider_account() from public, anon, authenticated;
revoke execute on function public.sync_rider_role() from public, anon, authenticated;
revoke execute on function public.link_rider_on_auth() from public, anon, authenticated;

-- The signed-in rider, or null for everyone else.
create or replace function public.current_rider_id()
returns uuid language sql stable security definer set search_path = public as $$
  select r.id from public.riders r
  where r.user_id = auth.uid() and r.is_active and public.has_role(auth.uid(), 'rider')
$$;
revoke execute on function public.current_rider_id() from public, anon;
grant execute on function public.current_rider_id() to authenticated, service_role;

-- ---------- Orders ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number integer not null unique generated always as identity,
  -- The customer's private link. Never readable by signed-in accounts.
  access_key uuid not null unique default gen_random_uuid(),
  submission_key uuid not null unique,
  fulfilment text not null check (fulfilment in ('takeaway', 'delivery')),
  customer_name text not null check (char_length(btrim(customer_name)) between 1 and 80),
  customer_phone text not null check (customer_phone ~ '^\+254[17][0-9]{8}$'),
  area text check (char_length(area) <= 80),
  address text check (char_length(address) <= 200),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  distance_km numeric(6, 1),
  instructions text check (char_length(instructions) <= 500),
  food_total integer not null check (food_total > 0),
  delivery_fee integer check (delivery_fee >= 0), -- null until the cafe confirms it
  total integer generated always as (food_total + delivery_fee) stored,
  status text not null default 'new' check (status in ('new', 'paid', 'assigned', 'done', 'cancelled')),
  paid_at timestamptz,
  confirmed_by uuid,
  rider_id uuid references public.riders(id),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  constraint delivery_has_a_place check (
    case when fulfilment = 'delivery'
      then latitude is not null or (coalesce(btrim(area), '') <> '' and coalesce(btrim(address), '') <> '')
      else delivery_fee is not null and delivery_fee = 0 and latitude is null and rider_id is null end
  ),
  -- An order is only complete after an admin confirmed its payment.
  constraint paid_before_complete check (
    status in ('new', 'cancelled') or (paid_at is not null and delivery_fee is not null)
  ),
  constraint assigned_has_a_rider check (status <> 'assigned' or rider_id is not null)
);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_rider_idx on public.orders (rider_id, created_at) where rider_id is not null;
grant select (id, order_number, fulfilment, customer_name, customer_phone, area, address, latitude, longitude,
  distance_km, instructions, food_total, delivery_fee, total, status, paid_at, rider_id, closed_at, created_at)
  on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Staff see all orders and riders see their own deliveries" on public.orders
  for select to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (status = 'assigned' and rider_id = (select public.current_rider_id()))
  );

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id text not null, -- the dish may be removed from the menu later
  name text not null,
  unit_price integer not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 50)
);
create index order_items_order_idx on public.order_items (order_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Staff see all order dishes and riders see their deliveries" on public.order_items
  for select to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or order_id in (
      select o.id from public.orders o
      where o.status = 'assigned' and o.rider_id = (select public.current_rider_id())
    )
  );

create table public.order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  mpesa_code text not null check (mpesa_code ~ '^[A-Z0-9]{10}$'),
  status text not null default 'submitted' check (status in ('submitted', 'confirmed', 'rejected')),
  created_at timestamptz not null default now()
);
create index order_payments_order_idx on public.order_payments (order_id, created_at desc);
-- One M-Pesa payment can never pay for two orders, and an order has one live payment.
create unique index order_payments_code_idx on public.order_payments (mpesa_code) where status <> 'rejected';
create unique index order_payments_live_idx on public.order_payments (order_id) where status <> 'rejected';
grant select on public.order_payments to authenticated;
grant all on public.order_payments to service_role;
alter table public.order_payments enable row level security;
create policy "Staff can view payments" on public.order_payments
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Straight-line distance from the cafe; matches distanceFromCafeKm in content/delivery.ts.
create or replace function public.distance_from_cafe_km(p_latitude double precision, p_longitude double precision)
returns double precision language sql immutable set search_path = public as $$
  select 12742 * asin(sqrt(
    sin(radians(p_latitude + 0.3136) / 2) ^ 2
    + cos(radians(-0.3136)) * cos(radians(p_latitude)) * sin(radians(p_longitude - 36.06441) / 2) ^ 2
  ))
$$;

-- Prices, fee and total are worked out here from the menu and settings, never from the customer's page.
create or replace function public.place_order(
  p_submission_key uuid, p_items jsonb, p_expected_food integer, p_fulfilment text,
  p_name text, p_phone text, p_area text, p_address text,
  p_latitude double precision, p_longitude double precision, p_instructions text
) returns jsonb language plpgsql set search_path = public as $$
declare
  o public.orders;
  s public.order_settings;
  v_missing text[];
  v_food integer;
  v_fee integer;
  v_km double precision;
begin
  select * into o from public.orders where submission_key = p_submission_key;
  if found then
    return jsonb_build_object('status', 'placed', 'access_key', o.access_key, 'order_number', o.order_number, 'total', o.total, 'is_new', false);
  end if;

  -- Hold these dishes still, so the total and the saved lines use the same prices.
  perform 1 from public.menu_items m
  where m.id in (select l.id from jsonb_to_recordset(p_items) as l(id text)) order by m.id for share;

  select array_agg(l.id) into v_missing
  from jsonb_to_recordset(p_items) as l(id text)
  left join public.menu_items m on m.id = l.id and m.is_available
  where m.id is null;
  if v_missing is not null then
    return jsonb_build_object('status', 'unavailable', 'items', to_jsonb(v_missing));
  end if;

  select sum(m.price * l.quantity) into v_food
  from jsonb_to_recordset(p_items) as l(id text, quantity integer)
  join public.menu_items m on m.id = l.id;
  if v_food is null then raise exception 'an order needs at least one dish'; end if;
  if v_food is distinct from p_expected_food then return jsonb_build_object('status', 'changed'); end if;

  if p_fulfilment = 'takeaway' then
    v_fee := 0;
  elsif p_latitude is not null then
    v_km := public.distance_from_cafe_km(p_latitude, p_longitude);
    -- Mogotio and Gilgil are both about 35 km away in a straight line.
    if v_km > 40 then return jsonb_build_object('status', 'too_far'); end if;
    select * into s from public.order_settings;
    v_fee := (ceil((s.delivery_base_fee + s.delivery_per_km * v_km) / 10) * 10)::integer;
  end if;

  begin
    insert into public.orders (submission_key, fulfilment, customer_name, customer_phone, area, address,
      latitude, longitude, distance_km, instructions, food_total, delivery_fee)
    values (p_submission_key, p_fulfilment, btrim(p_name), p_phone,
      case when p_fulfilment = 'delivery' then nullif(btrim(p_area), '') end,
      case when p_fulfilment = 'delivery' then nullif(btrim(p_address), '') end,
      case when p_fulfilment = 'delivery' then p_latitude end,
      case when p_fulfilment = 'delivery' then p_longitude end,
      v_km, nullif(btrim(p_instructions), ''), v_food, v_fee)
    returning * into o;
  exception when unique_violation then
    -- The same order arrived twice at once; the first one counts.
    select * into strict o from public.orders where submission_key = p_submission_key;
    return jsonb_build_object('status', 'placed', 'access_key', o.access_key, 'order_number', o.order_number, 'total', o.total, 'is_new', false);
  end;
  insert into public.order_items (order_id, menu_item_id, name, unit_price, quantity)
  select o.id, m.id, m.name, m.price, l.quantity
  from jsonb_to_recordset(p_items) as l(id text, quantity integer)
  join public.menu_items m on m.id = l.id;

  return jsonb_build_object('status', 'placed', 'access_key', o.access_key, 'order_number', o.order_number, 'total', o.total, 'is_new', true);
end $$;

-- The customer says they paid. Only confirm_payment can make the order paid.
create or replace function public.submit_payment(p_access_key uuid, p_code text)
returns text language plpgsql set search_path = public as $$
declare
  o public.orders;
begin
  select * into o from public.orders where access_key = p_access_key for update;
  if not found or o.status <> 'new' or o.total is null then return 'closed'; end if;
  if exists (select 1 from public.order_payments p where p.order_id = o.id and p.status = 'submitted') then
    return 'submitted';
  end if;
  begin
    insert into public.order_payments (order_id, mpesa_code) values (o.id, p_code);
  exception when unique_violation then
    return 'used';
  end;
  return 'submitted';
end $$;

-- ---------- What staff and riders can do to an order ----------
-- Nobody can write to the orders table directly. Each step below checks who is asking.
create or replace function public.require_admin()
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'staff only' using errcode = '42501';
  end if;
end $$;

create or replace function public.set_order_fee(p_order_id uuid, p_fee integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.require_admin();
  update public.orders o set delivery_fee = p_fee
  where o.id = p_order_id and o.status = 'new' and o.fulfilment = 'delivery' and p_fee >= 0
    and not exists (select 1 from public.order_payments p where p.order_id = o.id and p.status = 'submitted');
  if not found then raise exception 'order changed'; end if;
end $$;

create or replace function public.confirm_payment(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.require_admin();
  update public.orders set status = 'paid', paid_at = now(), confirmed_by = auth.uid()
  where id = p_order_id and status = 'new' and total is not null;
  if not found then raise exception 'order changed'; end if;
  update public.order_payments set status = 'confirmed' where order_id = p_order_id and status = 'submitted';
end $$;

create or replace function public.reject_payment(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.require_admin();
  -- Same lock order as confirm_payment, so the two can never both win.
  perform 1 from public.orders where id = p_order_id and status = 'new' for update;
  if not found then raise exception 'order changed'; end if;
  update public.order_payments set status = 'rejected' where order_id = p_order_id and status = 'submitted';
  if not found then raise exception 'order changed'; end if;
end $$;

create or replace function public.assign_order(p_order_id uuid, p_rider_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.require_admin();
  update public.orders set status = 'assigned', rider_id = p_rider_id
  where id = p_order_id and status in ('paid', 'assigned') and fulfilment = 'delivery'
    and exists (select 1 from public.riders r where r.id = p_rider_id and r.is_active);
  if not found then raise exception 'order changed'; end if;
end $$;

create or replace function public.cancel_order(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.require_admin();
  update public.orders set status = 'cancelled', closed_at = now()
  where id = p_order_id and status in ('new', 'paid', 'assigned');
  if not found then raise exception 'order changed'; end if;
end $$;

-- Collected or delivered: by staff, or by the rider it is assigned to.
create or replace function public.finish_order(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_admin boolean := coalesce(public.has_role(auth.uid(), 'admin'), false);
  v_rider uuid := public.current_rider_id();
begin
  if not v_admin and v_rider is null then
    raise exception 'staff and riders only' using errcode = '42501';
  end if;
  update public.orders set status = 'done', closed_at = now()
  where id = p_order_id and (
    (v_admin and status in ('paid', 'assigned')) or (status = 'assigned' and rider_id = v_rider)
  );
  if not found then raise exception 'order changed'; end if;
end $$;

-- ---------- Lucky Friday ----------
create table public.lucky_fridays (
  id uuid primary key default gen_random_uuid(),
  starts_on date not null unique constraint must_be_a_friday check (extract(isodow from starts_on) = 5),
  repeats text not null default 'once' check (repeats in ('once', 'monthly')),
  created_at timestamptz not null default now()
);
grant select, delete on public.lucky_fridays to authenticated;
grant insert (starts_on, repeats) on public.lucky_fridays to authenticated;
grant all on public.lucky_fridays to service_role;
alter table public.lucky_fridays enable row level security;
create policy "Staff can view Lucky Fridays" on public.lucky_fridays
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can plan Lucky Fridays" on public.lucky_fridays
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')) and starts_on >= public.cafe_today());
create policy "Staff can remove Lucky Fridays" on public.lucky_fridays
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.lucky_winners (
  id uuid primary key default gen_random_uuid(),
  draw_date date not null unique, -- one winner each Lucky Friday
  table_id uuid not null references public.dining_tables(id),
  table_name text not null,
  guest_name text, -- null when walk-in guests were at the table
  drawn_by uuid not null,
  created_at timestamptz not null default now()
);
create index lucky_winners_table_idx on public.lucky_winners (table_id);
grant select on public.lucky_winners to authenticated;
grant all on public.lucky_winners to service_role;
alter table public.lucky_winners enable row level security;
create policy "Staff can view winners" on public.lucky_winners
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Monthly keeps the same Friday of the month (first, second…). A fifth Friday means the last one.
create or replace function public.is_lucky_friday(p_starts_on date, p_repeats text, p_date date)
returns boolean language sql immutable set search_path = public as $$
  select extract(isodow from p_date) = 5 and p_date >= p_starts_on and (
    p_date = p_starts_on
    or (p_repeats = 'monthly' and case
      when extract(day from p_starts_on) > 28 then extract(month from p_date + 7) <> extract(month from p_date)
      else ceil(extract(day from p_date) / 7.0) = ceil(extract(day from p_starts_on) / 7.0)
    end)
  )
$$;

create or replace function public.next_lucky_fridays()
returns table (id uuid, repeats text, next_on date)
language sql stable set search_path = public as $$
  select f.id, f.repeats, min(d.day::date)
  from public.lucky_fridays f
  cross join lateral generate_series(
    greatest(f.starts_on, public.cafe_today()),
    greatest(f.starts_on, public.cafe_today()) + 45, interval '1 day'
  ) d(day)
  where public.is_lucky_friday(f.starts_on, f.repeats, d.day::date)
  group by f.id, f.repeats
  order by 3
$$;

-- Picks one of the tables that have guests now; staff tick walk-in tables, which have no booking.
create or replace function public.draw_lucky_table(p_table_ids uuid[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_today date := public.cafe_today();
  t public.dining_tables;
  w public.lucky_winners;
begin
  perform public.require_admin();
  if not exists (
    select 1 from public.lucky_fridays f where public.is_lucky_friday(f.starts_on, f.repeats, v_today)
  ) then
    raise exception 'not a lucky friday';
  end if;
  select * into t from public.dining_tables d where d.id = any (p_table_ids) order by gen_random_uuid() limit 1;
  if not found then raise exception 'no tables chosen'; end if;
  insert into public.lucky_winners (draw_date, table_id, table_name, guest_name, drawn_by)
  values (v_today, t.id, t.name, (
    select b.guest_name from public.table_bookings b
    where b.table_id = t.id and b.status = 'booked' and b.visit_date = v_today and b.starts_at <= now()
    order by b.starts_at desc limit 1
  ), auth.uid())
  on conflict (draw_date) do nothing
  returning * into w;
  if not found then raise exception 'already drawn'; end if;
  return jsonb_build_object('table_name', w.table_name, 'guest_name', w.guest_name);
end $$;

-- ---------- Who may call what ----------
revoke execute on function public.cafe_today() from public, anon;
revoke execute on function public.distance_from_cafe_km(double precision, double precision) from public, anon, authenticated;
revoke execute on function public.place_order(uuid, jsonb, integer, text, text, text, text, text, double precision, double precision, text) from public, anon, authenticated;
revoke execute on function public.submit_payment(uuid, text) from public, anon, authenticated;
revoke execute on function public.require_admin() from public, anon, authenticated;
revoke execute on function public.set_order_fee(uuid, integer) from public, anon;
revoke execute on function public.confirm_payment(uuid) from public, anon;
revoke execute on function public.reject_payment(uuid) from public, anon;
revoke execute on function public.assign_order(uuid, uuid) from public, anon;
revoke execute on function public.cancel_order(uuid) from public, anon;
revoke execute on function public.finish_order(uuid) from public, anon;
revoke execute on function public.is_lucky_friday(date, text, date) from public, anon;
revoke execute on function public.next_lucky_fridays() from public, anon;
revoke execute on function public.draw_lucky_table(uuid[]) from public, anon;
grant execute on function public.cafe_today() to authenticated, service_role;
grant execute on function public.distance_from_cafe_km(double precision, double precision) to service_role;
grant execute on function public.place_order(uuid, jsonb, integer, text, text, text, text, text, double precision, double precision, text) to service_role;
grant execute on function public.submit_payment(uuid, text) to service_role;
grant execute on function public.set_order_fee(uuid, integer) to authenticated;
grant execute on function public.confirm_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid) to authenticated;
grant execute on function public.assign_order(uuid, uuid) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.finish_order(uuid) to authenticated;
grant execute on function public.is_lucky_friday(date, text, date) to authenticated, service_role;
grant execute on function public.next_lucky_fridays() to authenticated;
grant execute on function public.draw_lucky_table(uuid[]) to authenticated;

-- ---------- Menu photos ----------
create policy "Staff can view menu photo files" on storage.objects
  for select to authenticated
  using (bucket_id = 'menu-photos' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can add menu photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'menu-photos' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can delete menu photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'menu-photos' and (select public.has_role((select auth.uid()), 'admin')));

-- ---------- Starting rows ----------
insert into public.order_settings (id) values (true);
insert into public.menu_items (id, name, description, category, price, bundled_photo, dietary, spice, sort_order) values
  ('quarter-kuku-plain', '¼ Chicken Plain', 'A quarter chicken, served plain.', 'Chicken', 350, null, 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 10),
  ('half-kuku-plain', '½ Chicken Plain', 'A half chicken, served plain.', 'Chicken', 700, 'plainChicken', 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 20),
  ('three-quarter-kuku-plain', '¾ Chicken Plain', 'Three quarters of a chicken, served plain.', 'Chicken', 900, null, 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 30),
  ('quarter-kuku-ugali', '¼ Chicken Ugali', 'A quarter chicken served with ugali.', 'Chicken', 400, 'kienyeji', 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 40),
  ('quarter-kuku-chapati', '¼ Chicken Chapo', 'A quarter chicken served with chapati.', 'Chicken', 390, null, 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 50),
  ('quarter-kuku-mokimo', '¼ Chicken Mukimo', 'A quarter chicken served with mukimo.', 'Chicken', 430, 'mukimo', 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 60),
  ('kuku-full', '1 Full Chicken', 'A full chicken.', 'Chicken', 1400, null, 'Ingredients awaiting confirmation', 'Spice level to be confirmed', 70),
  ('chapati', 'Chapati', 'One chapati.', 'Snacks', 40, 'chapati', 'Ingredients awaiting confirmation', 'To be confirmed', 80),
  ('one-egg', '1 Egg', 'One egg.', 'Snacks', 35, null, 'Ingredients awaiting confirmation', 'To be confirmed', 90),
  ('spanish-omelette', 'Spanish Omelette', 'A Spanish omelette from the snacks menu.', 'Snacks', 100, null, 'Ingredients awaiting confirmation', 'To be confirmed', 100),
  ('bandika', 'Bandika', 'A snack from the Freehold menu.', 'Snacks', 50, null, 'Ingredients awaiting confirmation', 'To be confirmed', 110),
  ('tea', 'Tea', 'A hot cup of tea.', 'Drinks', 40, null, 'Ingredients awaiting confirmation', 'Not applicable', 120),
  ('chocolate', 'Chocolate', 'A hot chocolate drink.', 'Drinks', 50, null, 'Ingredients awaiting confirmation', 'Not applicable', 130),
  ('kahawa', 'Kahawa', 'A hot cup of kahawa.', 'Drinks', 50, null, 'Ingredients awaiting confirmation', 'Not applicable', 140),
  ('milk-glass', 'Milk Glass', 'A glass of milk.', 'Drinks', 70, null, 'Ingredients awaiting confirmation', 'Not applicable', 150),
  ('soda-300', 'Soda (300 ml)', 'A 300 ml cold soda.', 'Drinks', 50, null, 'Ingredients awaiting confirmation', 'Not applicable', 160),
  ('club-soda-500', 'Club Soda (500 ml)', 'A 500 ml bottle of club soda.', 'Drinks', 70, null, 'Ingredients awaiting confirmation', 'Not applicable', 170),
  ('delmonte', 'Delmonte', 'A cold Delmonte drink.', 'Drinks', 300, null, 'Ingredients awaiting confirmation', 'Not applicable', 180),
  ('afia', 'Afia', 'A cold Afia drink.', 'Drinks', 70, null, 'Ingredients awaiting confirmation', 'Not applicable', 190),
  ('water-500', 'Mineral Water (500 ml)', 'A 500 ml bottle of mineral water.', 'Drinks', 40, null, 'Ingredients awaiting confirmation', 'Not applicable', 200),
  ('water-1l', 'Mineral Water (1 L)', 'A 1 litre bottle of mineral water.', 'Drinks', 70, null, 'Ingredients awaiting confirmation', 'Not applicable', 210);
