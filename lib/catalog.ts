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
    id: "corazon-latido",
    nombre: "Corazón Latiente",
    categoria: "amor",
    descripcion: "Un gran corazón que late y, al tocarlo, estalla en una lluvia de corazoncitos.",
    colores: ["#1f030b", "#c9184a", "#ffb3c1"],
  },
  {
    id: "cielo-estrellas",
    nombre: "Noche de Estrellas",
    categoria: "amor",
    descripcion: "Un cielo nocturno donde las estrellas se unen hasta dibujar un corazón.",
    colores: ["#060a1f", "#3b2063", "#e9d8ff"],
  },
  {
    id: "globos-corazon",
    nombre: "Globos de Amor",
    categoria: "amor",
    descripcion: "Un racimo de globos de corazón que se suelta al cielo y deja ver tu mensaje.",
    colores: ["#ffc2d4", "#ff4d6d", "#c9184a"],
  },
  {
    id: "rosa-eterna",
    nombre: "Rosa Eterna",
    categoria: "amor",
    descripcion: "Un capullo de rosa que se abre pétalo a pétalo entre destellos dorados.",
    colores: ["#12060a", "#e5383b", "#e8c879"],
  },
  {
    id: "cumple-vela",
    nombre: "Pastel con Vela",
    categoria: "cumpleanos",
    descripcion: "Pastel minimalista con vela encendida: al tocar se apaga y explota el confeti.",
    colores: ["#fff4ea", "#f7a8b8", "#ffd166"],
  },
  {
    id: "globos-fiesta",
    nombre: "Globos de Fiesta",
    categoria: "cumpleanos",
    descripcion: "Un cielo lleno de globos de colores que revientan uno a uno en confeti.",
    colores: ["#7fd1f5", "#ef476f", "#ffd166"],
  },
  {
    id: "pinata",
    nombre: "Piñata Sorpresa",
    categoria: "cumpleanos",
    descripcion: "Una piñata de estrella que se rompe de un toque y deja caer una lluvia de dulces.",
    colores: ["#ff4d9d", "#ffbe0b", "#3a86ff"],
  },
  {
    id: "neon-fiesta",
    nombre: "Neón de Fiesta",
    categoria: "cumpleanos",
    descripcion: "Un letrero de neón que parpadea, se enciende y arranca la fiesta con luces de colores.",
    colores: ["#120a1f", "#ff2bd6", "#00f0ff"],
  },
  {
    id: "banderines",
    nombre: "Fiesta de Banderines",
    categoria: "cumpleanos",
    descripcion: "Guirnaldas de banderines y una insignia de “Hoy es tu día” con lluvia de serpentinas.",
    colores: ["#fff6d6", "#ff595e", "#1982c4"],
  },
  {
    id: "navidad-regalo",
    nombre: "Regalo Navideño",
    categoria: "navidad",
    descripcion: "Caja de regalo en una noche de luces bokeh que se abre con nieve y destellos dorados.",
    colores: ["#0b1530", "#c1272d", "#f2c14e"],
  },
  {
    id: "arbol-luces",
    nombre: "Árbol de Luces",
    categoria: "navidad",
    descripcion: "Un árbol nevado cuyas luces se encienden una a una hasta brillar la estrella.",
    colores: ["#060b26", "#1b6b41", "#ffe066"],
  },
  {
    id: "globo-nieve",
    nombre: "Bola de Nieve",
    categoria: "navidad",
    descripcion: "Una bola de cristal con una casita: al tocarla se agita y la nieve se arremolina.",
    colores: ["#2a0508", "#6fa3d8", "#f6dd9a"],
  },
  {
    id: "fuegos-anio-nuevo",
    nombre: "Fuegos de Año Nuevo",
    categoria: "navidad",
    descripcion: "La ciudad de noche se ilumina con fuegos artificiales para recibir el Año Nuevo.",
    colores: ["#03040f", "#2a1a5e", "#ffd166"],
  },
  {
    id: "esferas-doradas",
    nombre: "Esferas Doradas",
    categoria: "navidad",
    descripcion: "Esferas navideñas que se balancean y brillan sobre un fondo verde pino.",
    colores: ["#021a12", "#d4a017", "#c1121f"],
  },
  {
    id: "floral-lujo",
    nombre: "Floral de Lujo",
    categoria: "especiales",
    descripcion: "Estilo editorial con flores que se despliegan suavemente y tipografía serif elegante.",
    colores: ["#f7f1e8", "#c9a227", "#d98c8c"],
  },
  {
    id: "graduacion",
    nombre: "Birrete de Graduación",
    categoria: "especiales",
    descripcion: "Un birrete sale volando junto a otros entre confeti dorado para celebrar el logro.",
    colores: ["#081631", "#11131a", "#e9b949"],
  },
  {
    id: "marco-dorado",
    nombre: "Marco Art Déco",
    categoria: "especiales",
    descripcion: "Un marco dorado de líneas geométricas que se dibuja trazo a trazo sobre fondo negro.",
    colores: ["#08080b", "#c9a14a", "#f7e7b4"],
  },
  {
    id: "mariposas",
    nombre: "Jardín de Mariposas",
    categoria: "especiales",
    descripcion: "Mariposas posadas en un ramo que levantan el vuelo y revelan tu mensaje.",
    colores: ["#e7f6ee", "#9b5de5", "#ff8fab"],
  },
  {
    id: "amanecer-acuarela",
    nombre: "Amanecer Acuarela",
    categoria: "especiales",
    descripcion: "Un paisaje en acuarela donde sale el sol, el cielo se entibia y vuelan las aves.",
    colores: ["#b8c6f0", "#ffb4a2", "#7a6fa8"],
  },
  {
    id: "polaroid-amistad",
    nombre: "Polaroid de Amistad",
    categoria: "amistad",
    descripcion: "Foto instantánea con destellos, stickers animados y un mensaje que aparece poco a poco.",
    colores: ["#ffe8f0", "#7bdff2", "#b2f7ef"],
  },
  {
    id: "avion-papel",
    nombre: "Avión de Papel",
    categoria: "amistad",
    descripcion: "Un avión de papel da vueltas por el cielo y, al atraparlo, se abre como una carta.",
    colores: ["#8ecdf7", "#ffffff", "#014f86"],
  },
  {
    id: "chat-amigos",
    nombre: "Chat de Amigos",
    categoria: "amistad",
    descripcion: "Una conversación divertida: tu mensaje llega en burbujas, como en un chat.",
    colores: ["#eef7f3", "#5a3fd6", "#ffcf56"],
  },
  {
    id: "arcoiris",
    nombre: "Arcoíris de Amistad",
    categoria: "amistad",
    descripcion: "Dos nubecitas sonrientes que se unen con un arcoíris lleno de destellos.",
    colores: ["#d0ebff", "#ff6b6b", "#9775fa"],
  },
  {
    id: "burbujas",
    nombre: "Burbujas Mágicas",
    categoria: "amistad",
    descripcion: "Burbujas de jabón iridiscentes: al reventar la más grande aparece tu mensaje.",
    colores: ["#a9def9", "#d0f4de", "#e4c1f9"],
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
