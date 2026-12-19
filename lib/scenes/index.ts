import type { PlantillaId } from "@/lib/catalog";
import type { SceneFactory } from "./engine";
import { sobreAmor } from "./sobre-amor";
import { cumpleVela } from "./cumple-vela";
import { navidadRegalo } from "./navidad-regalo";
import { floralLujo } from "./floral-lujo";
import { polaroidAmistad } from "./polaroid-amistad";
import { corazonLatido } from "./corazon-latido";
import { cieloEstrellas } from "./cielo-estrellas";
import { globosCorazon } from "./globos-corazon";
import { rosaEterna } from "./rosa-eterna";
import { globosFiesta } from "./globos-fiesta";
import { pinata } from "./pinata";
import { neonFiesta } from "./neon-fiesta";
import { banderines } from "./banderines";
import { arbolLuces } from "./arbol-luces";
import { globoNieve } from "./globo-nieve";
import { fuegosAnioNuevo } from "./fuegos-anio-nuevo";
import { esferasDoradas } from "./esferas-doradas";
import { graduacion } from "./graduacion";
import { marcoDorado } from "./marco-dorado";
import { mariposas } from "./mariposas";
import { amanecerAcuarela } from "./amanecer-acuarela";
import { avionPapel } from "./avion-papel";
import { chatAmigos } from "./chat-amigos";
import { arcoiris } from "./arcoiris";
import { burbujas } from "./burbujas";

export const SCENES: Record<PlantillaId, SceneFactory> = {
  "sobre-amor": sobreAmor,
  "cumple-vela": cumpleVela,
  "navidad-regalo": navidadRegalo,
  "floral-lujo": floralLujo,
  "polaroid-amistad": polaroidAmistad,
  "corazon-latido": corazonLatido,
  "cielo-estrellas": cieloEstrellas,
  "globos-corazon": globosCorazon,
  "rosa-eterna": rosaEterna,
  "globos-fiesta": globosFiesta,
  "pinata": pinata,
  "neon-fiesta": neonFiesta,
  "banderines": banderines,
  "arbol-luces": arbolLuces,
  "globo-nieve": globoNieve,
  "fuegos-anio-nuevo": fuegosAnioNuevo,
  "esferas-doradas": esferasDoradas,
  "graduacion": graduacion,
  "marco-dorado": marcoDorado,
  "mariposas": mariposas,
  "amanecer-acuarela": amanecerAcuarela,
  "avion-papel": avionPapel,
  "chat-amigos": chatAmigos,
  "arcoiris": arcoiris,
  "burbujas": burbujas,
};

export { W, H, drawWatermark } from "./engine";
export type { Fonts } from "./engine";
