"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SCENES, W, H, drawWatermark } from "@/lib/scenes";
import type { PlantillaId } from "@/lib/catalog";
import type { CardData } from "@/lib/types";
import { useCanvasFonts } from "@/lib/use-canvas-fonts";

type Props = {
  plantilla: PlantillaId;
  data: CardData;
  sinLogo: boolean;
  musicaUrl?: string | null;
  /** Controles extra (descarga, etc.) que se muestran tras la sorpresa. */
  children?: ReactNode;
  /** Deja espacio arriba para una barra superior (página de muestra). */
  barraSuperior?: boolean;
};

/** Reproduce una plantilla a pantalla completa (9:16) con interacción táctil a 60 fps. */
export default function CardPlayer({ plantilla, data, sinLogo, musicaUrl, children, barraSuperior = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const startRef = useRef(0);
  const tapRef = useRef<number | null>(null);
  const fonts = useCanvasFonts();
  const [tapped, setTapped] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    if (!fonts) return;
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const draw = SCENES[plantilla](data, fonts);
    let raf = 0;
    startRef.current = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const loop = (now: number) => {
      const t = (now - startRef.current) / 1000;
      const tap = tapRef.current === null ? null : (now - tapRef.current) / 1000;
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      draw(ctx, { t, tap });
      if (!sinLogo) drawWatermark(ctx, fonts);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [fonts, plantilla, data, sinLogo]);

  const activar = () => {
    if (tapRef.current !== null) return;
    tapRef.current = performance.now();
    setTapped(true);
    setTimeout(() => setShowControls(true), 3500);
    const audio = audioRef.current;
    if (audio) {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const repetir = () => {
    startRef.current = performance.now();
    tapRef.current = null;
    setTapped(false);
    setShowControls(false);
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => {});
    else {
      audio.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-neutral-950">
      <div
        ref={wrapRef}
        className="relative overflow-hidden bg-black shadow-2xl sm:rounded-3xl"
        style={{ aspectRatio: "9 / 16", height: "min(100dvh, calc(100vw * 16 / 9))" }}
      >
        <canvas
          ref={canvasRef}
          role="button"
          tabIndex={0}
          aria-label={tapped ? `Tarjeta para ${data.destinatario}` : "Toca para abrir la sorpresa"}
          onPointerDown={activar}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && activar()}
          className="absolute inset-0 h-full w-full cursor-pointer touch-manipulation select-none outline-none"
        />
        {!fonts && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-white/70">Preparando tu sorpresa…</div>
        )}

        {musicaUrl && (
          <>
            <audio ref={audioRef} src={musicaUrl} loop preload="auto" />
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={playing ? "Pausar música" : "Reproducir música"}
              title={playing ? "Pausar música" : "Reproducir música"}
              className={`absolute right-4 ${barraSuperior ? "top-16" : "top-4"} z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white`}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" /></svg>
              )}
            </button>
          </>
        )}

        {showControls && (
          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-black/60 to-transparent px-4 pb-5 pt-16 animate-[fadeIn_.5s_ease]">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={repetir}
                className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-neutral-900 shadow hover:bg-white focus-visible:ring-2 focus-visible:ring-white"
              >
                Repetir animación
              </button>
              {children}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
