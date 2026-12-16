"use client";

import { useEffect, useState } from "react";
import type { Fonts } from "@/lib/scenes";
import { fontSans, fontScript, fontSerif } from "@/lib/fonts";

/** Espera a que las fuentes web estén listas antes de dibujarlas en el canvas. */
export function useCanvasFonts(): Fonts | null {
  const [fonts, setFonts] = useState<Fonts | null>(null);
  useEffect(() => {
    let alive = true;
    const f: Fonts = {
      serif: fontSerif.style.fontFamily,
      sans: fontSans.style.fontFamily,
      script: fontScript.style.fontFamily,
    };
    const loads = [
      `400 40px ${f.serif}`, `italic 400 40px ${f.serif}`, `700 40px ${f.serif}`, `italic 500 40px ${f.serif}`,
      `500 40px ${f.sans}`, `800 40px ${f.sans}`, `400 40px ${f.script}`,
    ].map((spec) => document.fonts.load(spec).catch(() => []));
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([Promise.all(loads), timeout]).then(() => alive && setFonts(f));
    return () => {
      alive = false;
    };
  }, []);
  return fonts;
}
