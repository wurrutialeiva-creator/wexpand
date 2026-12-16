import type { CardData } from "@/lib/types";

/** Lienzo lógico 9:16. Todas las escenas dibujan en este sistema de coordenadas. */
export const W = 1080;
export const H = 1920;

export type Fonts = { serif: string; sans: string; script: string };

export type FrameInfo = {
  /** Segundos desde que empezó la escena. */
  t: number;
  /** Segundos desde el toque (sorpresa), o null si aún no se ha tocado. */
  tap: number | null;
};

export type SceneDraw = (ctx: CanvasRenderingContext2D, f: FrameInfo) => void;

export type SceneFactory = (data: CardData, fonts: Fonts) => SceneDraw;

// ---------------------------------------------------------------------
// Utilidades matemáticas
// ---------------------------------------------------------------------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFrom(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progreso 0..1 de una fase que empieza en `start` y dura `dur` segundos. */
export const prog = (t: number | null, start: number, dur: number) =>
  t === null ? 0 : clamp((t - start) / dur);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// ---------------------------------------------------------------------
// Sprites (glows pre-renderizados para no usar shadowBlur en cada cuadro)
// ---------------------------------------------------------------------
const spriteCache = new Map<string, HTMLCanvasElement>();

export function glowSprite(color: string, size = 128): HTMLCanvasElement {
  const key = `${color}-${size}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, color);
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  spriteCache.set(key, c);
  return c;
}

export function drawGlow(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, r: number, alpha = 1) {
  if (alpha <= 0 || r <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------
// Texto
// ---------------------------------------------------------------------
export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !line) {
        // Palabra más larga que la línea: se corta por caracteres.
        if (!line && ctx.measureText(word).width > maxWidth) {
          let chunk = "";
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              out.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          line = chunk;
        } else line = test;
      } else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

export type TextBlock = { lines: string[]; size: number; lineHeight: number; font: string };

/** Ajusta el tamaño de letra para que el texto quepa en la caja. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: { family: string; maxWidth: number; maxHeight: number; maxSize: number; minSize: number; weight?: string; style?: string; lh?: number },
): TextBlock {
  const lh = opts.lh ?? 1.35;
  let size = opts.maxSize;
  for (;;) {
    const font = `${opts.style ?? "normal"} ${opts.weight ?? "400"} ${size}px ${opts.family}`;
    ctx.font = font;
    const lines = wrapLines(ctx, text, opts.maxWidth);
    if (lines.length * size * lh <= opts.maxHeight || size <= opts.minSize) {
      return { lines, size, lineHeight: size * lh, font };
    }
    size -= 2;
  }
}

/** Dibuja un bloque centrado verticalmente en `cy`. `reveal` (0..1) muestra el texto progresivamente. */
export function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  block: TextBlock,
  cx: number,
  cy: number,
  color: string,
  alpha = 1,
  reveal = 1,
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.font = block.font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const total = block.lines.reduce((n, l) => n + l.length, 0);
  let budget = Math.floor(total * clamp(reveal));
  const top = cy - ((block.lines.length - 1) * block.lineHeight) / 2;
  block.lines.forEach((line, i) => {
    if (budget <= 0) return;
    const shown = line.slice(0, budget);
    budget -= line.length;
    ctx.globalAlpha = alpha;
    ctx.fillText(shown, cx, top + i * block.lineHeight);
  });
  ctx.restore();
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  alpha = 1,
  align: CanvasTextAlign = "center",
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Recorta el nombre para que quepa en una línea. */
export function fitLine(ctx: CanvasRenderingContext2D, text: string, family: string, weight: string, maxSize: number, maxWidth: number, style = "normal") {
  let size = maxSize;
  for (; size > 24; size -= 2) {
    ctx.font = `${style} ${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
  }
  return `${style} ${weight} ${size}px ${family}`;
}

/** Texto de ayuda que late suavemente antes del toque. */
export function drawHint(ctx: CanvasRenderingContext2D, text: string, f: FrameInfo, fonts: Fonts, color = "#ffffff", y = H - 210) {
  const fadeOut = 1 - prog(f.tap, 0, 0.3);
  if (fadeOut <= 0) return;
  const pulse = 0.55 + 0.45 * Math.sin(f.t * 3.2);
  const appear = clamp((f.t - 0.6) / 0.6);
  drawText(ctx, text, W / 2, y, `500 40px ${fonts.sans}`, color, pulse * fadeOut * appear);
}

// ---------------------------------------------------------------------
// Formas
// ---------------------------------------------------------------------
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function heartPath(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y - s * 0.1, x - s * 0.5, y + s * 0.25);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.55, x - s * 0.1, y + s * 0.75, x, y + s * 0.95);
  ctx.bezierCurveTo(x + s * 0.1, y + s * 0.75, x + s * 0.5, y + s * 0.55, x + s * 0.5, y + s * 0.25);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 0.1, x, y, x, y + s * 0.3);
  ctx.closePath();
}

export function starPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, points = 4, inner = 0.25) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ---------------------------------------------------------------------
// Sistemas de partículas deterministas (función del tiempo => idénticos
// en pantalla y en el video exportado)
// ---------------------------------------------------------------------
export type Falling = { x: number; y: number; speed: number; size: number; sway: number; phase: number; rot: number; spin: number; hue: number };

export function makeFalling(n: number, seed: number, opts: { speed: [number, number]; size: [number, number] }): Falling[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({
    x: r() * W,
    y: r() * H,
    speed: lerp(opts.speed[0], opts.speed[1], r()),
    size: lerp(opts.size[0], opts.size[1], r()),
    sway: 20 + r() * 60,
    phase: r() * Math.PI * 2,
    rot: r() * Math.PI * 2,
    spin: (r() - 0.5) * 2.4,
    hue: r(),
  }));
}

export function fallingPos(p: Falling, t: number) {
  const span = H + 200;
  const y = ((p.y + p.speed * t) % span) - 100;
  const x = p.x + Math.sin(t * 0.9 + p.phase) * p.sway;
  return { x, y, rot: p.rot + p.spin * t };
}

export type Burst = { vx: number; vy: number; size: number; spin: number; color: string; shape: number; drag: number; delay: number };

export function makeBurst(n: number, seed: number, colors: string[], power = 1): Burst[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5;
    const sp = (900 + r() * 1700) * power;
    return {
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 14 + r() * 18,
      spin: (r() - 0.5) * 16,
      color: colors[Math.floor(r() * colors.length)],
      shape: Math.floor(r() * 3),
      drag: 1.6 + r() * 1.2,
      delay: r() * 0.12,
    };
  });
}

/** Confeti con resistencia del aire analítica: x(t) = v/k (1 - e^-kt), y añade gravedad. */
export function drawBurst(ctx: CanvasRenderingContext2D, parts: Burst[], ox: number, oy: number, t: number, gravity = 900) {
  for (const p of parts) {
    const tt = t - p.delay;
    if (tt <= 0) continue;
    const k = p.drag;
    const e = 1 - Math.exp(-k * tt);
    const x = ox + (p.vx / k) * e + Math.sin(tt * 3 + p.spin) * 18;
    const y = oy + (p.vy / k) * e + (gravity / k) * (tt - e / k);
    if (y > H + 60) continue;
    const alpha = clamp(1 - (tt - 4) / 1.5);
    if (alpha <= 0) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(p.spin * tt);
    ctx.scale(1, Math.cos(tt * (4 + Math.abs(p.spin))));
    ctx.fillStyle = p.color;
    if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else if (p.shape === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -p.size / 2);
      ctx.lineTo(p.size / 2, p.size / 2);
      ctx.lineTo(-p.size / 2, p.size / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export type Sparkle = { x: number; y: number; delay: number; life: number; size: number };

export function makeSparkles(n: number, seed: number, area: { x: number; y: number; w: number; h: number }, spread = 6): Sparkle[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({
    x: area.x + r() * area.w,
    y: area.y + r() * area.h,
    delay: r() * spread,
    life: 0.8 + r() * 1.2,
    size: 10 + r() * 26,
  }));
}

/** Destellos que aparecen y desaparecen en bucle. */
export function drawSparkles(ctx: CanvasRenderingContext2D, list: Sparkle[], t: number, color: string, glow: string, loop = 6) {
  for (const s of list) {
    const local = (((t - s.delay) % loop) + loop) % loop;
    if (local > s.life || t < s.delay) continue;
    const k = Math.sin((local / s.life) * Math.PI);
    drawGlow(ctx, glow, s.x, s.y, s.size * 2.2 * k, 0.8 * k);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = color;
    starPath(ctx, s.x, s.y, s.size * k, 4, 0.22);
    ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------------
// Marca de agua EXPAND (obligatoria si sin_logo = false)
// ---------------------------------------------------------------------
export function drawWatermark(ctx: CanvasRenderingContext2D, fonts: Fonts) {
  ctx.save();
  const label = "EXPAND";
  ctx.font = `800 44px ${fonts.sans}`;
  const tw = ctx.measureText(label).width;
  const sub = "tarjetas digitales";
  const w = tw + 120;
  const h = 96;
  const x = W / 2 - w / 2;
  const y = H - 150;
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = "rgba(10,10,20,0.55)";
  roundRect(ctx, x, y, w, h, 48);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 44px ${fonts.sans}`;
  ctx.fillText(label, W / 2, y + 40);
  ctx.font = `500 20px ${fonts.sans}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(sub, W / 2, y + 74);
  // Marca diagonal tenue adicional en la esquina superior (difícil de recortar).
  ctx.globalAlpha = 0.35;
  ctx.font = `800 34px ${fonts.sans}`;
  ctx.textAlign = "right";
  ctx.fillText("EXPAND", W - 48, 70);
  ctx.restore();
}
