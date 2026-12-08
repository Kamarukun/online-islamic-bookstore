create extension if not exists pgcrypto;

create type public.app_role as enum (
  'customer',
  'wholesale_buyer',
  'partner_educator',
  'content_curator',
  'catalog_admin',
  'warehouse_admin',
  'partnership_admin',
  'finance_admin',
  'customer_service',
  'super_admin',
  'business_owner'
);

create type public.order_status as enum (
  'pending_payment', 'partially_paid', 'paid', 'processing', 'shipped',
  'completed', 'cancelled', 'refunded'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null
);

create table public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  country text
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  arabic_title text,
  author text not null,
  editor text,
  publisher_id uuid references public.publishers(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  school text,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  paper_type text not null default 'bookpaper',
  cover_type text not null default 'soft_cover',
  volume_count smallint not null default 1 check (volume_count > 0),
  description text,
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price is null or compare_at_price >= price),
  stock integer not null default 0 check (stock >= 0),
  popularity integer not null default 0,
  cover_path text,
  published_at date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.book_metadata (
  book_id uuid primary key references public.books(id) on delete cascade,
  isbn text unique,
  language text not null default 'ar',
  page_count integer check (page_count is null or page_count > 0),
  dimensions jsonb not null default '{}'::jsonb,
  bibliography jsonb not null default '{}'::jsonb,
  fihris jsonb not null default '[]'::jsonb
);

create table public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  level text not null,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.roadmap_steps (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  position integer not null check (position > 0),
  title text not null,
  learning_objective text,
  duration_weeks smallint check (duration_weeks is null or duration_weeks > 0),
  unique (roadmap_id, position)
);

create table public.loyalty_wallets (
  customer_id uuid primary key references public.profiles(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount <> 0),
  reason text not null,
  order_id uuid,
  created_at timestamptz not null default now()
);

create table public.partnerships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization_name text not null,
  partnership_type text not null check (partnership_type in ('educator', 'institution')),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected', 'suspended')),
  document_path text,
  discount_percent numeric(5,2) not null default 0 check (discount_percent between 0 and 100),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  bundle_type text not null check (bundle_type in ('custom', 'curriculum', 'wholesale')),
  price integer not null check (price >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.bundle_items (
  bundle_id uuid not null references public.bundles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  primary key (bundle_id, book_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'pending_payment',
  subtotal integer not null check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  discount integer not null default 0 check (discount >= 0),
  total integer not null check (total >= 0),
  currency char(3) not null default 'IDR',
  shipping_address jsonb not null,
  shipping_method text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount <= subtotal),
  check (total = subtotal + shipping_fee - discount)
);

alter table public.loyalty_transactions
  add constraint loyalty_transactions_order_fk
  foreign key (order_id) references public.orders(id) on delete set null;

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  bundle_id uuid references public.bundles(id) on delete set null,
  item_title text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),
  unique (order_id, book_id, bundle_id),
  check (num_nonnulls(book_id, bundle_id) = 1)
);

create table public.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete restrict,
  order_id uuid references public.orders(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  status text not null default 'reserved' check (status in ('reserved', 'committed', 'released', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.preorders (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete restrict,
  bundle_id uuid references public.bundles(id) on delete restrict,
  academic_year text not null,
  open_at timestamptz not null,
  close_at timestamptz not null,
  estimated_release date,
  deposit_percent numeric(5,2) not null check (deposit_percent > 0 and deposit_percent <= 100),
  status text not null default 'scheduled' check (status in ('scheduled', 'open', 'closed', 'fulfilled', 'cancelled')),
  check (close_at > open_at),
  check (num_nonnulls(book_id, bundle_id) = 1)
);

create table public.order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  payment_type text not null check (payment_type in ('deposit', 'settlement', 'refund')),
  amount integer not null check (amount > 0),
  provider text not null,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  is_mock boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.partnership_orders (
  order_id uuid primary key references public.orders(id) on delete cascade,
  partnership_id uuid not null references public.partnerships(id) on delete restrict,
  buyer_count integer not null default 1 check (buyer_count > 0),
  institution_name text
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (book_id, customer_id)
);

create index books_published_category_idx on public.books (category_id, published_at desc) where is_published;
create index books_search_idx on public.books using gin (
  to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(arabic_title, '') || ' ' || coalesce(author, ''))
);
create index books_price_stock_idx on public.books (price, stock) where is_published;
create index orders_customer_created_idx on public.orders (customer_id, created_at desc);
create index payments_order_status_idx on public.order_payments (order_id, status);
create index reservations_book_expiry_idx on public.stock_reservations (book_id, expires_at) where status = 'reserved';
create index loyalty_transactions_customer_date_idx on public.loyalty_transactions (customer_id, created_at desc);
create index partnerships_status_created_idx on public.partnerships (status, created_at desc);
create index roadmap_steps_roadmap_position_idx on public.roadmap_steps (roadmap_id, position);

create function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create function public.has_any_role(allowed_roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = any(allowed_roles), false)
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.publishers enable row level security;
alter table public.books enable row level security;
alter table public.book_metadata enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_steps enable row level security;
alter table public.loyalty_wallets enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.partnerships enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.stock_reservations enable row level security;
alter table public.preorders enable row level security;
alter table public.order_payments enable row level security;
alter table public.partnership_orders enable row level security;
alter table public.reviews enable row level security;

create policy "Profiles readable by owner and privileged staff"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_any_role(array['super_admin', 'business_owner', 'customer_service']::public.app_role[]));
create policy "Users update own basic profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = public.current_app_role());

create policy "Published books visible to everyone"
  on public.books for select to anon, authenticated using (is_published);
create policy "Catalog staff manage books"
  on public.books for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Categories and publishers are publicly readable"
  on public.categories for select to anon, authenticated using (true);
create policy "Catalog staff manage categories"
  on public.categories for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Publishers are publicly readable"
  on public.publishers for select to anon, authenticated using (true);
create policy "Catalog staff manage publishers"
  on public.publishers for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Published book metadata is public"
  on public.book_metadata for select to anon, authenticated
  using (exists (select 1 from public.books b where b.id = book_id and b.is_published));
create policy "Catalog staff manage book metadata"
  on public.book_metadata for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Curators manage roadmaps"
  on public.roadmaps for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));
create policy "Published roadmaps are public"
  on public.roadmaps for select to anon, authenticated using (is_published);
create policy "Roadmap steps follow roadmap visibility"
  on public.roadmap_steps for select to anon, authenticated
  using (exists (select 1 from public.roadmaps r where r.id = roadmap_id and r.is_published));
create policy "Curators manage roadmap steps"
  on public.roadmap_steps for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));

create policy "Customers read own wallet"
  on public.loyalty_wallets for select to authenticated using (customer_id = (select auth.uid()));
create policy "Customers read own coin ledger"
  on public.loyalty_transactions for select to authenticated using (customer_id = (select auth.uid()));
create policy "Customers read own orders"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()) or public.has_any_role(array['customer_service', 'finance_admin', 'warehouse_admin', 'super_admin', 'business_owner']::public.app_role[]));
create policy "Order items visible to order owner or staff"
  on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.customer_id = (select auth.uid()) or public.has_any_role(array['customer_service', 'finance_admin', 'warehouse_admin', 'super_admin']::public.app_role[]))));
create policy "Verified partners view own partnership"
  on public.partnerships for select to authenticated
  using (user_id = (select auth.uid()) or public.has_any_role(array['partnership_admin', 'super_admin']::public.app_role[]));
create policy "Users submit partnership applications"
  on public.partnerships for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Partnership staff review applications"
  on public.partnerships for update to authenticated
  using (public.has_any_role(array['partnership_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['partnership_admin', 'super_admin']::public.app_role[]));
create policy "Published bundles visible"
  on public.bundles for select to anon, authenticated using (is_published);
create policy "Catalog staff manage bundles"
  on public.bundles for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Published bundle items are visible"
  on public.bundle_items for select to anon, authenticated
  using (exists (select 1 from public.bundles b where b.id = bundle_id and b.is_published));
create policy "Catalog staff manage bundle items"
  on public.bundle_items for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
create policy "Published preorders visible"
  on public.preorders for select to anon, authenticated
  using (status = 'open' and now() between open_at and close_at);
create policy "Catalog and finance staff manage preorders"
  on public.preorders for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'finance_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'finance_admin', 'super_admin']::public.app_role[]));
create policy "Warehouse staff manage stock reservations"
  on public.stock_reservations for all to authenticated
  using (public.has_any_role(array['warehouse_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['warehouse_admin', 'super_admin']::public.app_role[]));
create policy "Customers and finance staff read payment records"
  on public.order_payments for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select auth.uid()))
    or public.has_any_role(array['finance_admin', 'super_admin', 'business_owner']::public.app_role[]));
create policy "Finance staff manage payment records"
  on public.order_payments for all to authenticated
  using (public.has_any_role(array['finance_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['finance_admin', 'super_admin']::public.app_role[]));
create policy "Partnership buyers and staff read collective orders"
  on public.partnership_orders for select to authenticated
  using (
    exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select auth.uid()))
    or public.has_any_role(array['partnership_admin', 'customer_service', 'super_admin']::public.app_role[])
  );
create policy "Customers read own reviews"
  on public.reviews for select to authenticated
  using (customer_id = (select auth.uid()) or is_published);
create policy "Customers create own reviews"
  on public.reviews for insert to authenticated with check (customer_id = (select auth.uid()));
create policy "Curators moderate reviews"
  on public.reviews for update to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));

-- Role assignments, payment state, coin grants, and inventory changes must be
-- performed by trusted server code or narrowly scoped database functions.
revoke all on function public.current_app_role() from public;
grant execute on function public.current_app_role() to anon, authenticated;
revoke all on function public.has_any_role(public.app_role[]) from public;
grant execute on function public.has_any_role(public.app_role[]) to authenticated;
