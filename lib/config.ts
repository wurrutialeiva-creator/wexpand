export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51903090821").replace(/\D/g, "");
export const YAPE_NUMBER = process.env.NEXT_PUBLIC_YAPE_NUMBER || "903090821";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function enlaceWhatsApp(texto: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
}
