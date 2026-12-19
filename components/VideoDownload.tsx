"use client";

import { useState } from "react";
import type { PlantillaId } from "@/lib/catalog";
import type { CardData } from "@/lib/types";
import { useCanvasFonts } from "@/lib/use-canvas-fonts";
import { duracionVideo, exportarVideo, soportaExportacion } from "@/lib/video-export";
import { enlaceWhatsApp } from "@/lib/config";

type Props = {
  plantilla: PlantillaId;
  data: CardData;
  sinLogo: boolean;
  musicaUrl?: string | null;
  nombreArchivo: string;
  /** Si se indica, muestra el botón para pedir el upgrade sin logo. */
  slugUpgrade?: string;
  variant?: "light" | "dark";
};

export default function VideoDownload({ plantilla, data, sinLogo, musicaUrl, nombreArchivo, slugUpgrade, variant = "light" }: Props) {
  const fonts = useCanvasFonts();
  const [estado, setEstado] = useState<"idle" | "grabando" | "listo" | "error">("idle");
  const [progreso, setProgreso] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const segundos = duracionVideo(data.mensaje, data.destinatario);

  const descargar = async () => {
    if (!fonts || estado === "grabando") return;
    if (!soportaExportacion()) {
      setEstado("error");
      setAviso("Tu navegador no permite grabar video. Prueba con Chrome o Safari actualizados.");
      return;
    }
    setEstado("grabando");
    setAviso(null);
    setProgreso(0);
    try {
      const { blob, ext } = await exportarVideo({ plantilla, data, sinLogo, fonts, musicaUrl, duracion: segundos, onProgress: setProgreso });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombreArchivo}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setEstado("listo");
      if (ext !== "mp4") setAviso("Tu navegador solo graba en WebM. Para MP4 usa Chrome o Safari actualizados.");
    } catch {
      setEstado("error");
      setAviso("No pudimos grabar el video. Vuelve a intentarlo con esta pestaña abierta.");
    }
  };

  const base =
    variant === "light"
      ? "bg-white/90 text-neutral-900 hover:bg-white"
      : "bg-neutral-900 text-white hover:bg-neutral-800";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={descargar}
          disabled={!fonts || estado === "grabando"}
          className={`rounded-full px-4 py-2 text-sm font-semibold shadow transition focus-visible:ring-2 focus-visible:ring-white disabled:opacity-70 ${base}`}
        >
          {estado === "grabando" ? `Preparando video… ${Math.round(progreso * 100)}%` : "Descargar video MP4"}
        </button>
        {!sinLogo && slugUpgrade && (
          <a
            href={enlaceWhatsApp(`Hola EXPAND, quiero el upgrade Sin Logo (S/ 10.00) para mi tarjeta: ${slugUpgrade}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-600"
          >
            Quitar logo por S/ 10
          </a>
        )}
      </div>
      {estado === "grabando" && <p className="text-xs text-white/80">{`Mantén esta pestaña abierta mientras se prepara tu video de ${segundos} s.`}</p>}
      {aviso && <p className="max-w-xs text-center text-xs text-white/90">{aviso}</p>}
    </div>
  );
}
