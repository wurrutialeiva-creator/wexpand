import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SupabaseNoConfigurado, supabaseEnv } from "./env";

/** Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 *  Usa solo la anon key + la sesión del usuario (cookies). RLS hace el resto. */
export async function createClient() {
  const env = supabaseEnv();
  if (!env.ok) throw new SupabaseNoConfigurado(env.faltan);
  const cookieStore = await cookies();
  return createServerClient(
    env.url,
    env.key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Llamado desde un Server Component: el proxy se encarga de refrescar la sesión.
          }
        },
      },
    },
  );
}
