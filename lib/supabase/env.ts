/** Lee y valida la configuración pública de Supabase (sin exponer valores). */
export function supabaseEnv() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  const faltan: string[] = [];
  let urlValida = false;
  try {
    urlValida = new URL(url).protocol === "https:" || url.startsWith("http://127.0.0.1") || url.startsWith("http://localhost");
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
