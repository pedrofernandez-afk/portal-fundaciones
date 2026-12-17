-- Ejecutar en Supabase > SQL editor
create extension if not exists pgcrypto;

create table fundaciones (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- enlace de pedido: /f/<slug>
  nombre text not null,
  precio_cents integer not null default 500 check (precio_cents > 0),            -- lo que paga la empresa por rosa (IVA incl.)
  donacion_cents_por_rosa integer not null default 250 check (donacion_cents_por_rosa >= 0 and donacion_cents_por_rosa < precio_cents), -- lo que recauda la fundación por rosa
  objetivo_rosas integer,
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
  nombre_publico text, -- cómo aparece la empresa en el panel de la fundación
  total_cents integer not null,
  donacion_cents integer not null default 0, -- congelado al crear el pedido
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
  dia date not null check (dia in ('2027-04-22','2027-04-23')),
  franja text not null
);

-- Solo el servidor (clave service_role) accede: nada público.
alter table fundaciones enable row level security;
alter table pedidos enable row level security;
alter table puntos_entrega enable row level security;

-- Ejemplo: insert into fundaciones (slug, nombre) values ('exemple', 'Fundació Exemple');
-- con precios propios: insert into fundaciones (slug, nombre, precio_cents, donacion_cents_por_rosa, objetivo_rosas) values ('exemple', 'Fundació Exemple', 500, 250, 3000);
