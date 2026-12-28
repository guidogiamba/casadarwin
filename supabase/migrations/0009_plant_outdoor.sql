-- Distingue las plantas de exterior de las de interior.
alter table public.plants add column outdoor boolean not null default false;
