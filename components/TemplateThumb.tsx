import type { PlantillaId } from "@/lib/catalog";
import { nombrePlantilla } from "@/lib/catalog";

/**
 * Miniatura de cada plantilla para el catálogo. Las imágenes de
 * /public/plantillas se generan dibujando la propia escena del canvas, así que
 * muestran exactamente lo que verá quien reciba la tarjeta.
 */
export default function TemplateThumb({ id, className = "", eager = false }: { id: PlantillaId; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/plantillas/${id}.webp`}
      alt={`Vista previa de ${nombrePlantilla(id)}`}
      width={360}
      height={640}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`aspect-[9/16] object-cover ${className}`}
    />
  );
}
