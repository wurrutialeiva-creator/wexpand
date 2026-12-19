"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import CardPlayer from "@/components/CardPlayer";
import VideoDownload from "@/components/VideoDownload";
import { CATEGORIAS, PLANTILLAS, type CategoriaId, type PlantillaId } from "@/lib/catalog";

type Ejemplo = { destinatario: string; mensaje: string; musica: string };

/** Texto de ejemplo por categoría (cada plantilla puede tener el suyo). */
const POR_CATEGORIA: Record<CategoriaId, Ejemplo> = {
  amor: {
    destinatario: "Sofía",
    mensaje: "Cada día a tu lado es mi lugar favorito. Gracias por llenar mi vida de luz. ¡Feliz aniversario, mi amor!",
    musica: "/musica/cajita-romantica.mp3",
  },
  cumpleanos: {
    destinatario: "Mateo",
    mensaje: "Que este nuevo año te traiga aventuras, risas y todo lo que sueñas. ¡Te queremos mucho!",
    musica: "/musica/feliz-cumple.mp3",
  },
  navidad: {
    destinatario: "Familia",
    mensaje: "Que la magia de estas fiestas llene su hogar de paz y alegría. ¡Feliz Navidad y próspero Año Nuevo!",
    musica: "/musica/campanitas.mp3",
  },
  especiales: {
    destinatario: "Mamá",
    mensaje: "Gracias por tu amor infinito, tus abrazos y tu fuerza. Eres mi mayor ejemplo. ¡Te amo!",
    musica: "/musica/suave-piano.mp3",
  },
  amistad: {
    destinatario: "Valeria",
    mensaje: "Por todas las risas, los secretos y las aventuras que nos faltan. ¡Gracias por ser mi mejor amiga!",
    musica: "/musica/suave-piano.mp3",
  },
};

const PROPIOS: Partial<Record<PlantillaId, Partial<Ejemplo>>> = {
  "navidad-regalo": { mensaje: "Que la magia de la Navidad llene su hogar de paz y alegría. ¡Feliz Navidad y próspero Año Nuevo!" },
  "fuegos-anio-nuevo": { mensaje: "Que este nuevo año llegue cargado de salud, éxitos y momentos inolvidables. ¡Salud por lo que viene!" },
  graduacion: { destinatario: "Andrea", mensaje: "Todo tu esfuerzo valió la pena. Estamos muy orgullosos de ti. ¡Lo mejor está por venir!" },
};

function ejemploDe(id: PlantillaId): Ejemplo {
  const p = PLANTILLAS.find((x) => x.id === id)!;
  return { ...POR_CATEGORIA[p.categoria], ...PROPIOS[id] };
}

export default function Muestra({ inicial }: { inicial: PlantillaId }) {
  const [plantilla, setPlantilla] = useState<PlantillaId>(inicial);
  const ejemplo = ejemploDe(plantilla);
  const categoria = PLANTILLAS.find((p) => p.id === plantilla)!.categoria;
  const data = useMemo(() => ({ destinatario: ejemplo.destinatario, mensaje: ejemplo.mensaje }), [ejemplo.destinatario, ejemplo.mensaje]);

  return (
    <>
      <CardPlayer key={plantilla} plantilla={plantilla} data={data} sinLogo={false} musicaUrl={ejemplo.musica} barraSuperior>
        <VideoDownload plantilla={plantilla} data={data} sinLogo={false} musicaUrl={ejemplo.musica} nombreArchivo={`expand-muestra-${plantilla}`} />
      </CardPlayer>
      <div className="fixed inset-x-0 top-0 z-20 space-y-2 px-3 py-3">
        <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
          <Link href="/" className="shrink-0 rounded-full bg-black/50 px-3 py-1.5 text-xs font-bold text-white backdrop-blur hover:bg-black/70">
            ← EXPAND
          </Link>
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setPlantilla(PLANTILLAS.find((p) => p.categoria === c.id)!.id)}
              aria-pressed={categoria === c.id}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur transition ${
                categoria === c.id ? "bg-white text-neutral-900" : "bg-black/40 text-white hover:bg-black/60"
              }`}
            >
              {c.corto}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
          {PLANTILLAS.filter((p) => p.categoria === categoria).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlantilla(p.id)}
              aria-pressed={plantilla === p.id}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur transition ${
                plantilla === p.id ? "border-white bg-white/90 text-neutral-900" : "border-white/40 bg-black/30 text-white hover:bg-black/50"
              }`}
            >
              {p.nombre}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
