import { ImageResponse } from "next/og";
import { leerTarjeta } from "@/lib/tarjetas";

export const alt = "Tienes una tarjeta sorpresa de EXPAND";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Nota: esta imagen la piden los bots de vista previa; solo LEE la tarjeta (no suma vistas)
// y nunca muestra el mensaje, solo el nombre del destinatario.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await leerTarjeta(slug);
  const nombre = (t?.destinatario ?? "Alguien especial").slice(0, 40);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg, #3a0714 0%, #9d174d 55%, #e11d74 100%)", color: "white", fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 40, letterSpacing: 8, fontWeight: 800, opacity: 0.9, fontFamily: "sans-serif" }}>EXPAND</div>
        <div style={{ fontSize: 44, marginTop: 40, opacity: 0.9 }}>Una sorpresa para</div>
        <div style={{ fontSize: 110, fontWeight: 700, marginTop: 10, textAlign: "center", padding: "0 60px" }}>{nombre}</div>
        <div style={{ fontSize: 34, marginTop: 40, padding: "14px 36px", borderRadius: 999, background: "rgba(255,255,255,0.18)", fontFamily: "sans-serif" }}>
          Toca para abrir
        </div>
      </div>
    ),
    size,
  );
}
