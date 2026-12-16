import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { slugValido } from "@/lib/slug";
import type { Tarjeta } from "@/lib/types";

/** Lectura SIN incrementar vistas (metadatos, imagen OG, bots). */
export const leerTarjeta = cache(async (slug: string): Promise<Tarjeta | null> => {
  if (!slugValido(slug)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("obtener_tarjeta", { tarjeta_slug: slug }).maybeSingle<Tarjeta>();
  if (error) {
    console.error("obtener_tarjeta", error.message);
    return null;
  }
  return data ?? null;
});

/** Suma una vista mediante la RPC SECURITY DEFINER y devuelve el registro. */
export async function registrarVista(slug: string): Promise<Tarjeta | null> {
  if (!slugValido(slug)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("incrementar_vista", { tarjeta_slug: slug }).maybeSingle<Tarjeta>();
  if (error) {
    console.error("incrementar_vista", error.message);
    return null;
  }
  return data ?? null;
}

export function vistasAgotadas(t: Pick<Tarjeta, "vistas_actuales" | "max_vistas">) {
  return t.vistas_actuales > t.max_vistas;
}
