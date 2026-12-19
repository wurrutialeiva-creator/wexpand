"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LIMITES, PISTAS, esCategoria, esPlantilla } from "@/lib/catalog";
import { generarSlug } from "@/lib/slug";

/** Las Server Actions son endpoints públicos: cada una verifica la sesión. */
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarId(id: unknown): string {
  if (typeof id !== "string" || !UUID_RE.test(id)) throw new Error("ID inválido");
  return id;
}

export type CrearState = { ok?: boolean; slug?: string; destinatario?: string; categoria?: string; error?: string; fieldErrors?: Record<string, string> };

function resolverMusica(formData: FormData): { url: string | null; error?: string } {
  const fuente = String(formData.get("musica_fuente") ?? "");
  if (fuente === "url") {
    const raw = String(formData.get("musica_url") ?? "").trim();
    try {
      const u = new URL(raw);
      if (u.protocol !== "https:" || raw.length > 500) throw new Error();
      return { url: u.toString() };
    } catch {
      return { url: null, error: "Usa un enlace https:// válido a un archivo de audio." };
    }
  }
  const pista = PISTAS.find((p) => p.id === fuente);
  if (!pista) return { url: null, error: "Elige una pista o pega un enlace." };
  return { url: pista.url };
}

export async function crearTarjeta(_prev: CrearState, formData: FormData): Promise<CrearState> {
  const supabase = await requireAdmin();

  const categoria = String(formData.get("categoria") ?? "");
  const plantilla = String(formData.get("plantilla") ?? "");
  const destinatario = String(formData.get("destinatario") ?? "").trim();
  const mensaje = String(formData.get("mensaje") ?? "").trim();
  const sinLogo = formData.get("sin_logo") === "on";
  const conMusica = formData.get("con_musica") === "on";

  const fieldErrors: Record<string, string> = {};
  if (!esCategoria(categoria)) fieldErrors.categoria = "Elige una categoría.";
  if (!esPlantilla(plantilla)) fieldErrors.plantilla = "Elige una plantilla.";
  if (!destinatario || destinatario.length > LIMITES.destinatario) fieldErrors.destinatario = `Escribe un nombre (máx. ${LIMITES.destinatario} caracteres).`;
  if (!mensaje || mensaje.length > LIMITES.mensaje) fieldErrors.mensaje = `Escribe un mensaje (máx. ${LIMITES.mensaje} caracteres).`;

  let musicaUrl: string | null = null;
  if (conMusica) {
    const m = resolverMusica(formData);
    if (m.error) fieldErrors.musica = m.error;
    musicaUrl = m.url;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  for (let intento = 0; intento < 4; intento++) {
    const slug = generarSlug(destinatario);
    const { error } = await supabase.from("tarjetas").insert({
      slug,
      categoria,
      plantilla,
      destinatario,
      mensaje,
      con_musica: conMusica,
      musica_url: musicaUrl,
      sin_logo: sinLogo,
    });
    if (!error) {
      revalidatePath("/admin");
      return { ok: true, slug, destinatario, categoria };
    }
    if (error.code !== "23505") {
      console.error("crearTarjeta", error.message);
      return { error: "No se pudo guardar la tarjeta. Revisa los datos e inténtalo de nuevo." };
    }
    // 23505 = slug duplicado (muy improbable): se genera otro.
  }
  return { error: "No se pudo generar un enlace único. Inténtalo otra vez." };
}

export async function reiniciarVistas(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("tarjetas").update({ vistas_actuales: 0 }).eq("id", validarId(id));
  if (error) throw new Error("No se pudieron reiniciar las vistas.");
  revalidatePath("/admin");
}

export async function cambiarSinLogo(id: string, valor: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("tarjetas").update({ sin_logo: valor === true }).eq("id", validarId(id));
  if (error) throw new Error("No se pudo actualizar el logo.");
  revalidatePath("/admin");
}

export async function eliminarTarjeta(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("tarjetas").delete().eq("id", validarId(id));
  if (error) throw new Error("No se pudo eliminar la tarjeta.");
  revalidatePath("/admin");
}

export async function cerrarSesion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
