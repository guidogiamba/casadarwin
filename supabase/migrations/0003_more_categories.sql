alter table public.shopping_items drop constraint shopping_items_category_check;
alter table public.shopping_items add constraint shopping_items_category_check
  check (category in ('greengrocer', 'butcher', 'dairy', 'pantry', 'cleaning', 'toiletries', 'pet', 'general', 'none'));
