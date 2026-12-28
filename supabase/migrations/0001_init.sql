create schema if not exists private;

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40)
);

create or replace function private.is_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.members where user_id = (select auth.uid()));
$$;

grant usage on schema private to authenticated;
revoke all on function private.is_member() from public;
grant execute on function private.is_member() to authenticated;

create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  quantity integer not null default 1 check (quantity > 0),
  bought boolean not null default false,
  added_by uuid default auth.uid() references public.members (user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  estimated_price numeric(12, 2) check (estimated_price >= 0),
  link text check (link ~* '^https?://'),
  bought boolean not null default false,
  added_by uuid default auth.uid() references public.members (user_id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.plants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  location text,
  frequency_days integer not null check (frequency_days between 1 and 365),
  created_at timestamptz not null default now()
);

create table public.waterings (
  id uuid primary key default gen_random_uuid(),
  plant_id uuid not null references public.plants (id) on delete cascade,
  watered_on date not null default current_date,
  watered_by uuid default auth.uid() references public.members (user_id) on delete set null,
  created_at timestamptz not null default now()
);

create index waterings_plant_date_idx on public.waterings (plant_id, watered_on desc);
create index waterings_watered_by_idx on public.waterings (watered_by);
create index shopping_items_added_by_idx on public.shopping_items (added_by);
create index wishlist_items_added_by_idx on public.wishlist_items (added_by);

alter table public.members enable row level security;
alter table public.shopping_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.plants enable row level security;
alter table public.waterings enable row level security;

revoke all on public.members, public.shopping_items, public.wishlist_items,
  public.plants, public.waterings from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update, delete on public.shopping_items, public.wishlist_items,
  public.plants, public.waterings to authenticated;

create policy "members read" on public.members
  for select to authenticated using ((select private.is_member()));
create policy "members all" on public.shopping_items
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));
create policy "members all" on public.wishlist_items
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));
create policy "members all" on public.plants
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));
create policy "members all" on public.waterings
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));

alter publication supabase_realtime add table
  public.shopping_items, public.wishlist_items, public.plants, public.waterings;
