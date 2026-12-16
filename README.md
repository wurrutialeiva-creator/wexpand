# EXPAND · Tarjetas Digitales Interactivas

Tarjetas animadas e interactivas en formato vertical 9:16 para celular. Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Supabase. Listo para Vercel.

## Qué incluye

| Ruta | Qué hace |
|---|---|
| `/` | Catálogo con filtro por categoría, precios en soles y formulario de pedido que abre WhatsApp con el pedido estructurado (pago por Yape). |
| `/muestra` | Tarjeta de muestra gratuita, sin límite de vistas, con las 5 plantillas. Acepta `?plantilla=sobre-amor`. |
| `/saludo/[slug]` | La tarjeta del cliente: 9:16, Open Graph dinámico, anti-bots, control de 3 vistas, pantalla de bloqueo y descarga MP4. |
| `/login` | Ingreso con correo y contraseña (Supabase Auth + `@supabase/ssr`). |
| `/admin` | Panel privado: crear tarjetas, buscador, vistas `1/3`, copiar enlace, reiniciar vistas, switch "Sin logo" y eliminar. |

Plantillas (dibujadas en `<canvas>` a 60 fps, el mismo motor genera el video): `sobre-amor`, `cumple-vela`, `navidad-regalo`, `floral-lujo`, `polaroid-amistad`.

Música: 4 pistas propias sin derechos de autor en `public/musica/` (Happy Birthday y Jingle Bells son de dominio público; las otras dos son composiciones originales). También puedes usar un enlace `https://` propio.

## Puesta en marcha

1. **Supabase**
   - Crea un proyecto y abre *SQL Editor*. Pega y ejecuta `supabase/schema.sql`.
   - *Authentication → Sign In / Providers*: **desactiva "Allow new users to sign up"**. Cualquier usuario autenticado es administrador, así que el registro debe estar cerrado.
   - *Authentication → Users → Add user*: crea tu usuario administrador (correo + contraseña).
2. **Variables de entorno**: copia `.env.example` a `.env.local` y complétalo. En Vercel, agrega las mismas en *Settings → Environment Variables*.
3. **Local**: `npm install` y luego `npm run dev`.
4. **Vercel**: importa el repositorio, añade las variables y despliega. Pon tu dominio final en `NEXT_PUBLIC_SITE_URL`.

## Seguridad

- **Solo** se usan `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`. La `SERVICE_ROLE_KEY` no se usa en ninguna parte.
- **RLS**: `anon` solo puede leer. Insertar, actualizar y borrar requiere `authenticated`. Además hay restricciones `CHECK` (plantilla, categoría, largo de textos, formato del slug, URL de música `https://`).
- **Vistas**: la RPC `incrementar_vista` es `SECURITY DEFINER`. Los visitantes suman vistas sin permiso de escritura en la tabla. Las vistas 1 a 3 muestran la tarjeta y la 4.ª la bloquea.
- **Anti-bots**: el servidor revisa el `User-Agent` (WhatsApp, facebookexternalhit, Twitterbot, TelegramBot, Slackbot, Discord, LinkedIn, etc.). Los bots reciben los metadatos OG sin el mensaje y **no** suman vistas. Las peticiones HEAD y los prefetch del navegador tampoco cuentan.
- **Marca de agua**: `sin_logo` se lee solo desde Supabase en el servidor. No existe ningún parámetro de URL que lo cambie. Si es `false`, el logo EXPAND se estampa en el canvas del video.
- **Panel**: `proxy.ts` protege `/admin/*` con la sesión verificada (`auth.getUser()`). La página y cada Server Action vuelven a verificar la sesión.
- El administrador con sesión iniciada puede abrir `/saludo/...` sin consumir vistas.
- Endurecimiento opcional recomendado: al final de `schema.sql` hay un bloque para quitar la lectura pública de la tabla. La app ya lee por la RPC `obtener_tarjeta`, así que no hay que cambiar código.

> Next.js 16 renombró `middleware.ts` a `proxy.ts`. Hace lo mismo con la misma API.

## Video MP4

Se graba en el navegador con `HTMLCanvasElement.captureStream()` + `MediaRecorder` (720×1280, 12 s, con música si está disponible). Chrome 126+ y Safari generan MP4. Firefox solo graba WebM, y la app lo avisa. La pestaña debe seguir abierta mientras se graba.

## Estructura

```
app/            rutas (/, /muestra, /saludo/[slug], /login, /admin)
components/     CardPlayer, VideoDownload, Tienda (catálogo + pedido), miniaturas
lib/scenes/     motor de animación y las 5 plantillas
lib/supabase/   clientes de navegador, servidor y proxy
proxy.ts        protección de /admin y marcado de peticiones sin conteo
supabase/       schema.sql
public/musica/  pistas sin derechos de autor
_legacy/        archivos anteriores del repositorio (quiz de Power BI), sin uso
```
