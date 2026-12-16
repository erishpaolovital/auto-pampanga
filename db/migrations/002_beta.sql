-- Beta flows: shop replies by link, claim tokens, Featured interest.

alter table quote_routes add column if not exists token text unique;
alter table quote_routes add column if not exists reply_message text;
alter table quote_routes add column if not exists declined boolean not null default false;

alter table shops add column if not exists plan text not null default 'free'
  check (plan in ('free', 'featured'));

-- Owners who tap "Featured" before payments are switched on.
create table if not exists featured_interest (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references shops(id) on delete cascade,
  contact_phone text,
  created_at  timestamptz not null default now()
);

-- Driver feedback after the job (7-day follow-up).
alter table quote_requests add column if not exists chosen_shop_id uuid references shops(id);

-- The site reads and writes only from the server with the service role key,
-- which bypasses row level security. Turning RLS on with no policies blocks
-- the public anon key from reading drivers' and owners' numbers.
do $$
declare t text;
begin
  foreach t in array array['cities','barangays','categories','services','shops','shop_categories',
    'shop_services','shop_prices','visits','photos','claims','quote_requests','quote_routes','featured_interest']
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;
