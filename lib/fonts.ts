import { Great_Vibes, Inter, Playfair_Display } from "next/font/google";

export const fontSerif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  variable: "--nf-serif",
  display: "swap",
});

export const fontSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--nf-sans",
  display: "swap",
});

export const fontScript = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--nf-script",
  display: "swap",
});
