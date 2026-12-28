alter table public.shopping_items
  add column category text not null default 'none'
  check (category in ('butcher', 'greengrocer', 'general', 'none'));

alter table public.wishlist_items
  add column image_url text check (image_url ~* '^https://' and char_length(image_url) <= 2000);

alter table public.plants
  drop column location,
  add column responsible_id uuid references public.members (user_id) on delete set null,
  add column care_tips text check (char_length(care_tips) <= 4000);

create index plants_responsible_id_idx on public.plants (responsible_id);
