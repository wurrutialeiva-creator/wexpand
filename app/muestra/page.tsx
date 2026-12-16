import type { Metadata } from "next";
import Muestra from "./Muestra";
import { esPlantilla } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Tarjeta de muestra gratuita",
  description: "Prueba gratis cómo se ven las tarjetas interactivas de EXPAND.",
};

export default async function MuestraPage({ searchParams }: { searchParams: Promise<{ plantilla?: string }> }) {
  const { plantilla } = await searchParams;
  return <Muestra inicial={esPlantilla(plantilla) ? plantilla : "sobre-amor"} />;
}
