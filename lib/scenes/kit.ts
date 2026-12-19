import type { CardData } from "@/lib/types";
import {
  H, W, type Burst, type FrameInfo, type Fonts, type TextBlock, clamp, drawGlow, drawText, drawTextBlock, easeOutBack,
  easeOutCubic, fitLine, fitText, heartPath, prog, rng, roundRect,
} from "./engine";

/**
 * Piezas compartidas por las plantillas: bloque de saludo (título, nombre y
 * mensaje), fondos y formas que se repiten. Todo depende solo del tiempo, así
 * que la pantalla y el video exportado salen idénticos.
 */

type Familia = keyof Fonts;

export type MessageOpts = {
  /** Segundos tras el toque en que empieza a aparecer el saludo. */
  start: number;
  title?: string;
  titleFont?: Familia;
  titleWeight?: string;
  titleStyle?: string;
  titleSize?: number;
  titleColor?: string;
  titleY?: number;
  nameFont?: Familia;
  nameWeight?: string;
  nameStyle?: string;
  nameSize?: number;
  nameColor: string;
  nameY: number;
  msgFont?: Familia;
  msgWeight?: string;
  msgStyle?: string;
  msgColor: string;
  /** Centro vertical del mensaje y alto máximo disponible. */
  msgY: number;
  msgH: number;
  msgW?: number;
  msgMax?: number;
  msgMin?: number;
  msgLh?: number;
  /** Tarjeta de fondo opcional detrás del mensaje. */
  panel?: { y: number; h: number; w?: number; color: string; stroke?: string; r?: number };
};

/** Devuelve una función que dibuja el saludo con su animación de entrada. */
export function makeMessage(data: CardData, fonts: Fonts, o: MessageOpts) {
  let block: TextBlock | null = null;
  let nameFont = "";
  return (ctx: CanvasRenderingContext2D, f: FrameInfo, extraAlpha = 1) => {
    if (f.tap === null) return;
    const s = o.start;
    if (o.panel) {
      const a = easeOutCubic(prog(f.tap, s, 0.7)) * extraAlpha;
      if (a > 0) {
        const pw = o.panel.w ?? W - 120;
        const lift = (1 - a) * 40;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = o.panel.color;
        roundRect(ctx, W / 2 - pw / 2, o.panel.y + lift, pw, o.panel.h, o.panel.r ?? 44);
        ctx.fill();
        if (o.panel.stroke) {
          ctx.strokeStyle = o.panel.stroke;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (o.title && o.titleY !== undefined) {
      const k = prog(f.tap, s, 0.8);
      if (k > 0) {
        const sc = easeOutBack(k);
        ctx.save();
        ctx.translate(W / 2, o.titleY);
        ctx.scale(sc, sc);
        const tf = fitLine(ctx, o.title, fonts[o.titleFont ?? "serif"], o.titleWeight ?? "700", o.titleSize ?? 84, W - 140, o.titleStyle ?? "normal");
        drawText(ctx, o.title, 0, 0, tf, o.titleColor ?? o.nameColor, clamp(k * 2) * extraAlpha);
        ctx.restore();
      }
    }
    const nk = easeOutCubic(prog(f.tap, s + 0.3, 0.8));
    if (nk > 0) {
      if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts[o.nameFont ?? "script"], o.nameWeight ?? "400", o.nameSize ?? 120, W - 180, o.nameStyle ?? "normal");
      drawText(ctx, data.destinatario, W / 2, o.nameY + (1 - nk) * 30, nameFont, o.nameColor, nk * extraAlpha);
    }
    const mk = easeOutCubic(prog(f.tap, s + 0.6, 0.8));
    if (mk > 0) {
      if (!block) {
        block = fitText(ctx, data.mensaje, {
          family: fonts[o.msgFont ?? "sans"],
          maxWidth: o.msgW ?? W - 220,
          maxHeight: o.msgH,
          maxSize: o.msgMax ?? 46,
          minSize: o.msgMin ?? 24,
          weight: o.msgWeight ?? "500",
          style: o.msgStyle,
          lh: o.msgLh,
        });
      }
      drawTextBlock(ctx, block, W / 2, o.msgY, o.msgColor, mk * extraAlpha, prog(f.tap, s + 0.7, 2.4));
    }
  };
}

/** Degradado vertical a pantalla completa. */
export function fillVertical(ctx: CanvasRenderingContext2D, stops: string[], y0 = 0, y1 = H) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / Math.max(1, stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Mezcla dos colores hex (#rrggbb). */
export function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => {
    const x = (pa >> s) & 255;
    const y = (pb >> s) & 255;
    return Math.round(x + (y - x) * clamp(t));
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** Posición de una partícula de explosión (misma física que drawBurst). */
export function burstPos(p: Burst, ox: number, oy: number, t: number, gravity = 900) {
  const tt = t - p.delay;
  if (tt <= 0) return null;
  const k = p.drag;
  const e = 1 - Math.exp(-k * tt);
  const x = ox + (p.vx / k) * e + Math.sin(tt * 3 + p.spin) * 18;
  const y = oy + (p.vy / k) * e + (gravity / k) * (tt - e / k);
  if (y > H + 80) return null;
  const alpha = clamp(1 - (tt - 4) / 1.5);
  if (alpha <= 0) return null;
  return { x, y, tt, alpha };
}

/** Explosión de corazoncitos. */
export function drawHeartBurst(ctx: CanvasRenderingContext2D, parts: Burst[], ox: number, oy: number, t: number, gravity = 500) {
  for (const p of parts) {
    const q = burstPos(p, ox, oy, t, gravity);
    if (!q) continue;
    ctx.save();
    ctx.globalAlpha = q.alpha;
    ctx.translate(q.x, q.y);
    ctx.rotate(Math.sin(q.tt * 2 + p.spin) * 0.4);
    ctx.fillStyle = p.color;
    heartPath(ctx, 0, -p.size * 0.6, p.size * 1.4);
    ctx.fill();
    ctx.restore();
  }
}

/** Nube redondeada hecha de círculos. */
export function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color = "#ffffff", alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y, s * 0.38, 0, Math.PI * 2);
  ctx.arc(x - s * 0.1, y - s * 0.22, s * 0.5, 0, Math.PI * 2);
  ctx.arc(x + s * 0.45, y - s * 0.05, s * 0.42, 0, Math.PI * 2);
  ctx.arc(x + s * 0.8, y + s * 0.1, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + s * 0.12, y + s * 0.12, s * 0.7, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Globo redondo con brillo y cuerda. */
export function balloon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, string = 260, sway = 0) {
  ctx.save();
  ctx.strokeStyle = "rgba(60,60,80,0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.15);
  ctx.bezierCurveTo(x + 20 + sway, y + r * 1.15 + string * 0.35, x - 20 - sway, y + r * 1.15 + string * 0.7, x + sway * 0.5, y + r * 1.15 + string);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + r * 1.18);
  ctx.lineTo(x + 12, y + r * 1.18);
  ctx.lineTo(x, y + r * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.92, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Cielo de estrellas que titilan. */
export function makeStars(n: number, seed: number, maxY = H) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r() * W, y: r() * maxY, s: 1 + r() * 3, p: r() * 6, sp: 1 + r() * 2 }));
}
export function drawStars(ctx: CanvasRenderingContext2D, stars: ReturnType<typeof makeStars>, t: number, color = "#ffffff") {
  ctx.fillStyle = color;
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.p));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Fuegos artificiales en bucle a partir de `t` (segundos). */
export type Shell = { x: number; y: number; at: number; color: string; n: number; v: number };
export function makeShells(n: number, seed: number, colors: string[], loop: number, area = { x: 140, w: W - 280, y: 260, h: 600 }): Shell[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => ({
    x: area.x + r() * area.w,
    y: area.y + r() * area.h,
    at: (i / n) * loop + r() * 0.3,
    color: colors[Math.floor(r() * colors.length)],
    n: 26 + Math.floor(r() * 16),
    v: 380 + r() * 260,
  }));
}
export function drawShells(ctx: CanvasRenderingContext2D, shells: Shell[], t: number, loop: number, groundY = H) {
  for (const s of shells) {
    const local = ((t - s.at) % loop + loop) % loop;
    if (t < s.at) continue;
    const climb = 0.7;
    if (local < climb) {
      const k = easeOutCubic(local / climb);
      const y = groundY + (s.y - groundY) * k;
      drawGlow(ctx, "rgba(255,230,180,0.9)", s.x, y, 18, 1);
      ctx.save();
      ctx.strokeStyle = "rgba(255,230,180,0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x, y);
      ctx.lineTo(s.x, y + 90);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    const tt = local - climb;
    if (tt > 2.4) continue;
    const fade = clamp(1 - tt / 2.4);
    if (tt < 0.35) drawGlow(ctx, s.color, s.x, s.y, 220 * (1 - tt / 0.35), 0.6);
    ctx.fillStyle = s.color;
    const k = 2.2;
    const e = 1 - Math.exp(-k * tt);
    for (let i = 0; i < s.n; i++) {
      const a = (i / s.n) * Math.PI * 2;
      const px = s.x + Math.cos(a) * (s.v / k) * e;
      const py = s.y + Math.sin(a) * (s.v / k) * e + 60 * tt * tt;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(px, py, 5 * fade + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = fade * 0.35;
      ctx.beginPath();
      ctx.arc(s.x + Math.cos(a) * (s.v / k) * e * 0.8, s.y + Math.sin(a) * (s.v / k) * e * 0.8 + 50 * tt * tt, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** Halo para fondos claros: se desvanece hacia el mismo color (sin borde gris). */
export function softGlow(ctx: CanvasRenderingContext2D, rgb: [number, number, number], x: number, y: number, r: number, alpha = 1) {
  if (alpha <= 0 || r <= 0) return;
  const [cr, cg, cb] = rgb;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
  g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
