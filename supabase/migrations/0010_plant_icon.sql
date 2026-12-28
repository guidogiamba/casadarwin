-- Conserva el dibujo de la especie cuando se le cambia el nombre a una planta.
alter table public.plants add column icon text check (char_length(icon) <= 40);
