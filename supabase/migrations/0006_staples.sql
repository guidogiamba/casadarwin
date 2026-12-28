-- Lo que siempre se compra. Queda guardado aunque el item de la lista se tilde o se borre.
create table public.staples (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  category text not null default 'none'
    check (category in ('greengrocer', 'butcher', 'dairy', 'pantry', 'dietetic', 'cleaning', 'pet', 'none')),
  quantity numeric(8, 2) not null default 1 check (quantity > 0),
  unit text not null default 'unit' check (unit in ('unit', 'kg', 'g', 'l', 'ml', 'pack')),
  created_at timestamptz not null default now()
);
-- El mismo producto puede estar en dos categorías (se compra en dos lugares distintos).
create unique index staples_name_idx on public.staples (lower(name), category);

alter table public.staples enable row level security;
revoke all on public.staples from anon, authenticated;
grant select, insert, update, delete on public.staples to authenticated;
create policy "members all" on public.staples
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));

alter publication supabase_realtime add table public.staples;
