-- Además de la URL que trae el link, se puede guardar una foto subida a mano (JPEG chico).
alter table public.wishlist_items drop constraint wishlist_items_image_url_check;
alter table public.wishlist_items add constraint wishlist_items_image_url_check check (
  (image_url ~* '^https://' and char_length(image_url) <= 2000)
  or (image_url ~ '^data:image/jpeg;base64,' and char_length(image_url) <= 200000)
);
