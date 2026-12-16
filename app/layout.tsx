import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontSans, fontScript, fontSerif } from "@/lib/fonts";
import { SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "EXPAND · Tarjetas Digitales Interactivas", template: "%s · EXPAND" },
  description: "Tarjetas digitales animadas e interactivas para celular: amor, cumpleaños, Navidad, fechas especiales y amistad. Desde S/ 5.",
  openGraph: { siteName: "EXPAND", locale: "es_PE", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e11d74",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fontSans.variable} ${fontSerif.variable} ${fontScript.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
