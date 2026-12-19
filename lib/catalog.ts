export const CATEGORIAS = [
  { id: "amor", nombre: "Amor y Aniversarios", corto: "Amor" },
  { id: "cumpleanos", nombre: "Cumpleaños", corto: "Cumpleaños" },
  { id: "navidad", nombre: "Navidad y Año Nuevo", corto: "Navidad" },
  { id: "especiales", nombre: "Fechas Especiales", corto: "Fechas Especiales" },
  { id: "amistad", nombre: "Amistad", corto: "Amistad" },
] as const;

export type CategoriaId = (typeof CATEGORIAS)[number]["id"];

export const PLANTILLAS = [
  {
    id: "sobre-amor",
    nombre: "Sobre de Amor",
    categoria: "amor",
    descripcion: "Un sobre elegante con sello de lacre que se abre al tocarlo y revela tu carta entre pétalos.",
    colores: ["#5b0f1f", "#b3243f", "#f6d5c8"],
  },
  {
    id: "cumple-vela",
    nombre: "Pastel con Vela",
    categoria: "cumpleanos",
    descripcion: "Pastel minimalista con vela encendida: al tocar se apaga y explota el confeti.",
    colores: ["#fff4ea", "#f7a8b8", "#ffd166"],
  },
  {
    id: "navidad-regalo",
    nombre: "Regalo Navideño",
    categoria: "navidad",
    descripcion: "Caja de regalo en una noche de luces bokeh que se abre con nieve y destellos dorados.",
    colores: ["#0b1530", "#c1272d", "#f2c14e"],
  },
  {
    id: "floral-lujo",
    nombre: "Floral de Lujo",
    categoria: "especiales",
    descripcion: "Estilo editorial con flores que se despliegan suavemente y tipografía serif elegante.",
    colores: ["#f7f1e8", "#c9a227", "#d98c8c"],
  },
  {
    id: "polaroid-amistad",
    nombre: "Polaroid de Amistad",
    categoria: "amistad",
    descripcion: "Foto instantánea con destellos, stickers animados y un mensaje que aparece poco a poco.",
    colores: ["#ffe8f0", "#7bdff2", "#b2f7ef"],
  },
] as const;

export type PlantillaId = (typeof PLANTILLAS)[number]["id"];

export const PLANTILLA_IDS = PLANTILLAS.map((p) => p.id) as PlantillaId[];
export const CATEGORIA_IDS = CATEGORIAS.map((c) => c.id) as CategoriaId[];

export function esPlantilla(v: unknown): v is PlantillaId {
  return typeof v === "string" && (PLANTILLA_IDS as string[]).includes(v);
}
export function esCategoria(v: unknown): v is CategoriaId {
  return typeof v === "string" && (CATEGORIA_IDS as string[]).includes(v);
}
export function nombreCategoria(id: string) {
  return CATEGORIAS.find((c) => c.id === id)?.nombre ?? id;
}
export function nombrePlantilla(id: string) {
  return PLANTILLAS.find((p) => p.id === id)?.nombre ?? id;
}

export const PLANES = [
  {
    id: "estandar",
    nombre: "Plan Estándar",
    precio: 5,
    detalle: ["Tarjeta web interactiva (3 vistas)", "Descarga en MP4 con logo EXPAND"],
  },
  {
    id: "premium",
    nombre: "Plan Premium Sin Logo",
    precio: 10,
    detalle: ["Tarjeta web interactiva (3 vistas)", "Descarga en MP4 limpia, sin logo EXPAND"],
  },
] as const;

export type PlanId = (typeof PLANES)[number]["id"];

/** Pistas predefinidas (archivos propios en /public/musica, sin derechos de autor). */
export const PISTAS = [
  { id: "cajita-romantica", nombre: "Cajita musical romántica", url: "/musica/cajita-romantica.mp3" },
  { id: "feliz-cumple", nombre: "Feliz cumpleaños (cajita)", url: "/musica/feliz-cumple.mp3" },
  { id: "campanitas", nombre: "Campanitas navideñas", url: "/musica/campanitas.mp3" },
  { id: "suave-piano", nombre: "Arpegio suave", url: "/musica/suave-piano.mp3" },
] as const;

export const LIMITES = { destinatario: 60, mensaje: 600, musica: 120 } as const;

export function formatoSoles(n: number) {
  return `S/ ${n.toFixed(2)}`;
}

/** Texto para compartir: "Sofía, tienes un regalo de Amor 🎁". */
export function fraseRegalo(destinatario: string, categoria: string) {
  const cat = CATEGORIAS.find((c) => c.id === categoria)?.corto ?? "EXPAND";
  return `${destinatario}, tienes un regalo de ${cat} 🎁`;
}
