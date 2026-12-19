import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, easeInOutCubic, easeOutCubic, fallingPos, makeFalling, makeSparkles, drawSparkles, prog, seedFrom } from "./engine";
import { makeMessage } from "./kit";

function petal(ctx: CanvasRenderingContext2D, len: number, wid: number, c1: string, c2: string) {
  const g = ctx.createLinearGradient(0, 0, 0, -len);
  g.addColorStop(0, c2);
  g.addColorStop(1, c1);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(wid, -len * 0.2, wid * 0.9, -len, 0, -len);
  ctx.bezierCurveTo(-wid * 0.9, -len, -wid, -len * 0.2, 0, 0);
  ctx.fill();
}

/** Un capullo de rosa que se abre al tocarlo. */
export const rosaEterna: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "rosa");
  const dust = makeSparkles(30, seed, { x: 60, y: 120, w: W - 120, h: H - 400 }, 5);
  const fall = makeFalling(10, seed + 1, { speed: [70, 130], size: [26, 40] });
  const msg = makeMessage(data, fonts, {
    start: 1.4,
    title: "Para siempre",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "400",
    titleSize: 66,
    titleColor: "#e8c879",
    titleY: 1090,
    nameColor: "#ffffff",
    nameY: 1215,
    msgColor: "#f3dede",
    msgFont: "serif",
    msgY: 1480,
    msgH: 330,
    msgMax: 44,
  });

  return (ctx, f) => {
    const bg = ctx.createRadialGradient(W / 2, 760, 50, W / 2, 900, 1200);
    bg.addColorStop(0, "#4a1022");
    bg.addColorStop(1, "#12060a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawSparkles(ctx, dust, f.t, "#f5d98b", "rgba(245,217,139,0.5)", 5);

    const open = f.tap === null ? 0.12 + 0.03 * Math.sin(f.t * 1.6) : 0.15 + 0.85 * easeOutCubic(prog(f.tap, 0, 1.6));
    const move = easeInOutCubic(prog(f.tap, 1.0, 1.0));
    const sc = 1 - move * 0.32;
    const RY = 820 - move * 330;

    ctx.save();
    ctx.translate(W / 2, RY);
    ctx.scale(sc, sc);
    ctx.rotate(Math.sin(f.t * 0.7) * 0.02);

    // Tallo y hojas
    ctx.strokeStyle = "#2d6a4f";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 60);
    ctx.bezierCurveTo(30, 300, -40, 500, 10, 780);
    ctx.stroke();
    for (const [y, dir] of [[320, 1], [520, -1]] as const) {
      ctx.save();
      ctx.translate(dir * 8, y);
      ctx.rotate(dir * 0.9);
      petal(ctx, 150, 55, "#52b788", "#1b4332");
      ctx.restore();
    }

    drawGlow(ctx, "rgba(255,77,109,0.35)", 0, -40, 260 + open * 160, 1);
    // Sépalos
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(Math.PI + (i - 2) * 0.45);
      petal(ctx, 90, 22, "#40916c", "#1b4332");
      ctx.restore();
    }
    // Pétalos: de fuera hacia dentro
    const rings = [
      { n: 6, len: 230, wid: 120, spread: 1.15, c: ["#e5383b", "#7f0a1e"] },
      { n: 5, len: 200, wid: 105, spread: 0.85, c: ["#f25c6a", "#a4161a"] },
      { n: 5, len: 160, wid: 90, spread: 0.55, c: ["#ff758f", "#c9184a"] },
      { n: 4, len: 120, wid: 70, spread: 0.3, c: ["#ff8fa3", "#d00000"] },
    ];
    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.n; i++) {
        const base = ((i + ri * 0.5) / ring.n) * Math.PI * 2;
        const spread = ring.spread * open;
        const a = -Math.PI / 2 + Math.sin(base) * spread + (ri % 2 ? 0.1 : -0.1);
        ctx.save();
        ctx.translate(Math.cos(base) * 10 * open, 30);
        ctx.rotate(a + Math.PI / 2);
        ctx.scale(0.55 + 0.45 * open, 0.75 + 0.25 * open);
        petal(ctx, ring.len, ring.wid * (0.5 + 0.5 * Math.abs(Math.cos(base))), ring.c[0], ring.c[1]);
        ctx.restore();
      }
    });
    // Centro en espiral
    ctx.fillStyle = "#9d0208";
    ctx.beginPath();
    ctx.ellipse(0, -80 - 20 * open, 40 + 20 * open, 55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,180,190,0.6)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let k = 0; k < 40; k++) {
      const a = k * 0.45;
      const rr = 3 + k * 1.1;
      ctx.lineTo(Math.cos(a) * rr, -85 - 20 * open + Math.sin(a) * rr * 0.8);
    }
    ctx.stroke();
    ctx.restore();

    // Pétalos que caen
    if (f.tap !== null) {
      ctx.save();
      ctx.globalAlpha = clamp((f.tap - 1.2) / 1) * 0.85;
      for (const p of fall) {
        const { x, y, rot } = fallingPos(p, f.t);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        petal(ctx, p.size * 1.4, p.size * 0.6, "#ff758f", "#a4161a");
        ctx.restore();
      }
      ctx.restore();
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 1) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Una rosa para ti", W / 2, 300, `italic 400 70px ${fonts.serif}`, "#e8c879", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca la rosa", f, fonts, "#e8c879");
  };
};
