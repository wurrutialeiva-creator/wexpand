import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import Saludo from "./Saludo";
import { esBotDeVistaPrevia } from "@/lib/bots";
import { esPlantilla, fraseRegalo } from "@/lib/catalog";
import { urlDelSitio } from "@/lib/site-url";
import { leerTarjeta, registrarVista, vistasAgotadas } from "@/lib/tarjetas";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const t = await leerTarjeta(slug); // nunca incrementa
  if (!t) return { title: "Tarjeta no encontrada", robots: { index: false, follow: false } };
  const base = await urlDelSitio();
  const title = fraseRegalo(t.destinatario, t.categoria);
  const description = "Toca el enlace para abrir tu tarjeta digital interactiva. 💌";
  const image = {
    url: `${base}/saludo/${t.slug}/og`,
    width: 1200,
    height: 630,
    alt: title,
    type: "image/png",
  };
  return {
    metadataBase: new URL(base),
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "EXPAND", locale: "es_PE", url: `${base}/saludo/${t.slug}`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function SaludoPage({ params }: Params) {
  const { slug } = await params;
  const h = await headers();

  // Protección anti-bots: las vistas previas de WhatsApp, Facebook, Telegram, etc.
  // y las peticiones de prefetch NO consumen vistas (y no reciben el mensaje).
  const esBot = esBotDeVistaPrevia(h.get("user-agent")) || h.get("x-expand-sin-conteo") === "1";

  if (esBot) {
    const t = await leerTarjeta(slug);
    if (!t) notFound();
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-neutral-950 p-8 text-center text-white">
        <p className="text-2xl font-extrabold">EXPAND</p>
        <p className="font-serif text-xl">{fraseRegalo(t.destinatario, t.categoria)}</p>
        <p className="text-sm text-white/70">Abre este enlace en tu celular para verla.</p>
      </main>
    );
  }

  // El administrador con sesión iniciada puede revisar la tarjeta sin gastar vistas.
  let esAdmin = false;
  if ((await cookies()).getAll().some((c) => c.name.startsWith("sb-"))) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    esAdmin = !!data.user;
  }

  const t = esAdmin ? await leerTarjeta(slug) : await registrarVista(slug);
  if (!t || !esPlantilla(t.plantilla)) notFound();

  // sin_logo y musica_url salen SOLO de Supabase (servidor); nunca de la URL.
  return (
    <Saludo
      slug={t.slug}
      plantilla={t.plantilla}
      destinatario={t.destinatario}
      mensaje={t.mensaje}
      sinLogo={t.sin_logo}
      musicaUrl={t.con_musica ? t.musica_url : null}
      vista={Math.min(t.vistas_actuales, t.max_vistas)}
      maxVistas={t.max_vistas}
      agotada={!esAdmin && vistasAgotadas(t)}
      esAdmin={esAdmin}
    />
  );
}
