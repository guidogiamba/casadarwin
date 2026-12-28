-- Salen Perfumería y General (lo cargado ahí pasa a Sin categoría) y entra Dietética.
alter table public.shopping_items drop constraint shopping_items_category_check;
update public.shopping_items set category = 'none' where category in ('toiletries', 'general');
alter table public.shopping_items add constraint shopping_items_category_check
  check (category in ('greengrocer', 'butcher', 'dairy', 'pantry', 'dietetic', 'cleaning', 'pet', 'none'));

-- Cantidad con unidad: 3 limones o 1,5 kg de limones.
alter table public.shopping_items
  alter column quantity type numeric(8, 2),
  add column unit text not null default 'unit' check (unit in ('unit', 'kg', 'g', 'l', 'ml', 'pack'));
