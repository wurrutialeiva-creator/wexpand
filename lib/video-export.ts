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
  /** Segundos. Si no se indica, se calcula según el largo del mensaje. */
  duracion?: number;
  onProgress?: (p: number) => void;
};

const OUT_W = 720;
const OUT_H = 1280;
const FPS = 30;
const TAP_AT = 1.5;
const BITRATE = 5_000_000;

/** Duración mínima del video descargado, en segundos. */
export const DURACION_MINIMA = 15;
/** Tope para que el archivo no pese demasiado en el celular. */
export const DURACION_MAXIMA = 45;
/** Caracteres por segundo que se le dan a la persona para leer con calma. */
const LECTURA_CPS = 14;
/** Toque (1.5 s) + revelado del mensaje (~4 s) + unos segundos al final. */
const MARGEN_FIJO = 8.5;

/**
 * Duración del video según el mensaje: 15 s como mínimo; si el mensaje es
 * largo, se alarga para que se pueda leer completo (máx. 45 s).
 */
export function duracionVideo(mensaje: string, destinatario = ""): number {
  const chars = (mensaje + " " + destinatario).trim().length;
  const necesario = MARGEN_FIJO + chars / LECTURA_CPS;
  return Math.round(Math.min(DURACION_MAXIMA, Math.max(DURACION_MINIMA, necesario)));
}

const MIME_CANDIDATOS = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

function soportaWebCodecs() {
  return typeof window !== "undefined" && typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";
}

function soportaMediaRecorder() {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && "captureStream" in HTMLCanvasElement.prototype;
}

export function soportaExportacion() {
  return soportaWebCodecs() || soportaMediaRecorder();
}

function elegirMime() {
  return MIME_CANDIDATOS.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

function crearLienzo(opts: ExportOptions) {
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const draw = SCENES[opts.plantilla](opts.data, opts.fonts);
  const pintar = (t: number) => {
    ctx.setTransform(OUT_W / W, 0, 0, OUT_H / H, 0, 0);
    draw(ctx, { t, tap: t >= TAP_AT ? t - TAP_AT : null });
    if (!opts.sinLogo) drawWatermark(ctx, opts.fonts);
  };
  return { canvas, pintar };
}

/**
 * Descarga la música y la deja exactamente del largo del video (en bucle si
 * es corta, con un fundido al final). Devuelve null si no se puede (p. ej. CORS).
 */
async function prepararMusica(url: string, duracion: number): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) return null;
    const bytes = await res.arrayBuffer();
    const sampleRate = 44100;
    const off = new OfflineAudioContext(2, Math.ceil(duracion * sampleRate), sampleRate);
    const decoded = await off.decodeAudioData(bytes);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.loop = true;
    const gain = off.createGain();
    const fade = Math.min(1.5, duracion / 4);
    gain.gain.setValueAtTime(1, 0);
    gain.gain.setValueAtTime(1, duracion - fade);
    gain.gain.linearRampToValueAtTime(0, duracion);
    src.connect(gain).connect(off.destination);
    src.start(0);
    return await off.startRendering();
  } catch {
    return null;
  }
}

/**
 * Camino principal: dibuja cada cuadro con su tiempo exacto y lo codifica con
 * WebCodecs en un MP4 normal (con su duración real en el archivo). No depende
 * de que el celular grabe en tiempo real, así que el video siempre dura lo que debe.
 * Devuelve null si el navegador no puede codificar (se usa MediaRecorder).
 */
async function exportarConWebCodecs(opts: ExportOptions, duracion: number): Promise<Blob | null> {
  if (!soportaWebCodecs()) return null;
  const mb = await import("mediabunny");
  if (!(await mb.canEncodeVideo("avc", { width: OUT_W, height: OUT_H, bitrate: BITRATE, frameRate: FPS }))) return null;

  const musica = opts.musicaUrl ? await prepararMusica(opts.musicaUrl, duracion) : null;
  const conAudio =
    !!musica && (await mb.canEncodeAudio("aac", { numberOfChannels: musica.numberOfChannels, sampleRate: musica.sampleRate, bitrate: 128_000 }));
  // Si hay música pero no se puede codificar en AAC, mejor usar MediaRecorder para no perderla.
  if (musica && !conAudio) return null;

  const { canvas, pintar } = crearLienzo(opts);
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const video = new mb.CanvasSource(canvas, { codec: "avc", bitrate: BITRATE, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: FPS });
  let audio: InstanceType<typeof mb.AudioBufferSource> | null = null;
  if (conAudio) {
    audio = new mb.AudioBufferSource({ codec: "aac", bitrate: 128_000 });
    output.addAudioTrack(audio);
  }

  try {
    await output.start();
    if (audio && musica) {
      await audio.add(musica);
      audio.close();
    }
    const total = Math.round(duracion * FPS);
    for (let i = 0; i < total; i++) {
      const t = i / FPS;
      pintar(t);
      await video.add(t, 1 / FPS);
      if (i % 10 === 0) {
        opts.onProgress?.(i / total);
        // Deja respirar a la interfaz para que se vea el progreso.
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    video.close();
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  }
  opts.onProgress?.(1);
  return new Blob([target.buffer!], { type: "video/mp4" });
}

/** Respaldo: graba el lienzo en tiempo real con MediaRecorder. */
async function exportarConMediaRecorder(opts: ExportOptions, duracion: number): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
  const { canvas, pintar } = crearLienzo(opts);
  const stream = canvas.captureStream(FPS);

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
  const recorder = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: BITRATE });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

  // El tiempo de la animación solo avanza mientras la pestaña está visible:
  // si el celular cambia de app, se pausa la grabación y luego continúa.
  let t = 0;
  let last = performance.now();
  const onVis = () => {
    if (document.hidden) {
      if (recorder.state === "recording") recorder.pause();
      audioEl?.pause();
    } else {
      last = performance.now();
      if (recorder.state === "paused") recorder.resume();
      audioEl?.play().catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", onVis);

  // Sin "timeslice": así el archivo sale con su duración bien escrita.
  recorder.start();

  try {
    await new Promise<void>((resolve) => {
      const frame = () => {
        const now = performance.now();
        if (!document.hidden) t += Math.min(0.1, (now - last) / 1000);
        last = now;
        pintar(t);
        opts.onProgress?.(Math.min(1, t / duracion));
        if (t >= duracion) return resolve();
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  } finally {
    document.removeEventListener("visibilitychange", onVis);
  }

  recorder.stop();
  await done;
  audioEl?.pause();
  await audioCtx?.close().catch(() => {});
  stream.getTracks().forEach((tr) => tr.stop());

  const type = recorder.mimeType || mimeType || "video/webm";
  const ext = type.includes("mp4") ? "mp4" : "webm";
  return { blob: new Blob(chunks, { type: type.split(";")[0] }), ext };
}

/** Genera el video de la animación (MP4 siempre que el navegador pueda). */
export async function exportarVideo(opts: ExportOptions): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
  const duracion = opts.duracion ?? duracionVideo(opts.data.mensaje, opts.data.destinatario);
  try {
    const blob = await exportarConWebCodecs(opts, duracion);
    if (blob) return { blob, ext: "mp4" };
  } catch {
    // Si WebCodecs falla en este celular, se intenta con MediaRecorder.
  }
  if (!soportaMediaRecorder()) throw new Error("sin-soporte");
  return exportarConMediaRecorder(opts, duracion);
}
