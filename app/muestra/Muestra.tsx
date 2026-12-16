"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import CardPlayer from "@/components/CardPlayer";
import VideoDownload from "@/components/VideoDownload";
import { PLANTILLAS, type PlantillaId } from "@/lib/catalog";

const EJEMPLOS: Record<PlantillaId, { destinatario: string; mensaje: string; musica: string }> = {
  "sobre-amor": {
    destinatario: "Sofía",
    mensaje: "Cada día a tu lado es mi lugar favorito. Gracias por llenar mi vida de luz. ¡Feliz aniversario, mi amor!",
    musica: "/musica/cajita-romantica.mp3",
  },
  "cumple-vela": {
    destinatario: "Mateo",
    mensaje: "Que este nuevo año te traiga aventuras, risas y todo lo que sueñas. ¡Te queremos mucho!",
    musica: "/musica/feliz-cumple.mp3",
  },
  "navidad-regalo": {
    destinatario: "Familia",
    mensaje: "Que la magia de la Navidad llene su hogar de paz y alegría. ¡Feliz Navidad y próspero Año Nuevo!",
    musica: "/musica/campanitas.mp3",
  },
  "floral-lujo": {
    destinatario: "Mamá",
    mensaje: "Gracias por tu amor infinito, tus abrazos y tu fuerza. Eres mi mayor ejemplo. ¡Te amo!",
    musica: "/musica/suave-piano.mp3",
  },
  "polaroid-amistad": {
    destinatario: "Valeria",
    mensaje: "Por todas las risas, los secretos y las aventuras que nos faltan. ¡Gracias por ser mi mejor amiga!",
    musica: "/musica/suave-piano.mp3",
  },
};

export default function Muestra({ inicial }: { inicial: PlantillaId }) {
  const [plantilla, setPlantilla] = useState<PlantillaId>(inicial);
  const ejemplo = EJEMPLOS[plantilla];
  const data = useMemo(() => ({ destinatario: ejemplo.destinatario, mensaje: ejemplo.mensaje }), [ejemplo]);

  return (
    <>
      <CardPlayer key={plantilla} plantilla={plantilla} data={data} sinLogo={false} musicaUrl={ejemplo.musica} barraSuperior>
        <VideoDownload plantilla={plantilla} data={data} sinLogo={false} musicaUrl={ejemplo.musica} nombreArchivo={`expand-muestra-${plantilla}`} />
      </CardPlayer>
      <div className="fixed inset-x-0 top-0 z-20 flex items-center gap-2 overflow-x-auto px-3 py-3 [scrollbar-width:none]">
        <Link href="/" className="shrink-0 rounded-full bg-black/50 px-3 py-1.5 text-xs font-bold text-white backdrop-blur hover:bg-black/70">
          ← EXPAND
        </Link>
        {PLANTILLAS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlantilla(p.id)}
            aria-pressed={plantilla === p.id}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur transition ${
              plantilla === p.id ? "bg-white text-neutral-900" : "bg-black/40 text-white hover:bg-black/60"
            }`}
          >
            {p.nombre}
          </button>
        ))}
      </div>
    </>
  );
}
