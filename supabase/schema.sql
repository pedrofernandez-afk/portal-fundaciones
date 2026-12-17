-- Ejecutar en Supabase > SQL editor
create extension if not exists pgcrypto;

create table fundaciones (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- enlace de pedido: /f/<slug>
  nombre text not null,
  panel_token text unique not null default encode(gen_random_bytes(16), 'hex'), -- enlace del panel: /p/<token>
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

create table pedidos (
  id uuid primary key default gen_random_uuid(),
  fundacion_id uuid not null references fundaciones(id),
  empresa text not null,
  cif text not null,
  contacto text not null,
  email text not null,
  telefono text,
  canal text,
  total_cents integer not null,
  rosas integer not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado','cancelado')),
  stripe_session_id text unique,
  pagado_at timestamptz,
  created_at timestamptz not null default now()
);

create table puntos_entrega (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos(id) on delete cascade,
  direccion text not null,
  cantidad integer not null check (cantidad > 0),
  tipo text not null check (tipo in ('desmontada','montada')),
  franja text not null
);

-- Solo el servidor (clave service_role) accede: nada público.
alter table fundaciones enable row level security;
alter table pedidos enable row level security;
alter table puntos_entrega enable row level security;

-- Ejemplo: insert into fundaciones (slug, nombre) values ('exemple', 'Fundació Exemple');
