import { ImageResponse } from "next/og";
import { leerTarjeta } from "@/lib/tarjetas";
import { CATEGORIAS } from "@/lib/catalog";

// Imagen de vista previa (WhatsApp, Facebook, Telegram...). Solo LEE la tarjeta:
// no suma vistas y nunca muestra el mensaje, solo el nombre y la categoría.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await leerTarjeta(slug);
  const nombre = (t?.destinatario ?? "Alguien especial").slice(0, 40);
  const categoria = CATEGORIAS.find((c) => c.id === t?.categoria)?.corto ?? "EXPAND";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg, #3a0714 0%, #9d174d 55%, #e11d74 100%)", color: "white",
        }}
      >
        <div style={{ fontSize: 36, letterSpacing: 10, fontWeight: 800, opacity: 0.9 }}>EXPAND</div>
        <div style={{ fontSize: 104, fontWeight: 700, marginTop: 34, textAlign: "center", padding: "0 60px" }}>{nombre}</div>
        <div style={{ fontSize: 50, marginTop: 14, opacity: 0.95 }}>{`tienes un regalo de ${categoria}`}</div>
        <div style={{ fontSize: 32, marginTop: 44, padding: "14px 40px", borderRadius: 999, background: "rgba(255,255,255,0.2)" }}>
          Toca para abrir
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600", "X-Robots-Tag": "noindex" },
    },
  );
}
