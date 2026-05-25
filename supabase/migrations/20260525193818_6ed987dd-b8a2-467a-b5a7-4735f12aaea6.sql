
-- Roles
create type public.app_role as enum ('admin', 'driver');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  phone text,
  home_address text,
  work_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- profiles policies
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Admins view all profiles" on public.profiles for select using (public.has_role(auth.uid(), 'admin'));

-- user_roles policies
create policy "Users view own roles" on public.user_roles for select using (auth.uid() = user_id);
create policy "Admins manage roles" on public.user_roles for all using (public.has_role(auth.uid(), 'admin'));

-- Traffic segments (Kigali roads)
create table public.traffic_segments (
  id text primary key,
  name text not null,
  road_code text,
  path_coords jsonb not null default '[]'::jsonb,
  congestion_level int not null default 0 check (congestion_level between 0 and 100),
  status text not null default 'clear' check (status in ('clear','slow','jam','blocked')),
  avg_speed_kmh int not null default 50,
  updated_at timestamptz not null default now()
);
alter table public.traffic_segments enable row level security;
create policy "Anyone authenticated reads segments" on public.traffic_segments for select to authenticated using (true);
create policy "Admins manage segments" on public.traffic_segments for all using (public.has_role(auth.uid(),'admin'));

-- Incidents
create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  segment_id text references public.traffic_segments(id) on delete set null,
  type text not null check (type in ('accident','closure','jam','event','hazard')),
  severity text not null default 'medium' check (severity in ('low','medium','high','critical')),
  description text,
  location text,
  lat double precision,
  lng double precision,
  active boolean not null default true,
  reported_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
alter table public.incidents enable row level security;
create policy "Authenticated reads active incidents" on public.incidents for select to authenticated using (true);
create policy "Drivers report incidents" on public.incidents for insert to authenticated with check (auth.uid() = reported_by);
create policy "Admins manage incidents" on public.incidents for all using (public.has_role(auth.uid(),'admin'));

-- Active routes
create table public.active_routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  origin text not null,
  destination text not null,
  segment_ids jsonb not null default '[]'::jsonb,
  distance_km numeric,
  eta_minutes int,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.active_routes enable row level security;
create policy "Users manage own routes" on public.active_routes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Admins view all routes" on public.active_routes for select using (public.has_role(auth.uid(),'admin'));

-- Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  route_id uuid references public.active_routes(id) on delete cascade,
  incident_id uuid references public.incidents(id) on delete cascade,
  type text not null default 'traffic',
  title text not null,
  body text,
  severity text default 'medium',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.notifications enable row level security;
create policy "Users view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "System inserts notifications" on public.notifications for insert with check (true);

-- Auto-create profile + driver role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.email)
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role) values (new.id, 'driver')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Notify drivers when an incident appears/changes on a segment of their active route
create or replace function public.notify_route_drivers()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  r record;
  sev_title text;
begin
  if new.segment_id is null or new.active = false then
    return new;
  end if;

  sev_title := case new.type
    when 'closure' then 'Road closure on your route'
    when 'accident' then 'Accident reported on your route'
    when 'jam' then 'Heavy traffic on your route'
    when 'hazard' then 'Hazard on your route'
    else 'Update on your route' end;

  for r in
    select ar.id, ar.user_id, ar.name
    from public.active_routes ar
    where ar.is_active = true
      and ar.segment_ids ? new.segment_id
  loop
    insert into public.notifications (user_id, route_id, incident_id, type, title, body, severity)
    values (
      r.user_id, r.id, new.id, new.type, sev_title,
      coalesce(new.description, new.location, 'Tap to view alternative routes'),
      new.severity
    );
  end loop;
  return new;
end;
$$;

drop trigger if exists incidents_notify on public.incidents;
create trigger incidents_notify
  after insert or update on public.incidents
  for each row execute function public.notify_route_drivers();

-- updated_at trigger for profiles & segments
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger segments_touch before update on public.traffic_segments
  for each row execute function public.touch_updated_at();

-- Realtime
alter publication supabase_realtime add table public.traffic_segments;
alter publication supabase_realtime add table public.incidents;
alter publication supabase_realtime add table public.notifications;
alter table public.traffic_segments replica identity full;
alter table public.incidents replica identity full;
alter table public.notifications replica identity full;
