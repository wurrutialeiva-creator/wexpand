-- =====================================================================
-- EXPAND - Tarjetas Digitales Interactivas
-- Script completo para Supabase (SQL Editor > New query > Run).
-- Es idempotente: puedes ejecutarlo más de una vez sin romper nada.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Tabla tarjetas
-- ---------------------------------------------------------------------
create table if not exists public.tarjetas (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  categoria        text not null,
  plantilla        text not null,
  destinatario     text not null,
  mensaje          text not null,
  con_musica       boolean not null default false,
  musica_url       text,
  vistas_actuales  int not null default 0,
  max_vistas       int not null default 3,
  sin_logo         boolean not null default false,
  created_at       timestamptz not null default now(),

  -- Validaciones a nivel de base de datos (defensa en profundidad)
  constraint tarjetas_slug_formato
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*-[a-f0-9]{6,}$' and char_length(slug) <= 80),
  constraint tarjetas_categoria_valida
    check (categoria in ('amor', 'cumpleanos', 'navidad', 'especiales', 'amistad')),
  constraint tarjetas_plantilla_valida
    check (plantilla in (
      'sobre-amor', 'corazon-latido', 'cielo-estrellas', 'globos-corazon', 'rosa-eterna',
      'cumple-vela', 'globos-fiesta', 'pinata', 'neon-fiesta', 'banderines',
      'navidad-regalo', 'arbol-luces', 'globo-nieve', 'fuegos-anio-nuevo', 'esferas-doradas',
      'floral-lujo', 'graduacion', 'marco-dorado', 'mariposas', 'amanecer-acuarela',
      'polaroid-amistad', 'avion-papel', 'chat-amigos', 'arcoiris', 'burbujas'
    )),
  constraint tarjetas_destinatario_largo
    check (char_length(destinatario) between 1 and 60),
  constraint tarjetas_mensaje_largo
    check (char_length(mensaje) between 1 and 600),
  constraint tarjetas_musica_url_segura
    check (musica_url is null or musica_url ~ '^(https://|/musica/)' ),
  constraint tarjetas_vistas_rango
    check (vistas_actuales >= 0 and max_vistas between 1 and 100)
);

create index if not exists tarjetas_created_at_idx on public.tarjetas (created_at desc);

-- Lista de plantillas válidas. Se vuelve a crear aquí para que las bases que
-- ya existían también acepten las plantillas nuevas (debe coincidir con
-- PLANTILLAS en lib/catalog.ts).
alter table public.tarjetas drop constraint if exists tarjetas_plantilla_valida;
alter table public.tarjetas add constraint tarjetas_plantilla_valida
  check (plantilla in (
    'sobre-amor', 'corazon-latido', 'cielo-estrellas', 'globos-corazon', 'rosa-eterna',
    'cumple-vela', 'globos-fiesta', 'pinata', 'neon-fiesta', 'banderines',
    'navidad-regalo', 'arbol-luces', 'globo-nieve', 'fuegos-anio-nuevo', 'esferas-doradas',
    'floral-lujo', 'graduacion', 'marco-dorado', 'mariposas', 'amanecer-acuarela',
    'polaroid-amistad', 'avion-papel', 'chat-amigos', 'arcoiris', 'burbujas'
  ));

-- ---------------------------------------------------------------------
-- 2. Row Level Security
-- ---------------------------------------------------------------------
alter table public.tarjetas enable row level security;

drop policy if exists "tarjetas_select_publico"  on public.tarjetas;
drop policy if exists "tarjetas_insert_admin"    on public.tarjetas;
drop policy if exists "tarjetas_update_admin"    on public.tarjetas;
drop policy if exists "tarjetas_delete_admin"    on public.tarjetas;

-- SELECT: anon y authenticated pueden leer (para abrir el enlace).
create policy "tarjetas_select_publico"
  on public.tarjetas for select
  to anon, authenticated
  using (true);

-- INSERT / UPDATE / DELETE: solo usuarios autenticados (administrador).
create policy "tarjetas_insert_admin"
  on public.tarjetas for insert
  to authenticated
  with check (true);

create policy "tarjetas_update_admin"
  on public.tarjetas for update
  to authenticated
  using (true)
  with check (true);

create policy "tarjetas_delete_admin"
  on public.tarjetas for delete
  to authenticated
  using (true);

-- Privilegios explícitos: anon solo puede leer, nunca escribir.
revoke all on public.tarjetas from anon;
grant select on public.tarjetas to anon;
grant select, insert, update, delete on public.tarjetas to authenticated;

-- ---------------------------------------------------------------------
-- 3. RPC segura: incrementar_vista(tarjeta_slug)
--    SECURITY DEFINER: el visitante suma una vista sin tener permiso de
--    escritura sobre la tabla. Solo incrementa si vistas_actuales <= max_vistas
--    (así la vista número max_vistas + 1 marca la tarjeta como agotada y
--    a partir de ahí el contador deja de crecer).
--    Devuelve siempre el registro (actualizado o no).
-- ---------------------------------------------------------------------
create or replace function public.incrementar_vista(tarjeta_slug text)
returns setof public.tarjetas
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  fila public.tarjetas;
begin
  if tarjeta_slug is null or char_length(tarjeta_slug) > 80 then
    return;
  end if;

  update public.tarjetas
     set vistas_actuales = vistas_actuales + 1
   where slug = tarjeta_slug
     and vistas_actuales <= max_vistas
  returning * into fila;

  if not found then
    select * into fila from public.tarjetas where slug = tarjeta_slug;
    if not found then
      return;
    end if;
  end if;

  return next fila;
end;
$$;

revoke all on function public.incrementar_vista(text) from public;
grant execute on function public.incrementar_vista(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. RPC de lectura por slug exacto (la usa la app para abrir la tarjeta).
--    Funciona igual si más adelante quitas la política SELECT pública
--    (ver "Endurecimiento opcional" abajo).
-- ---------------------------------------------------------------------
create or replace function public.obtener_tarjeta(tarjeta_slug text)
returns setof public.tarjetas
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select * from public.tarjetas
   where slug = tarjeta_slug
     and char_length(tarjeta_slug) <= 80
   limit 1;
$$;

revoke all on function public.obtener_tarjeta(text) from public;
grant execute on function public.obtener_tarjeta(text) to anon, authenticated;

-- =====================================================================
-- ENDURECIMIENTO OPCIONAL (recomendado)
-- Con la política SELECT pública, cualquiera que tenga la anon key (que es
-- pública por diseño) puede LISTAR todas las tarjetas y sus mensajes.
-- La app ya lee las tarjetas con obtener_tarjeta(), así que puedes cerrar
-- la lectura pública sin cambiar código ejecutando:
--
--   drop policy if exists "tarjetas_select_publico" on public.tarjetas;
--   create policy "tarjetas_select_admin" on public.tarjetas
--     for select to authenticated using (true);
--   revoke select on public.tarjetas from anon;
-- =====================================================================

-- RECORDATORIO: en Supabase > Authentication > Sign In / Providers,
-- desactiva "Allow new users to sign up". Crea tu usuario administrador en
-- Authentication > Users > Add user. Si dejas el registro abierto, cualquiera
-- podría crear una cuenta "authenticated" y tendría permisos de administrador.
