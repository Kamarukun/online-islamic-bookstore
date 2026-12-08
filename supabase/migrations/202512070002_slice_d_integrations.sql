create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists is_verified_partner boolean not null default false,
  add column if not exists koin_ilmu_balance bigint not null default 0
    check (koin_ilmu_balance >= 0);

create table if not exists public.partnership_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization_name text not null check (length(trim(organization_name)) between 2 and 180),
  application_type text not null check (application_type in ('partner_educator', 'wholesale_buyer')),
  message text,
  document_path text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.book_variants (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  sku text not null unique,
  label text not null,
  paper_type text not null,
  cover_type text not null,
  unit_price integer not null check (unit_price >= 0),
  stock_available integer not null default 0 check (stock_available >= 0),
  stock_reserved integer not null default 0 check (stock_reserved >= 0),
  preorder_capacity integer not null default 0 check (preorder_capacity >= 0),
  preorder_reserved integer not null default 0 check (preorder_reserved >= 0),
  weight_grams integer not null default 1 check (weight_grams > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (book_id, label),
  check (preorder_reserved <= preorder_capacity)
);

create table if not exists public.book_fihris (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  position integer not null check (position > 0),
  title_arabic text,
  title_latin text not null,
  start_page integer check (start_page is null or start_page > 0),
  unique (book_id, position)
);

create table if not exists public.learning_roadmaps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  level text not null,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.roadmap_books (
  roadmap_id uuid not null references public.learning_roadmaps(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  position integer not null check (position > 0),
  learning_objective text,
  duration_weeks smallint check (duration_weeks is null or duration_weeks > 0),
  primary key (roadmap_id, position),
  unique (roadmap_id, book_id)
);

create table if not exists public.wholesale_price_tiers (
  id uuid primary key default gen_random_uuid(),
  minimum_units integer not null check (minimum_units > 0),
  discount_percent numeric(5,2) not null check (discount_percent between 0 and 100),
  book_id uuid references public.books(id) on delete cascade,
  is_active boolean not null default true,
  unique (book_id, minimum_units)
);

alter table public.orders
  add column if not exists payment_plan text not null default 'full'
    check (payment_plan in ('full', 'down_payment', 'pre_order')),
  add column if not exists deposit_percent numeric(5,2)
    check (deposit_percent is null or deposit_percent between 0 and 100),
  add column if not exists amount_due_now integer not null default 0 check (amount_due_now >= 0),
  add column if not exists amount_paid integer not null default 0 check (amount_paid >= 0),
  add column if not exists balance_due integer not null default 0 check (balance_due >= 0),
  add column if not exists coins_redeemed bigint not null default 0 check (coins_redeemed >= 0),
  add column if not exists coin_discount_amount integer not null default 0 check (coin_discount_amount >= 0),
  add column if not exists reservation_expires_at timestamptz;

alter table public.order_items
  add column if not exists variant_id uuid references public.book_variants(id) on delete set null,
  add column if not exists reservation_type text not null default 'full'
    check (reservation_type in ('full', 'down_payment', 'pre_order'));

alter table public.order_items
  drop constraint if exists order_items_order_id_book_id_bundle_id_key;
create unique index if not exists order_items_order_variant_idx
  on public.order_items (order_id, variant_id) where variant_id is not null;

create table if not exists public.koin_ilmu_transactions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount <> 0),
  reason text not null,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, book_id)
);

create table if not exists public.curricula (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text,
  academic_year text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.curriculum_books (
  curriculum_id uuid not null references public.curricula(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  primary key (curriculum_id, book_id)
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (length(trim(subject)) between 3 and 180),
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partnership_applications_status_idx
  on public.partnership_applications (status, created_at desc);
create index if not exists book_variants_book_active_idx
  on public.book_variants (book_id) where is_active;
create index if not exists roadmap_books_book_idx on public.roadmap_books (book_id);
create index if not exists koin_ilmu_transactions_profile_date_idx
  on public.koin_ilmu_transactions (profile_id, created_at desc);
create index if not exists support_tickets_status_idx
  on public.support_tickets (status, updated_at desc);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Pelanggan'
    ),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;

revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

revoke insert, update, delete on public.partnership_applications from anon, authenticated;
grant insert (user_id, organization_name, application_type, message, document_path)
  on public.partnership_applications to authenticated;

drop policy if exists "Users submit partnership applications" on public.partnerships;
create policy "Users submit partnership applications"
  on public.partnerships for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and discount_percent = 0
    and reviewed_by is null
    and reviewed_at is null
  );
drop policy if exists "Customers create own reviews" on public.reviews;
create policy "Customers create own reviews"
  on public.reviews for insert to authenticated
  with check (customer_id = (select auth.uid()) and is_published = false);

create or replace function public.create_order_atomic(
  p_items jsonb,
  p_shipping_address jsonb,
  p_shipping_method text,
  p_payment_plan text,
  p_distance_km numeric default 0,
  p_coins_to_redeem bigint default 0,
  p_deposit_percent numeric default 30
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_variant public.book_variants%rowtype;
  v_line jsonb;
  v_order_id uuid := gen_random_uuid();
  v_subtotal bigint := 0;
  v_unit_count integer := 0;
  v_total bigint;
  v_coins bigint := 0;
  v_coin_discount bigint := 0;
  v_pricing_discount bigint := 0;
  v_discount_percent numeric := 0;
  v_shipping_fee integer := 0;
  v_weight_grams bigint := 0;
  v_due bigint;
  v_balance bigint;
  v_quantity integer;
  v_reservation_expires timestamptz;
  v_number text;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) = 0
    or jsonb_array_length(p_items) > 30 then
    raise exception 'Order items are required';
  end if;
  if p_shipping_address is null or jsonb_typeof(p_shipping_address) <> 'object'
    or octet_length(p_shipping_address::text) > 10000
    or not (p_shipping_address ?& array['name', 'phone', 'street', 'city', 'province', 'postalCode']) then
    raise exception 'Shipping address is required';
  end if;
  if p_shipping_method is null or p_shipping_method not in ('regular', 'cargo') then
    raise exception 'Invalid shipping method';
  end if;
  if p_payment_plan is null or p_payment_plan not in ('full', 'down_payment', 'pre_order') then
    raise exception 'Invalid payment plan';
  end if;
  if p_distance_km is null or p_distance_km < 0 or p_distance_km > 6000
    or p_coins_to_redeem is null or p_coins_to_redeem < 0
    or p_coins_to_redeem > 1000000 then
    raise exception 'Invalid shipping distance or coin amount';
  end if;
  if p_payment_plan <> 'full' and
    (p_deposit_percent is null or p_deposit_percent <= 0 or p_deposit_percent > 100) then
    raise exception 'Invalid deposit percentage';
  end if;

  select * into v_profile from public.profiles where id = v_user_id for update;
  if not found then raise exception 'Profile not found'; end if;
  if v_profile.role not in ('customer', 'wholesale_buyer', 'partner_educator', 'super_admin') then
    raise exception 'Account role cannot place orders';
  end if;
  v_number := 'DI-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 12));
  insert into public.orders (
    id, order_number, customer_id, status, subtotal, shipping_fee, discount, total,
    shipping_address, shipping_method, payment_plan, deposit_percent, amount_due_now,
    amount_paid, balance_due, coins_redeemed
  ) values (
    v_order_id, v_number, v_user_id, 'pending_payment', 0, 0, 0, 0,
    p_shipping_address, p_shipping_method, p_payment_plan,
    case when p_payment_plan = 'full' then null else p_deposit_percent end,
    0, 0, 0, 0
  );

  for v_line in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_line) <> 'object'
      or v_line ->> 'variant_id' is null
      or v_line ->> 'quantity' is null then
      raise exception 'Invalid order item';
    end if;
    v_quantity := (v_line ->> 'quantity')::integer;
    if v_quantity < 1 or v_quantity > 100 then raise exception 'Invalid item quantity'; end if;
    select v.* into v_variant
      from public.book_variants v
      where v.id = (v_line ->> 'variant_id')::uuid
        and v.is_active
        and exists (
          select 1 from public.books b where b.id = v.book_id and b.is_published
        )
      for update of v;
    if not found then raise exception 'Book variant unavailable'; end if;

    if p_payment_plan = 'pre_order' then
      if v_variant.preorder_capacity - v_variant.preorder_reserved < v_quantity then
        raise exception 'Pre-order capacity exceeded';
      end if;
      update public.book_variants
        set preorder_reserved = preorder_reserved + v_quantity, stock_reserved = stock_reserved + v_quantity,
            updated_at = now()
        where id = v_variant.id;
    else
      if v_variant.stock_available < v_quantity then raise exception 'Insufficient stock'; end if;
      if p_payment_plan = 'full' then
        update public.book_variants
          set stock_available = stock_available - v_quantity, updated_at = now()
          where id = v_variant.id;
      else
        update public.book_variants
          set stock_available = stock_available - v_quantity, stock_reserved = stock_reserved + v_quantity,
              updated_at = now()
          where id = v_variant.id;
      end if;
    end if;
    v_subtotal := v_subtotal + v_variant.unit_price::bigint * v_quantity;
    v_unit_count := v_unit_count + v_quantity;
    v_weight_grams := v_weight_grams + v_variant.weight_grams::bigint * v_quantity;
    insert into public.order_items (
      order_id, book_id, variant_id, item_title, quantity, unit_price, reservation_type
    )
    select v_order_id, b.id, v_variant.id, b.title || ' — ' || v_variant.label,
           v_quantity, v_variant.unit_price, p_payment_plan
    from public.books b where b.id = v_variant.book_id;
  end loop;

  if p_shipping_method = 'regular' and v_weight_grams > 5000 then
    raise exception 'Order weight exceeds regular shipping limit';
  end if;
  if p_shipping_method = 'regular' then
    v_shipping_fee := ceil(8000 + ceil(v_weight_grams::numeric / 1000) * 2000 + p_distance_km * 100)::integer;
  else
    v_shipping_fee := ceil(20000 + ceil(v_weight_grams::numeric / 1000) * 1500 + p_distance_km * 100)::integer;
  end if;

  if v_profile.role = 'wholesale_buyer' then
    select coalesce((
      select tier.discount_percent
      from public.wholesale_price_tiers tier
      where tier.is_active and tier.book_id is null and tier.minimum_units <= v_unit_count
      order by tier.minimum_units desc
      limit 1
    ), 0) into v_discount_percent;
    v_pricing_discount := floor(v_subtotal * v_discount_percent / 100)::bigint;
  elsif v_profile.role = 'partner_educator' and v_profile.is_verified_partner then
    v_discount_percent := 15;
    v_pricing_discount := floor(v_subtotal * v_discount_percent / 100)::bigint;
  end if;

  v_total := v_subtotal + v_shipping_fee - v_pricing_discount;
  v_coins := least(
    p_coins_to_redeem,
    v_profile.koin_ilmu_balance,
    floor((v_subtotal - v_pricing_discount) * 0.20 / 1000)::bigint
  );
  v_coin_discount := v_coins * 1000;
  v_total := v_total - v_coin_discount;
  v_due := case when p_payment_plan = 'full'
    then v_total else ceil(v_total * p_deposit_percent / 100)::bigint end;
  v_balance := v_total;
  v_reservation_expires := case when p_payment_plan = 'full' then null
    else now() + case when p_payment_plan = 'pre_order' then interval '7 days' else interval '24 hours' end
    end;
  update public.orders set subtotal = v_subtotal, shipping_fee = v_shipping_fee,
    discount = v_pricing_discount + v_coin_discount, total = v_total,
    amount_due_now = v_due, balance_due = v_balance,
    coins_redeemed = v_coins, coin_discount_amount = v_coin_discount,
    reservation_expires_at = v_reservation_expires
    where id = v_order_id;

  if v_coins > 0 then
    update public.profiles set koin_ilmu_balance = koin_ilmu_balance - v_coins where id = v_user_id;
    insert into public.koin_ilmu_transactions (profile_id, amount, reason, order_id)
    values (v_user_id, -v_coins, 'Penukaran Koin Ilmu', v_order_id);
  end if;

  return v_order_id;
end;
$$;

create or replace function public.settle_order_dp_or_refund(
  p_order_id uuid,
  p_action text,
  p_amount integer default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.app_role;
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
  v_amount integer;
  v_expected_amount integer;
  v_remaining integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select role into v_role from public.profiles where id = auth.uid();
  if v_role is null or v_role not in ('finance_admin', 'super_admin') then
    raise exception 'Finance role required';
  end if;
  if p_action not in ('settle', 'complete', 'cancel', 'refund') then raise exception 'Invalid order action'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;

  if p_action in ('settle', 'complete') then
    if v_order.status in ('cancelled', 'refunded', 'completed') then raise exception 'Order cannot be settled'; end if;
    if v_order.balance_due = 0 and p_action = 'settle' then raise exception 'Order has no remaining balance'; end if;
    v_expected_amount := case
      when v_order.amount_paid = 0 then v_order.amount_due_now
      else v_order.balance_due
    end;
    v_amount := coalesce(p_amount, v_expected_amount);
    if v_amount <> v_expected_amount or v_amount > v_order.balance_due then
      raise exception 'Payment amount must match the amount due';
    end if;
    v_remaining := v_order.balance_due - v_amount;
    if p_action = 'complete' and v_remaining <> 0 then raise exception 'Order still has a balance due'; end if;
    update public.orders set amount_paid = amount_paid + v_amount, balance_due = v_remaining,
      status = case
        when p_action = 'complete' then 'completed'::public.order_status
        when v_remaining = 0 then 'paid'::public.order_status
        when amount_paid = 0 and payment_plan <> 'full' then 'partially_paid'::public.order_status
        else status
      end,
      updated_at = now()
      where id = p_order_id;
    if v_amount > 0 then
      insert into public.order_payments (order_id, payment_type, amount, provider, status, is_mock)
      values (
        p_order_id,
        case when v_order.amount_paid = 0 and v_order.payment_plan <> 'full'
          then 'deposit' else 'settlement' end,
        v_amount, 'manual', 'succeeded', false
      );
    end if;
    if v_remaining = 0 then
      for v_item in select * from public.order_items where order_id = p_order_id and variant_id is not null loop
        if v_item.reservation_type <> 'full' then
          update public.book_variants
          set stock_reserved = greatest(0, stock_reserved - v_item.quantity),
              preorder_reserved = case when v_item.reservation_type = 'pre_order'
                then greatest(0, preorder_reserved - v_item.quantity) else preorder_reserved end,
              updated_at = now()
          where id = v_item.variant_id;
        end if;
      end loop;
    end if;
  else
    if v_order.status in ('cancelled', 'refunded', 'shipped')
      or (v_order.status = 'completed' and p_action = 'cancel') then
      raise exception 'Order cannot be cancelled or refunded';
    end if;
    for v_item in select * from public.order_items where order_id = p_order_id and variant_id is not null loop
      update public.book_variants
      set stock_available = case when v_item.reservation_type = 'pre_order'
            then stock_available else stock_available + v_item.quantity end,
          stock_reserved = case when v_item.reservation_type = 'full'
            then stock_reserved else greatest(0, stock_reserved - v_item.quantity) end,
          preorder_reserved = case when v_item.reservation_type = 'pre_order'
            then greatest(0, preorder_reserved - v_item.quantity) else preorder_reserved end,
          updated_at = now()
      where id = v_item.variant_id;
    end loop;
    if v_order.coins_redeemed > 0 then
      update public.profiles
        set koin_ilmu_balance = koin_ilmu_balance + v_order.coins_redeemed
        where id = v_order.customer_id;
      insert into public.koin_ilmu_transactions (profile_id, amount, reason, order_id)
        values (v_order.customer_id, v_order.coins_redeemed, 'Pengembalian Koin Ilmu', p_order_id);
    end if;
    update public.orders set status = case when p_action = 'refund'
      then 'refunded'::public.order_status else 'cancelled'::public.order_status end,
      updated_at = now()
      where id = p_order_id;
    if v_order.amount_paid > 0 then
      insert into public.order_payments (order_id, payment_type, amount, provider, status, is_mock)
      values (p_order_id, 'refund', v_order.amount_paid, 'manual', 'refunded', false);
    end if;
  end if;
end;
$$;

create or replace function public.review_partnership_application(
  p_application_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.app_role;
  v_application public.partnership_applications%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select role into v_role from public.profiles where id = auth.uid();
  if v_role is null or v_role not in ('partnership_admin', 'super_admin') then
    raise exception 'Partnership role required';
  end if;
  if p_decision not in ('approved', 'rejected') then raise exception 'Invalid decision'; end if;
  select * into v_application from public.partnership_applications
    where id = p_application_id and status = 'pending' for update;
  if not found then raise exception 'Pending application not found'; end if;

  update public.partnership_applications
    set status = p_decision, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_application_id;
  if p_decision = 'approved' then
    update public.profiles
      set role = v_application.application_type::public.app_role,
          is_verified_partner = (v_application.application_type = 'partner_educator'),
          updated_at = now()
      where id = v_application.user_id;
    if v_application.application_type = 'partner_educator' then
      insert into public.partnerships (
        user_id, organization_name, partnership_type, status, reviewed_by, reviewed_at
      ) values (
        v_application.user_id, v_application.organization_name, 'educator',
        'verified', auth.uid(), now()
      );
    end if;
  end if;
end;
$$;

revoke all on function public.create_order_atomic(jsonb, jsonb, text, text, numeric, bigint, numeric) from public, anon;
revoke all on function public.settle_order_dp_or_refund(uuid, text, integer) from public, anon;
revoke all on function public.review_partnership_application(uuid, text) from public, anon;
grant execute on function public.create_order_atomic(jsonb, jsonb, text, text, numeric, bigint, numeric) to authenticated;
grant execute on function public.settle_order_dp_or_refund(uuid, text, integer) to authenticated;
grant execute on function public.review_partnership_application(uuid, text) to authenticated;

alter table public.partnership_applications enable row level security;
alter table public.book_variants enable row level security;
alter table public.book_fihris enable row level security;
alter table public.learning_roadmaps enable row level security;
alter table public.roadmap_books enable row level security;
alter table public.wholesale_price_tiers enable row level security;
alter table public.koin_ilmu_transactions enable row level security;
alter table public.wishlists enable row level security;
alter table public.curricula enable row level security;
alter table public.curriculum_books enable row level security;
alter table public.support_tickets enable row level security;

drop policy if exists "Profiles readable by owner and privileged staff" on public.profiles;
create policy "Profiles readable by owner and privileged staff"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_any_role(array[
    'super_admin', 'business_owner', 'customer_service', 'partnership_admin', 'finance_admin'
  ]::public.app_role[]));
drop policy if exists "Users update own basic profile" on public.profiles;
create policy "Users update own basic profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "Published books visible to everyone" on public.books;
create policy "Published books visible to everyone" on public.books for select to anon, authenticated using (is_published);
drop policy if exists "Catalog staff manage books" on public.books;
create policy "Catalog staff manage books" on public.books for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));

drop policy if exists "Published variants readable" on public.book_variants;
create policy "Published variants readable" on public.book_variants for select to anon, authenticated
  using (is_active and exists (select 1 from public.books b where b.id = book_id and b.is_published));
drop policy if exists "Catalog admins manage variants" on public.book_variants;
create policy "Catalog admins manage variants" on public.book_variants for all to authenticated
  using (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['catalog_admin', 'super_admin']::public.app_role[]));
drop policy if exists "Published fihris readable" on public.book_fihris;
create policy "Published fihris readable" on public.book_fihris for select to anon, authenticated
  using (exists (select 1 from public.books b where b.id = book_id and b.is_published));
drop policy if exists "Curators manage fihris" on public.book_fihris;
create policy "Curators manage fihris" on public.book_fihris for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));

drop policy if exists "Published learning roadmaps readable" on public.learning_roadmaps;
create policy "Published learning roadmaps readable" on public.learning_roadmaps for select to anon, authenticated
  using (is_published);
drop policy if exists "Curators manage learning roadmaps" on public.learning_roadmaps;
create policy "Curators manage learning roadmaps" on public.learning_roadmaps for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));
drop policy if exists "Books in published roadmaps readable" on public.roadmap_books;
create policy "Books in published roadmaps readable" on public.roadmap_books for select to anon, authenticated
  using (exists (select 1 from public.learning_roadmaps r where r.id = roadmap_id and r.is_published));
drop policy if exists "Curators manage roadmap books" on public.roadmap_books;
create policy "Curators manage roadmap books" on public.roadmap_books for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));
drop policy if exists "Active wholesale tiers readable" on public.wholesale_price_tiers;
create policy "Active wholesale tiers readable" on public.wholesale_price_tiers for select to authenticated
  using (is_active);
drop policy if exists "Partnership staff manage wholesale tiers" on public.wholesale_price_tiers;
create policy "Partnership staff manage wholesale tiers" on public.wholesale_price_tiers for all to authenticated
  using (public.has_any_role(array['partnership_admin', 'catalog_admin', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['partnership_admin', 'catalog_admin', 'super_admin']::public.app_role[]));

drop policy if exists "Users read own applications" on public.partnership_applications;
create policy "Users read own applications" on public.partnership_applications for select to authenticated
  using (user_id = (select auth.uid()) or public.has_any_role(array['partnership_admin', 'super_admin']::public.app_role[]));
drop policy if exists "Users create own applications" on public.partnership_applications;
create policy "Users create own applications" on public.partnership_applications for insert to authenticated
  with check (
    user_id = (select auth.uid()) and status = 'pending'
    and reviewed_by is null and reviewed_at is null
  );
drop policy if exists "Partnership admins read all applications" on public.partnership_applications;
drop policy if exists "Users read own coin ledger" on public.koin_ilmu_transactions;
drop policy if exists "Users and finance read coin ledger" on public.koin_ilmu_transactions;
create policy "Users and finance read coin ledger" on public.koin_ilmu_transactions for select to authenticated
  using (
    profile_id = (select auth.uid())
    or public.has_any_role(array['finance_admin', 'super_admin', 'business_owner']::public.app_role[])
  );
drop policy if exists "Order items visible to order owner or staff" on public.order_items;
create policy "Order items visible to order owner or staff" on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (
        o.customer_id = (select auth.uid())
        or public.has_any_role(array[
          'customer_service', 'finance_admin', 'warehouse_admin', 'super_admin', 'business_owner'
        ]::public.app_role[])
      )
    )
  );
drop policy if exists "Users manage own wishlist" on public.wishlists;
create policy "Users manage own wishlist" on public.wishlists for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
drop policy if exists "Users read own support tickets" on public.support_tickets;
create policy "Users read own support tickets" on public.support_tickets for select to authenticated
  using (profile_id = (select auth.uid()) or public.has_any_role(array['customer_service', 'super_admin']::public.app_role[]));
drop policy if exists "Users create own support tickets" on public.support_tickets;
create policy "Users create own support tickets" on public.support_tickets for insert to authenticated
  with check (profile_id = (select auth.uid()) and status = 'open' and assigned_to is null);
drop policy if exists "Support staff manage tickets" on public.support_tickets;
create policy "Support staff manage tickets" on public.support_tickets for update to authenticated
  using (public.has_any_role(array['customer_service', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['customer_service', 'super_admin']::public.app_role[]));
drop policy if exists "Published curricula readable" on public.curricula;
create policy "Published curricula readable" on public.curricula for select to anon, authenticated using (is_published);
drop policy if exists "Curators manage curricula" on public.curricula;
create policy "Curators manage curricula" on public.curricula for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));
drop policy if exists "Books in published curricula readable" on public.curriculum_books;
create policy "Books in published curricula readable" on public.curriculum_books for select to anon, authenticated
  using (exists (select 1 from public.curricula c where c.id = curriculum_id and c.is_published));
drop policy if exists "Curators manage curriculum books" on public.curriculum_books;
create policy "Curators manage curriculum books" on public.curriculum_books for all to authenticated
  using (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]))
  with check (public.has_any_role(array['content_curator', 'super_admin']::public.app_role[]));
