import "server-only";
import { headers } from "next/headers";
import { SITE_URL } from "@/lib/config";

/**
 * URL pública del sitio para enlaces absolutos (Open Graph).
 * Usa el dominio con el que llegó la petición; si no se puede, NEXT_PUBLIC_SITE_URL.
 * Así la imagen de vista previa nunca apunta a "localhost" aunque falte la variable.
 */
export async function urlDelSitio(): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
  if (host && /^[a-z0-9.-]+(:\d+)?$/i.test(host)) {
    const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    const proto = (h.get("x-forwarded-proto") ?? (local ? "http" : "https")).split(",")[0].trim();
    return `${proto === "http" ? "http" : "https"}://${host}`;
  }
  return SITE_URL;
}
