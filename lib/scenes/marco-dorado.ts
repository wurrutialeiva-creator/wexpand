import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawSparkles, drawText, easeInOutCubic, makeSparkles, prog, seedFrom } from "./engine";
import { makeMessage } from "./kit";

/** Marco art déco dorado que se dibuja trazo a trazo al tocar. */
export const marcoDorado: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "marco");
  const sparkles = makeSparkles(26, seed, { x: 100, y: 160, w: W - 200, h: H - 420 }, 5);
  const msg = makeMessage(data, fonts, {
    start: 1.3,
    title: "CON CARIÑO PARA",
    titleFont: "sans",
    titleWeight: "600",
    titleSize: 34,
    titleColor: "#d9b45a",
    titleY: 600,
    nameFont: "serif",
    nameStyle: "italic",
    nameWeight: "500",
    nameSize: 120,
    nameColor: "#f7e7b4",
    nameY: 740,
    msgFont: "serif",
    msgColor: "#efe6d2",
    msgY: 1130,
    msgH: 480,
    msgW: W - 300,
    msgLh: 1.5,
  });

  const gold = (ctx: CanvasRenderingContext2D) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#a07a2c");
    g.addColorStop(0.35, "#f7e7b4");
    g.addColorStop(0.6, "#c9a14a");
    g.addColorStop(1, "#f2d98d");
    return g;
  };

  /** Dibuja un trazo parcial (0..1) a lo largo de una polilínea. */
  const partial = (ctx: CanvasRenderingContext2D, pts: [number, number][], k: number) => {
    if (k <= 0) return;
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let budget = total * clamp(k);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && budget > 0; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const seg = Math.hypot(bx - ax, by - ay);
      const u = Math.min(1, budget / seg);
      ctx.lineTo(ax + (bx - ax) * u, ay + (by - ay) * u);
      budget -= seg;
    }
    ctx.stroke();
  };

  const M = 70;
  const C = 150;
  const outer: [number, number][] = [
    [W / 2, M], [W - M - C, M], [W - M, M + C], [W - M, H - M - C], [W - M - C, H - M], [M + C, H - M], [M, H - M - C], [M, M + C], [M + C, M], [W / 2, M],
  ];
  const I = 110;
  const inner: [number, number][] = [
    [W / 2, I], [W - I, I], [W - I, H - I], [I, H - I], [I, I], [W / 2, I],
  ];

  return (ctx, f) => {
    const bg = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200);
    bg.addColorStop(0, "#1c1a22");
    bg.addColorStop(1, "#08080b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // Líneas diagonales sutiles
    ctx.strokeStyle = "rgba(217,180,90,0.05)";
    ctx.lineWidth = 2;
    for (let x = -H; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
    }

    const k = f.tap === null ? 0.12 + 0.04 * Math.sin(f.t * 1.5) : 0.16 + 0.84 * easeInOutCubic(prog(f.tap, 0, 1.6));
    ctx.save();
    ctx.strokeStyle = gold(ctx);
    ctx.lineWidth = 5;
    partial(ctx, outer, k);
    ctx.lineWidth = 2;
    partial(ctx, inner, k);
    ctx.restore();

    // Abanicos en las esquinas
    const fan = easeInOutCubic(prog(f.tap, 1.0, 0.8));
    if (fan > 0) {
      ctx.save();
      ctx.strokeStyle = gold(ctx);
      ctx.lineWidth = 2;
      ctx.globalAlpha = fan;
      for (const [cx, cy, a0] of [[W / 2, 250, 0], [W / 2, H - 250, Math.PI]] as const) {
        for (let i = 1; i <= 3; i++) {
          ctx.beginPath();
          ctx.arc(cx, cy, 40 * i * fan, Math.PI + a0, Math.PI * 2 + a0);
          ctx.stroke();
        }
        for (let i = 0; i <= 6; i++) {
          const a = Math.PI + a0 + (i / 6) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 120 * fan, cy + Math.sin(a) * 120 * fan);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawSparkles(ctx, sparkles, f.t, "#f7e7b4", "rgba(247,231,180,0.45)", 5);
    }

    // Emblema inicial
    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.5);
    if (intro > 0) {
      drawGlow(ctx, "rgba(217,180,90,0.35)", W / 2, H / 2 - 40, 300, intro);
      ctx.save();
      ctx.globalAlpha = intro;
      ctx.translate(W / 2, H / 2 - 40);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = gold(ctx);
      ctx.lineWidth = 4;
      ctx.strokeRect(-120, -120, 240, 240);
      ctx.lineWidth = 2;
      ctx.strokeRect(-95, -95, 190, 190);
      ctx.restore();
      drawText(ctx, "Para ti", W / 2, H / 2 - 40, `italic 500 64px ${fonts.serif}`, "#f7e7b4", intro);
    }

    msg(ctx, f);
    if (f.tap !== null) drawText(ctx, "◆", W / 2, 1460, `400 40px ${fonts.sans}`, "#d9b45a", clamp((f.tap - 3.5) / 1));
    drawHint(ctx, "Toca para abrir", f, fonts, "#d9b45a", H / 2 + 200);
  };
};
