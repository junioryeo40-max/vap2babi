-- =====================================================================
-- VAP2BABI : base de données Supabase
-- À copier-coller en entier dans Supabase > SQL Editor > New query > Run
-- =====================================================================

create table if not exists settings (
  id int primary key default 1,
  data jsonb not null default '{}'::jsonb
);

create table if not exists zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  fee int not null default 0,
  sort int not null default 0
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price int not null,
  stock int not null default 0,
  active boolean not null default true,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  created_at timestamptz not null default now(),
  status text not null default 'pending',
  customer_name text not null,
  phone text not null,
  zone_name text not null,
  quartier text not null,
  landmark text not null,
  items jsonb not null,
  subtotal int not null,
  delivery_fee int not null,
  total int not null,
  deposit int not null,
  balance int not null,
  payment_phone text not null,
  proof_path text,
  delivery_date date not null,
  delivery_slot text not null
);
create index if not exists orders_status_idx on orders(status);
create index if not exists orders_delivery_idx on orders(delivery_date, delivery_slot);

-- Sécurité : personne ne peut lire/écrire directement depuis le navigateur.
-- Seul le serveur du site (clé service_role) a accès.
alter table settings enable row level security;
alter table zones enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

-- Le serveur du site (clé secrète / service_role) a tous les droits sur ces tables.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Espaces de stockage des images
insert into storage.buckets (id, name, public) values ('products', 'products', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('proofs', 'proofs', false)
  on conflict (id) do nothing;

-- Zones de livraison
insert into zones (name, fee, sort)
select * from (values
  ('Bingerville', 1000, 1),
  ('Abatta', 1500, 2),
  ('Cocody', 2000, 3),
  ('Angré', 2000, 4),
  ('Yopougon', 3000, 5)
) as v(name, fee, sort)
where not exists (select 1 from zones);

-- Produits d'exemple (tu pourras les supprimer depuis l'admin)
insert into products (name, description, price, stock)
select * from (values
  ('Puff Mangue Glacée', 'Mangue bien mûre + fraîcheur. 8000 taffes.', 6000, 12),
  ('Puff Fraise Kiwi', 'Fraise sucrée et kiwi acidulé. 6000 taffes.', 5000, 8),
  ('Puff Menthe Ice', 'Menthe forte et glacée. 10000 taffes.', 7500, 10)
) as v(name, description, price, stock)
where not exists (select 1 from products);
