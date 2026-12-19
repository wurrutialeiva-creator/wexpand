/** Lee y valida la configuración pública de Supabase (sin exponer valores). */
export function supabaseEnv() {
  const limpiar = (v: string | undefined) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();
  let url = limpiar(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = limpiar(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const faltan: string[] = [];
  let urlValida = false;
  try {
    const u = new URL(url);
    urlValida = u.protocol === "https:" || u.hostname === "127.0.0.1" || u.hostname === "localhost";
    // Solo el origen: si se pegó ".../rest/v1/" o similar, se descarta la ruta.
    url = u.origin;
  } catch {}
  if (!urlValida) faltan.push("NEXT_PUBLIC_SUPABASE_URL");
  if (key.length < 20) faltan.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return { url: url.replace(/\/$/, ""), key, ok: faltan.length === 0, faltan };
}

export class SupabaseNoConfigurado extends Error {
  constructor(faltan: string[]) {
    super(`Falta configurar en Vercel: ${faltan.join(", ")}`);
    this.name = "SupabaseNoConfigurado";
  }
}
