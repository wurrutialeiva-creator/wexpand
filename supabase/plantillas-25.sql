-- =====================================================================
-- EXPAND - Activar las 25 plantillas (5 por categoría)
-- Supabase > SQL Editor > New query > pega esto > Run.
-- Es seguro ejecutarlo más de una vez. Sin esto, al crear una tarjeta con
-- una plantilla nueva Supabase la rechaza.
-- =====================================================================
alter table public.tarjetas drop constraint if exists tarjetas_plantilla_valida;
alter table public.tarjetas add constraint tarjetas_plantilla_valida
  check (plantilla in (
    'sobre-amor', 'corazon-latido', 'cielo-estrellas', 'globos-corazon', 'rosa-eterna',
    'cumple-vela', 'globos-fiesta', 'pinata', 'neon-fiesta', 'banderines',
    'navidad-regalo', 'arbol-luces', 'globo-nieve', 'fuegos-anio-nuevo', 'esferas-doradas',
    'floral-lujo', 'graduacion', 'marco-dorado', 'mariposas', 'amanecer-acuarela',
    'polaroid-amistad', 'avion-papel', 'chat-amigos', 'arcoiris', 'burbujas'
  ));
