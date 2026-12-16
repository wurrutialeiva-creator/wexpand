import type { PlantillaId } from "@/lib/catalog";
import type { SceneFactory } from "./engine";
import { sobreAmor } from "./sobre-amor";
import { cumpleVela } from "./cumple-vela";
import { navidadRegalo } from "./navidad-regalo";
import { floralLujo } from "./floral-lujo";
import { polaroidAmistad } from "./polaroid-amistad";

export const SCENES: Record<PlantillaId, SceneFactory> = {
  "sobre-amor": sobreAmor,
  "cumple-vela": cumpleVela,
  "navidad-regalo": navidadRegalo,
  "floral-lujo": floralLujo,
  "polaroid-amistad": polaroidAmistad,
};

export { W, H, drawWatermark } from "./engine";
export type { Fonts } from "./engine";
