import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawSparkles, drawText, makeSparkles, prog, seedFrom } from "./engine";
import { fillVertical, makeMessage } from "./kit";

/** Esferas navideñas colgantes que se balancean y brillan al tocar. */
export const esferasDoradas: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "esferas");
  const sparkles = makeSparkles(40, seed, { x: 40, y: 60, w: W - 80, h: 900 }, 4);
  const balls = [
    { x: 150, len: 300, r: 80, c: ["#fff1c1", "#d4a017", "#7a5200"] },
    { x: 330, len: 520, r: 110, c: ["#ffb3b3", "#c1121f", "#5c0000"] },
    { x: 540, len: 380, r: 130, c: ["#fff1c1", "#d4a017", "#7a5200"] },
    { x: 750, len: 560, r: 100, c: ["#ffffff", "#c9d6df", "#6c7a89"] },
    { x: 930, len: 320, r: 85, c: ["#ffb3b3", "#c1121f", "#5c0000"] },
  ].map((b, i) => ({ ...b, ph: i * 1.3 }));
  const msg = makeMessage(data, fonts, {
    start: 0.9,
    title: "Felices Fiestas",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 92,
    titleColor: "#7a5200",
    titleY: 1020,
    nameColor: "#0b3d2e",
    nameY: 1150,
    nameSize: 120,
    msgColor: "#2c3e35",
    msgFont: "serif",
    msgY: 1420,
    msgH: 290,
    msgMax: 42,
    panel: { y: 900, h: 700, color: "#fbf6ea", stroke: "#d4a017", r: 30 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#021a12", "#06402b", "#0a5137"]);
    // Rama de pino arriba
    ctx.fillStyle = "#0f5132";
    for (let i = 0; i < 26; i++) {
      ctx.save();
      ctx.translate(i * 44, 30 + Math.sin(i) * 8);
      ctx.rotate(0.5 + Math.sin(i * 2.3) * 0.4);
      ctx.fillRect(-4, 0, 8, 80);
      ctx.restore();
    }

    const energy = f.tap === null ? 0.06 : 0.06 + 0.22 * Math.exp(-f.tap * 0.7);
    const shine = f.tap === null ? 0 : clamp(f.tap / 0.5);
    if (f.tap !== null) drawSparkles(ctx, sparkles, f.t, "#ffe8a3", "rgba(255,232,163,0.6)", 4);

    for (const b of balls) {
      const ang = Math.sin(f.t * 1.6 + b.ph) * energy;
      const ex = b.x + Math.sin(ang) * b.len;
      const ey = 40 + Math.cos(ang) * b.len;
      ctx.strokeStyle = "#d4a017";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x, 40);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      // Tapa
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-ang);
      ctx.fillStyle = "#b8860b";
      ctx.fillRect(-b.r * 0.22, 0, b.r * 0.44, b.r * 0.28);
      ctx.restore();
      const cx = ex + Math.sin(ang) * b.r * 1.2;
      const cy = ey + Math.cos(ang) * b.r * 1.2;
      if (shine > 0) drawGlow(ctx, "rgba(255,226,140,0.5)", cx, cy, b.r * 2.2, shine);
      const g = ctx.createRadialGradient(cx - b.r * 0.35, cy - b.r * 0.35, b.r * 0.1, cx, cy, b.r);
      g.addColorStop(0, b.c[0]);
      g.addColorStop(0.5, b.c[1]);
      g.addColorStop(1, b.c[2]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, b.r, b.r * 0.25, 0, 0, Math.PI);
      ctx.stroke();
    }

    const intro = f.tap === null ? clamp((f.t - 0.4) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Un brillo para ti", W / 2, 1150, `italic 500 76px ${fonts.serif}`, "#f3d27a", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para hacerlas brillar", f, fonts, "#f3d27a", 1300);
  };
};
