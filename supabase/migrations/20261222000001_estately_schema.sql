-- ESTATELY Real Estate Platform — Supabase Postgres Schema
-- Follows Supabase Postgres best practices: text/numeric/timestamptz types,
-- composite indexes, Row-Level Security (RLS) with TO clauses & cached auth.uid().

create table if not exists public.properties (
  id text primary key,
  slug text unique not null,
  external_key text unique not null,
  owner_user_id uuid references auth.users(id) on delete set null,
  title text not null,
  subtitle text not null default '',
  location text not null,
  city text not null,
  state text not null default '',
  neighborhood text not null default '',
  address text not null default '',
  price numeric(16, 2) not null check (price >= 0),
  currency text not null default 'USD' check (currency in ('USD', 'INR')),
  price_formatted text not null,
  listing_status text not null check (listing_status in ('buy', 'rent', 'commercial')),
  category text not null,
  availability text not null default 'Available',
  bedrooms integer not null default 0 check (bedrooms >= 0),
  bathrooms integer not null default 1 check (bathrooms >= 0),
  area_sqft integer not null default 1000 check (area_sqft > 0),
  lot_size_sqft integer,
  year_built integer not null default 2024,
  parking_spaces integer not null default 1,
  featured boolean not null default false,
  is_property_of_the_week boolean not null default false,
  badge text,
  image text not null,
  gallery jsonb not null default '[]'::jsonb,
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  amenities jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  neighborhood_highlights jsonb not null default '{}'::jsonb,
  agent_id text not null default 'agent-eleanor',
  data_source text not null default 'live_db' check (data_source in ('demo', 'live_db', 'live_api')),
  photo_source text not null default 'unsplash_demo' check (photo_source in ('unsplash_demo', 'live_api')),
  provider_name text not null default 'ESTATELY Database',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_location_idx on public.properties (location);
create index if not exists properties_status_category_idx on public.properties (listing_status, category);
create index if not exists properties_price_idx on public.properties (price);
create index if not exists properties_created_at_idx on public.properties (created_at desc);
create index if not exists properties_owner_user_id_idx on public.properties (owner_user_id);

create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  property_id text references public.properties(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  inquiry_type text not null default 'contact' check (inquiry_type in ('contact', 'property_inquiry', 'visit_request')),
  full_name text not null,
  email text not null,
  phone text not null default '',
  office text not null default '',
  preferred_date text not null default '',
  preferred_time text not null default '',
  message text not null,
  status text not null default 'received' check (status in ('received', 'reviewed', 'scheduled', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_property_id_idx on public.inquiries (property_id);
create index if not exists inquiries_user_id_idx on public.inquiries (user_id);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text unique not null,
  subscribed_at timestamptz not null default now()
);

-- Enable Row-Level Security on all public tables
alter table public.properties enable row level security;
alter table public.inquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Properties: publicly readable; authenticated users manage their own listings
create policy "properties_public_read"
  on public.properties for select
  to anon, authenticated
  using (true);

create policy "properties_authenticated_insert"
  on public.properties for insert
  to authenticated
  with check ((select auth.uid()) = owner_user_id or owner_user_id is null);

create policy "properties_owner_update"
  on public.properties for update
  to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy "properties_owner_delete"
  on public.properties for delete
  to authenticated
  using ((select auth.uid()) = owner_user_id);

-- Inquiries: public visitors & authenticated users can submit; users only read their own
create policy "inquiries_public_insert"
  on public.inquiries for insert
  to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

create policy "inquiries_owner_select"
  on public.inquiries for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Newsletter: allow public subscription inserts only (no public email list reads)
create policy "newsletter_public_insert"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (true);
