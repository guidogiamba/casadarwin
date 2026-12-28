create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  link text check (link ~* '^https?://'),
  content text check (char_length(content) <= 10000),
  added_by uuid default auth.uid() references public.members (user_id) on delete set null,
  created_at timestamptz not null default now()
);
create index recipes_added_by_idx on public.recipes (added_by);

-- Un item con recipe_id es una compra para esa receta y no va en la lista general.
alter table public.shopping_items
  add column recipe_id uuid references public.recipes (id) on delete cascade,
  add column detail text check (char_length(detail) <= 80);
create index shopping_items_recipe_id_idx on public.shopping_items (recipe_id);

alter table public.recipes enable row level security;
revoke all on public.recipes from anon, authenticated;
grant select, insert, update, delete on public.recipes to authenticated;
create policy "members all" on public.recipes
  for all to authenticated
  using ((select private.is_member())) with check ((select private.is_member()));

alter publication supabase_realtime add table public.recipes;
