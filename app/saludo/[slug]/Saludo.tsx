"use client";

import { useMemo } from "react";
import CardPlayer from "@/components/CardPlayer";
import VideoDownload from "@/components/VideoDownload";
import type { PlantillaId } from "@/lib/catalog";

type Props = {
  slug: string;
  plantilla: PlantillaId;
  destinatario: string;
  mensaje: string;
  sinLogo: boolean;
  musicaUrl: string | null;
  vista: number;
  maxVistas: number;
  agotada: boolean;
  esAdmin?: boolean;
};

export default function Saludo(p: Props) {
  const data = useMemo(() => ({ destinatario: p.destinatario, mensaje: p.mensaje }), [p.destinatario, p.mensaje]);
  const descarga = (
    <VideoDownload
      plantilla={p.plantilla}
      data={data}
      sinLogo={p.sinLogo}
      musicaUrl={p.musicaUrl}
      nombreArchivo={`expand-${p.slug}`}
      slugUpgrade={p.slug}
      variant={p.agotada ? "dark" : "light"}
    />
  );

  if (p.agotada) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-stone-900 via-neutral-950 to-black p-6 text-white">
        <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">EXPAND</p>
          <h1 className="mt-2 font-serif text-2xl font-bold">Las {p.maxVistas} reproducciones web se agotaron</h1>
          <p className="mt-3 text-sm text-white/70">
            Esta tarjeta para <strong className="text-white">{p.destinatario}</strong> ya se vio {p.maxVistas} veces. Descarga el video en MP4 para
            guardarla y verla cuando quieras.
          </p>
          <div className="mt-6 [&_button]:bg-white [&_button]:text-neutral-900">{descarga}</div>
        </div>
      </main>
    );
  }

  return (
    <>
      <CardPlayer plantilla={p.plantilla} data={data} sinLogo={p.sinLogo} musicaUrl={p.musicaUrl}>
        {descarga}
      </CardPlayer>
      <p className="pointer-events-none fixed left-3 top-4 z-20 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur">
        {p.esAdmin ? `Vista de administrador · no cuenta (${p.vista}/${p.maxVistas})` : `Vista ${p.vista} de ${p.maxVistas}`}
      </p>
    </>
  );
}
