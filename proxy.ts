// En Next.js 16 el antiguo `middleware.ts` se llama `proxy.ts` (misma función y API).
import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/saludo/")) {
    return marcarPeticionesSinConteo(request);
  }
  // /admin/* y /login: sesión real de Supabase verificada en el servidor.
  return updateSession(request);
}

/**
 * Las peticiones HEAD, los prefetch del navegador y las precargas no deben
 * consumir vistas. Marcamos la petición para que la página no llame a
 * incrementar_vista (además del filtro por User-Agent que hace la página).
 */
function marcarPeticionesSinConteo(request: NextRequest) {
  const h = new Headers(request.headers);
  h.delete("x-expand-sin-conteo"); // nunca confiar en el valor que manda el cliente
  const purpose = `${request.headers.get("purpose") ?? ""} ${request.headers.get("sec-purpose") ?? ""}`.toLowerCase();
  const esPrefetch =
    purpose.includes("prefetch") || purpose.includes("prerender") || request.headers.has("next-router-prefetch");
  if (request.method !== "GET" || esPrefetch) h.set("x-expand-sin-conteo", "1");
  return NextResponse.next({ request: { headers: h } });
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/login", "/saludo/:path*"],
};
