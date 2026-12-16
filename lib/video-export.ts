"use client";

import { SCENES, W, H, drawWatermark, type Fonts } from "@/lib/scenes";
import type { PlantillaId } from "@/lib/catalog";
import type { CardData } from "@/lib/types";

export type ExportOptions = {
  plantilla: PlantillaId;
  data: CardData;
  /** Viene SIEMPRE del servidor (Supabase), nunca de la URL. */
  sinLogo: boolean;
  fonts: Fonts;
  musicaUrl?: string | null;
  duracion?: number;
  onProgress?: (p: number) => void;
};

const MIME_CANDIDATOS = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function soportaExportacion() {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && "captureStream" in HTMLCanvasElement.prototype;
}

function elegirMime() {
  return MIME_CANDIDATOS.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

/** Graba la animación con HTML5 Canvas + MediaRecorder y devuelve el archivo. */
export async function exportarVideo(opts: ExportOptions): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
  const duracion = opts.duracion ?? 12;
  const OUT_W = 720;
  const OUT_H = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const draw = SCENES[opts.plantilla](opts.data, opts.fonts);

  const stream = canvas.captureStream(30);

  // Música (opcional). Si el origen no permite CORS, se graba solo el video.
  let audioEl: HTMLAudioElement | null = null;
  let audioCtx: AudioContext | null = null;
  if (opts.musicaUrl) {
    try {
      audioEl = new Audio();
      audioEl.crossOrigin = "anonymous";
      audioEl.src = opts.musicaUrl;
      audioEl.loop = true;
      audioCtx = new AudioContext();
      const src = audioCtx.createMediaElementSource(audioEl);
      const dest = audioCtx.createMediaStreamDestination();
      src.connect(dest);
      await audioEl.play();
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch {
      audioEl?.pause();
      audioEl = null;
    }
  }

  const mimeType = elegirMime();
  const recorder = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

  const TAP_AT = 1.5;
  const start = performance.now();
  recorder.start(250);

  await new Promise<void>((resolve) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;
      ctx.setTransform(OUT_W / W, 0, 0, OUT_H / H, 0, 0);
      draw(ctx, { t, tap: t >= TAP_AT ? t - TAP_AT : null });
      if (!opts.sinLogo) drawWatermark(ctx, opts.fonts);
      opts.onProgress?.(Math.min(1, t / duracion));
      if (t >= duracion) return resolve();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  recorder.stop();
  await done;
  audioEl?.pause();
  await audioCtx?.close().catch(() => {});
  stream.getTracks().forEach((t) => t.stop());

  const type = recorder.mimeType || mimeType || "video/webm";
  const ext = type.includes("mp4") ? "mp4" : "webm";
  return { blob: new Blob(chunks, { type: type.split(";")[0] }), ext };
}
