create extension if not exists btree_gist with schema extensions;

-- ---------- Staff roles ----------
create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "People can see their own role" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Emails allowed into the staff page. No client role can read or change this list.
create table public.staff_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
grant all on public.staff_emails to service_role;
alter table public.staff_emails enable row level security;

create or replace function public.grant_staff_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.staff_emails s where s.email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_staff_role() from public, anon, authenticated;
create trigger grant_staff_role_on_confirm
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function public.grant_staff_role();

create or replace function public.sync_staff_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    delete from public.user_roles r using auth.users u
      where r.user_id = u.id and r.role = 'admin' and lower(u.email) = old.email;
    return old;
  end if;
  insert into public.user_roles (user_id, role)
    select u.id, 'admin' from auth.users u
    where lower(u.email) = new.email and u.email_confirmed_at is not null
  on conflict (user_id, role) do nothing;
  return new;
end $$;
revoke execute on function public.sync_staff_email() from public, anon, authenticated;
create trigger sync_staff_email_role
  after insert or delete on public.staff_emails
  for each row execute function public.sync_staff_email();

-- ---------- Tables, settings, bookings, requests ----------
create table public.dining_tables (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  location text not null default '' check (char_length(location) <= 80),
  seats integer not null check (seats between 1 and 30),
  photo_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.dining_tables to authenticated;
grant insert (name, location, seats, photo_path, is_active) on public.dining_tables to authenticated;
grant update (name, location, seats, photo_path, is_active) on public.dining_tables to authenticated;
grant all on public.dining_tables to service_role;
alter table public.dining_tables enable row level security;
create policy "Staff can view tables" on public.dining_tables
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can add tables" on public.dining_tables
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can edit tables" on public.dining_tables
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.booking_settings (
  id boolean primary key default true check (id),
  opens_at time not null,
  last_arrival time not null,
  turn_minutes integer not null default 90 check (turn_minutes between 15 and 480),
  check (opens_at < last_arrival)
);
grant select on public.booking_settings to authenticated;
grant update (turn_minutes) on public.booking_settings to authenticated;
grant all on public.booking_settings to service_role;
alter table public.booking_settings enable row level security;
create policy "Staff can view booking settings" on public.booking_settings
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can change booking settings" on public.booking_settings
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.table_bookings (
  id uuid primary key default gen_random_uuid(),
  submission_key uuid not null unique,
  table_id uuid not null references public.dining_tables(id),
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 80),
  guest_phone text not null check (guest_phone ~ '^\+254[17][0-9]{8}$'),
  guests integer not null check (guests between 1 and 30),
  occasion text check (char_length(occasion) <= 80),
  starts_at timestamptz not null,
  visit_date date not null generated always as ((starts_at at time zone 'Africa/Nairobi')::date) stored,
  until_at timestamptz,
  status text not null default 'booked' check (status in ('booked', 'freed', 'cancelled')),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  -- Last line of defence: two live bookings on one table can never sit within an hour of each other.
  constraint no_double_booking exclude using gist (
    table_id extensions.gist_uuid_ops with =,
    tsrange((starts_at at time zone 'UTC'), (starts_at at time zone 'UTC') + interval '1 hour') with &&
  ) where (status = 'booked')
);
create index table_bookings_live_idx on public.table_bookings (table_id, visit_date) where status = 'booked';
create index table_bookings_table_idx on public.table_bookings (table_id);
create index table_bookings_status_start_idx on public.table_bookings (status, starts_at);
grant select on public.table_bookings to authenticated;
grant update (status, closed_at) on public.table_bookings to authenticated;
grant all on public.table_bookings to service_role;
alter table public.table_bookings enable row level security;
create policy "Staff can view bookings" on public.table_bookings
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can free or cancel bookings" on public.table_bookings
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.table_requests (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 80),
  guest_phone text not null check (guest_phone ~ '^\+254[17][0-9]{8}$'),
  guests integer not null check (guests between 1 and 30),
  starts_at timestamptz not null,
  visit_date date not null generated always as ((starts_at at time zone 'Africa/Nairobi')::date) stored,
  status text not null default 'waiting' check (status in ('waiting', 'messaged', 'booked', 'closed')),
  messaged_at timestamptz,
  created_at timestamptz not null default now()
);
create index table_requests_open_idx on public.table_requests (visit_date, created_at) where status in ('waiting', 'messaged');
grant select on public.table_requests to authenticated;
grant update (status, messaged_at) on public.table_requests to authenticated;
grant all on public.table_requests to service_role;
alter table public.table_requests enable row level security;
create policy "Staff can view requests" on public.table_requests
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can update requests" on public.table_requests
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- ---------- Booking rules ----------
-- Why a time cannot be booked, or null when it can.
create or replace function public.booking_problem(p_starts_at timestamptz)
returns text language sql stable set search_path = public as $$
  select case
    when p_starts_at < now() - interval '10 minutes' then 'past'
    when (p_starts_at at time zone 'Africa/Nairobi')::date > (now() at time zone 'Africa/Nairobi')::date + 90 then 'too_far'
    when (p_starts_at at time zone 'Africa/Nairobi')::time not between s.opens_at and s.last_arrival then 'closed'
  end
  from public.booking_settings s
$$;

-- A booking holds its table from arrival until staff free it, and for the hour before.
-- One left over from an earlier day keeps holding the table today.
create or replace function public.table_slot(p_table_id uuid, p_at timestamptz)
returns table (is_free boolean, until_at timestamptz)
language sql stable set search_path = public as $$
  select
    not exists (
      select 1 from public.table_bookings b
      where b.table_id = p_table_id and b.status = 'booked'
        and (
          (b.visit_date = (p_at at time zone 'Africa/Nairobi')::date and b.starts_at < p_at + interval '1 hour')
          or (b.visit_date < (p_at at time zone 'Africa/Nairobi')::date
              and (p_at at time zone 'Africa/Nairobi')::date = (now() at time zone 'Africa/Nairobi')::date)
        )
    ),
    (
      select min(b.starts_at) from public.table_bookings b
      where b.table_id = p_table_id and b.status = 'booked'
        and b.visit_date = (p_at at time zone 'Africa/Nairobi')::date
        and b.starts_at >= p_at + interval '1 hour'
    )
$$;

create or replace function public.available_tables(p_starts_at timestamptz, p_guests integer)
returns table (id uuid, name text, location text, seats integer, photo_path text, is_free boolean, until_at timestamptz)
language sql stable set search_path = public as $$
  select t.id, t.name, t.location, t.seats, t.photo_path, s.is_free, case when s.is_free then s.until_at end
  from public.dining_tables t
  cross join lateral public.table_slot(t.id, p_starts_at) s
  where t.is_active and t.seats >= p_guests
  order by s.is_free desc, t.seats, t.name, t.id
$$;

-- Earliest time a big enough table should come free: booking time + turn_minutes.
-- Null when every estimate has passed or falls after 10 PM.
create or replace function public.next_free_estimate(p_starts_at timestamptz, p_guests integer)
returns timestamptz language sql stable set search_path = public as $$
  with day as (
    select (p_starts_at at time zone 'Africa/Nairobi')::date as d,
           (now() at time zone 'Africa/Nairobi')::date as today
  ), estimates as (
    select b.table_id, b.starts_at,
           b.starts_at + make_interval(mins => (select turn_minutes from public.booking_settings)) as free_at
    from public.table_bookings b
    join public.dining_tables t on t.id = b.table_id and t.is_active and t.seats >= p_guests
    cross join day
    where b.status = 'booked' and b.visit_date = day.d
  )
  select min(e.free_at)
  from estimates e cross join day
  where e.free_at > now()
    and e.free_at <= (day.d + time '22:00') at time zone 'Africa/Nairobi'
    and not exists (
      select 1 from public.table_bookings n
      where n.table_id = e.table_id and n.status = 'booked' and n.visit_date = day.d
        and n.starts_at > e.starts_at and n.starts_at < e.free_at + interval '1 hour'
    )
    -- A table still held from an earlier day has no known free time today.
    and not (day.d = day.today and exists (
      select 1 from public.table_bookings o
      where o.table_id = e.table_id and o.status = 'booked' and o.visit_date < day.d
    ))
$$;

create or replace function public.book_table(
  p_submission_key uuid, p_table_id uuid, p_starts_at timestamptz, p_guests integer,
  p_name text, p_phone text, p_occasion text, p_expected_until timestamptz
) returns jsonb language plpgsql set search_path = public as $$
declare
  t public.dining_tables;
  b public.table_bookings;
  problem text;
  slot record;
begin
  -- Everyone booking this table queues here, so each sees the booking before theirs.
  select * into t from public.dining_tables where id = p_table_id for update;
  if not found then return jsonb_build_object('status', 'taken'); end if;

  select * into b from public.table_bookings where submission_key = p_submission_key;
  if not found then
    problem := public.booking_problem(p_starts_at);
    if problem is not null then return jsonb_build_object('status', problem); end if;
    if not t.is_active or t.seats < p_guests then return jsonb_build_object('status', 'taken'); end if;

    select * into slot from public.table_slot(p_table_id, p_starts_at);
    if not slot.is_free then return jsonb_build_object('status', 'taken'); end if;
    if slot.until_at is distinct from p_expected_until then
      return jsonb_build_object('status', 'changed');
    end if;

    begin
      insert into public.table_bookings
        (submission_key, table_id, guest_name, guest_phone, guests, occasion, starts_at, until_at)
      values (p_submission_key, p_table_id, btrim(p_name), p_phone, p_guests, nullif(btrim(p_occasion), ''), p_starts_at, slot.until_at)
      returning * into b;
    exception when exclusion_violation then
      return jsonb_build_object('status', 'taken');
    end;

    update public.table_requests set status = 'booked'
    where guest_phone = p_phone and visit_date = b.visit_date and status in ('waiting', 'messaged');
  end if;

  return jsonb_build_object('status', 'booked', 'id', b.id, 'table_name', t.name, 'location', t.location,
    'starts_at', b.starts_at, 'until_at', b.until_at);
end $$;

create or replace function public.request_table(
  p_starts_at timestamptz, p_guests integer, p_name text, p_phone text
) returns jsonb language plpgsql set search_path = public as $$
declare
  problem text := public.booking_problem(p_starts_at);
  new_id uuid;
begin
  if problem is not null then return jsonb_build_object('status', problem); end if;
  if exists (select 1 from public.available_tables(p_starts_at, p_guests) a where a.is_free) then
    return jsonb_build_object('status', 'free');
  end if;
  if exists (
    select 1 from public.table_requests r
    where r.guest_phone = p_phone and r.starts_at = p_starts_at and r.guests = p_guests
      and r.status in ('waiting', 'messaged')
  ) then
    return jsonb_build_object('status', 'waiting');
  end if;
  insert into public.table_requests (guest_name, guest_phone, guests, starts_at)
  values (btrim(p_name), p_phone, p_guests, p_starts_at) returning id into new_id;
  return jsonb_build_object('status', 'waiting', 'id', new_id);
end $$;

-- For each free table, the first person in the queue who fits it. Nobody is offered twice.
create or replace function public.waiting_matches()
returns table (request_id uuid, table_id uuid)
language plpgsql stable set search_path = public as $$
declare
  t record;
  picked uuid[] := '{}';
  found_id uuid;
begin
  for t in select d.id, d.seats from public.dining_tables d where d.is_active order by d.seats, d.name, d.id loop
    select r.id into found_id
    from public.table_requests r
    cross join lateral public.table_slot(t.id, greatest(r.starts_at, now())) s
    where r.status in ('waiting', 'messaged')
      and r.visit_date >= (now() at time zone 'Africa/Nairobi')::date
      and r.guests <= t.seats
      and s.is_free
      and not (r.id = any (picked))
    order by r.created_at, r.id
    limit 1;
    if found_id is not null then
      picked := picked || found_id;
      request_id := found_id;
      table_id := t.id;
      return next;
    end if;
  end loop;
end $$;

-- Visitors never call these directly; the website's server does, after checking the input.
revoke execute on function public.booking_problem(timestamptz) from public, anon, authenticated;
revoke execute on function public.table_slot(uuid, timestamptz) from public, anon, authenticated;
revoke execute on function public.available_tables(timestamptz, integer) from public, anon, authenticated;
revoke execute on function public.next_free_estimate(timestamptz, integer) from public, anon, authenticated;
revoke execute on function public.book_table(uuid, uuid, timestamptz, integer, text, text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.request_table(timestamptz, integer, text, text) from public, anon, authenticated;
revoke execute on function public.waiting_matches() from public, anon, authenticated;
grant execute on function public.booking_problem(timestamptz) to service_role;
grant execute on function public.table_slot(uuid, timestamptz) to authenticated, service_role;
grant execute on function public.available_tables(timestamptz, integer) to service_role;
grant execute on function public.next_free_estimate(timestamptz, integer) to service_role;
grant execute on function public.book_table(uuid, uuid, timestamptz, integer, text, text, text, timestamptz) to service_role;
grant execute on function public.request_table(timestamptz, integer, text, text) to service_role;
grant execute on function public.waiting_matches() to authenticated, service_role;

-- ---------- Table photos ----------
create policy "Staff can view table photo files" on storage.objects
  for select to authenticated
  using (bucket_id = 'table-photos' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can add table photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'table-photos' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Staff can delete table photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'table-photos' and (select public.has_role((select auth.uid()), 'admin')));

-- ---------- Starting rows ----------
insert into public.booking_settings (opens_at, last_arrival, turn_minutes) values ('07:30', '21:00', 90);
insert into public.staff_emails (email) values ('freeholdchickencafe@gmail.com');
insert into public.dining_tables (name, location, seats) values
  ('Window Table', 'Front corner', 4),
  ('Garden Table', 'Outdoor', 2),
  ('Family Table', 'Back wall', 6);