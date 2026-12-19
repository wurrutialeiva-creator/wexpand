import { H, W, type SceneFactory, clamp, drawBurst, drawHint, drawSparkles, drawText, makeBurst, makeSparkles, prog, rng, seedFrom } from "./engine";
import { fillVertical, makeMessage } from "./kit";

/** Birrete de graduación (dibujado en el origen, ancho ~2·s). */
function cap(ctx: CanvasRenderingContext2D, s: number, tassel: number) {
  ctx.fillStyle = "#11131a";
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, s * 0.1);
  ctx.lineTo(-s * 0.55, s * 0.45);
  ctx.quadraticCurveTo(0, s * 0.65, s * 0.55, s * 0.45);
  ctx.lineTo(s * 0.55, s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1f2330";
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.45);
  ctx.lineTo(s, 0);
  ctx.lineTo(0, s * 0.42);
  ctx.lineTo(-s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Borla
  ctx.strokeStyle = "#e9b949";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(s * 0.7, s * 0.05);
  const tx = s * 0.72 + Math.sin(tassel) * s * 0.06;
  ctx.lineTo(tx, s * 0.55);
  ctx.stroke();
  ctx.fillStyle = "#e9b949";
  ctx.fillRect(tx - 9, s * 0.55, 18, s * 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
}

/** Un birrete que, al tocar, sale volando con otros y lluvia dorada. */
export const graduacion: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "grado");
  const r = rng(seed);
  const GOLD = ["#e9b949", "#f6d77a", "#ffffff", "#c99a2e"];
  const burst = makeBurst(130, seed, GOLD, 1.05);
  const sparkles = makeSparkles(30, seed + 1, { x: 60, y: 100, w: W - 120, h: H - 400 }, 5);
  const thrown = Array.from({ length: 6 }, (_, i) => ({ x: 120 + i * 170 + r() * 40, d: 0.15 + r() * 0.5, vy: 2300 + r() * 600, spin: (r() - 0.5) * 7, s: 90 + r() * 40 }));
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    title: "¡Felicidades!",
    titleFont: "serif",
    titleWeight: "700",
    titleSize: 100,
    titleColor: "#f6d77a",
    titleY: 760,
    nameColor: "#ffffff",
    nameY: 900,
    nameSize: 130,
    msgColor: "#e8eefb",
    msgY: 1260,
    msgH: 440,
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#081631", "#12305e", "#1b3f73"]);
    drawSparkles(ctx, sparkles, f.t, "#f6d77a", "rgba(246,215,122,0.45)", 5);
    // Diploma
    const dipA = f.tap === null ? clamp(f.t / 0.8) : 1 - prog(f.tap, 0, 0.4);
    if (dipA > 0) {
      ctx.save();
      ctx.globalAlpha = dipA;
      ctx.translate(W / 2, 1180);
      ctx.rotate(-0.25);
      ctx.fillStyle = "#f8f1df";
      ctx.fillRect(-260, -45, 520, 90);
      ctx.fillStyle = "#e7dcc0";
      ctx.beginPath();
      ctx.ellipse(-260, 0, 22, 45, 0, 0, Math.PI * 2);
      ctx.ellipse(260, 0, 22, 45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b3243f";
      ctx.fillRect(-20, -46, 40, 92);
      ctx.restore();
      drawText(ctx, "¡Lo lograste!", W / 2, 360, `italic 500 78px ${fonts.serif}`, "#f6d77a", dipA);
    }

    // Birrete principal
    const fly = f.tap === null ? 0 : f.tap;
    const y0 = 820;
    const capY = f.tap === null ? y0 + Math.sin(f.t * 1.5) * 12 : y0 + 120 * fly - 2400 * fly * fly;
    if (capY > -300) {
      ctx.save();
      ctx.translate(W / 2, capY);
      ctx.rotate(f.tap === null ? Math.sin(f.t) * 0.04 : fly * 5);
      cap(ctx, 260, f.t * 2);
      ctx.restore();
    }
    // Birretes lanzados
    if (f.tap !== null) {
      for (const c of thrown) {
        const tt = f.tap - c.d;
        if (tt <= 0) continue;
        const y = H + 100 - c.vy * tt + 1400 * tt * tt;
        if (y > H + 200) continue;
        ctx.save();
        ctx.translate(c.x, y);
        ctx.rotate(c.spin * tt);
        cap(ctx, c.s, f.t * 3);
        ctx.restore();
      }
      drawBurst(ctx, burst, W / 2, 700, f.tap - 0.3, 700);
    }

    msg(ctx, f);
    drawHint(ctx, "Toca para lanzar el birrete", f, fonts, "#f6d77a", 1400);
  };
};
