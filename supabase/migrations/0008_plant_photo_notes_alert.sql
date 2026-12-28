-- Foto, comentario y alerta de cuidado de cada planta.
alter table public.plants
  add column image_url text check (image_url ~ '^data:image/jpeg;base64,' and char_length(image_url) <= 200000),
  add column notes text check (char_length(notes) <= 2000),
  add column alert boolean not null default false;
