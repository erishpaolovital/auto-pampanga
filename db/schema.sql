-- Auto Pampanga database schema (Postgres / Supabase)
-- Phase 0: cars, San Fernando. Built from the "Listing standard" in the roadmap.

create extension if not exists "pgcrypto";

-- Reference data -------------------------------------------------------------

create table cities (
  id          serial primary key,
  name        text not null,              -- 'San Fernando'
  province    text not null,              -- 'Pampanga'
  slug        text not null unique        -- 'san-fernando-pampanga'
);

create table barangays (
  id          serial primary key,
  city_id     int not null references cities(id),
  name        text not null,
  slug        text not null,
  unique (city_id, slug)
);

create table categories (
  id          serial primary key,
  name        text not null,              -- 'Car aircon'
  slug        text not null unique        -- 'car-aircon'
);

create table services (
  id          serial primary key,
  category_id int not null references categories(id),
  name        text not null,              -- 'Aircon cleaning'
  slug        text not null unique
);

-- vehicle_type exists from day one so motorcycles can be added later.
create type vehicle_type as enum ('car', 'motorcycle', 'truck');

create type listing_status as enum ('listed', 'verified', 'claimed', 'closed');

-- Shops ---------------------------------------------------------------------

create table shops (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  name              text not null,
  address           text,
  barangay_id       int references barangays(id),
  city_id           int not null references cities(id),
  lat               double precision,
  lng               double precision,
  google_place_id   text unique,
  facebook_url      text,
  phone             text,
  messenger_url     text,
  viber             text,
  hours             jsonb,                 -- {"mon":["08:00","17:00"], ...}
  payment_methods   text[] default '{}',    -- cash, gcash, maya, card
  vehicle_types     vehicle_type[] not null default '{car}',
  specialties       text[] default '{}',    -- 'Toyota', 'diesel', 'Mitsubishi'
  status            listing_status not null default 'listed',
  last_verified_at  date,                   -- drops back to 'listed' after 6 months
  claimed_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table shop_categories (
  shop_id     uuid references shops(id) on delete cascade,
  category_id int references categories(id),
  primary key (shop_id, category_id)
);

create table shop_services (
  shop_id     uuid references shops(id) on delete cascade,
  service_id  int references services(id),
  primary key (shop_id, service_id)
);

-- Price ranges the owner or the visit reports, in pesos.
create table shop_prices (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references shops(id) on delete cascade,
  service_id  int not null references services(id),
  min_php     int,
  max_php     int,
  vehicle_note text,                        -- 'sedan', 'SUV', 'depends on model'
  source      text not null check (source in ('owner', 'visit', 'quote')),
  observed_on date not null default current_date
);

-- Field visits ---------------------------------------------------------------

create table visits (
  id            uuid primary key default gen_random_uuid(),
  shop_id       uuid not null references shops(id) on delete cascade,
  visited_on    date not null,
  visited_by    text not null,              -- you, later scouts
  shop_open     boolean,                    -- was it operating?
  spoke_to      text,                       -- 'owner', 'staff', 'none'
  notes         text,
  voice_note_url text,
  claim_card_given boolean default false,
  created_at    timestamptz not null default now()
);

create table photos (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references shops(id) on delete cascade,
  visit_id    uuid references visits(id) on delete set null,
  storage_path text not null,
  kind        text check (kind in ('storefront', 'work_area', 'signage', 'other')),
  taken_on    date,
  is_public   boolean not null default true
);

-- Claims ---------------------------------------------------------------------

create table claims (
  id            uuid primary key default gen_random_uuid(),
  shop_id       uuid not null references shops(id) on delete cascade,
  token         text not null unique,       -- one-time claim link
  contact_name  text,
  contact_phone text,
  lead_channel  text check (lead_channel in ('messenger', 'sms', 'viber')),
  status        text not null default 'sent' check (status in ('sent', 'opened', 'claimed', 'expired')),
  sent_at       timestamptz not null default now(),
  claimed_at    timestamptz
);

-- Quote requests (leads) -----------------------------------------------------

create table quote_requests (
  id            uuid primary key default gen_random_uuid(),
  city_id       int not null references cities(id),
  barangay_id   int references barangays(id),
  category_id   int references categories(id),
  vehicle_make  text,
  vehicle_model text,
  vehicle_year  int,
  problem       text not null,
  photo_path    text,
  driver_name   text,
  driver_phone  text not null,
  consent_at    timestamptz not null,       -- Data Privacy Act consent
  status        text not null default 'new' check (status in ('new', 'routed', 'answered', 'done', 'cancelled')),
  created_at    timestamptz not null default now()
);

create table quote_routes (
  id              uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references quote_requests(id) on delete cascade,
  shop_id         uuid not null references shops(id),
  sent_via        text check (sent_via in ('messenger', 'sms', 'viber', 'manual')),
  sent_at         timestamptz not null default now(),
  replied_at      timestamptz,
  quoted_min_php  int,
  quoted_max_php  int,
  job_done        boolean,                  -- from the 7-day follow-up
  rating          int check (rating between 1 and 5),
  review          text
);

create index on shops (city_id, status);
create index on quote_requests (status, created_at);

-- Changes after the first version live in db/migrations/, applied in order.
