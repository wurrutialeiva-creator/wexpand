import { randomBytes } from "node:crypto";

/** Convierte un nombre en un prefijo seguro: "Sofía Pérez" -> "sofia-perez". */
export function normalizarNombre(nombre: string): string {
  const base = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return base || "tarjeta";
}

/** Slug no predecible: nombre + 6 caracteres hex aleatorios criptográficos (ej. sofia-8f92a1). */
export function generarSlug(nombre: string): string {
  return `${normalizarNombre(nombre)}-${randomBytes(3).toString("hex")}`;
}

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*-[a-f0-9]{6,}$/;

export function slugValido(slug: string): boolean {
  return slug.length <= 80 && SLUG_REGEX.test(slug);
}
