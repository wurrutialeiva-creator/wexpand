import { H, W, type SceneFactory, clamp, drawHint, drawText, easeInCubic, heartPath, prog, rng, seedFrom } from "./engine";
import { cloud, fillVertical, makeMessage } from "./kit";

/** Racimo de globos de corazón: al tocar se sueltan y descubren el mensaje. */
export const globosCorazon: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "globos");
  const r = rng(seed);
  const COLORS = ["#ff4d6d", "#ff8fab", "#c9184a", "#ffb3c6", "#e5383b", "#ff99ac", "#f72585"];
  const KX = W / 2;
  const KY = 1420;
  const balloons = [
    [540, 640], [370, 720], [710, 720], [450, 880], [630, 880], [300, 920], [780, 920], [540, 1040],
  ].map(([x, y], i) => ({ x, y, s: 210 + r() * 60, c: COLORS[i % COLORS.length], ph: r() * 6, sp: 0.7 + r() * 0.6, d: r() * 0.4 }));
  const clouds = Array.from({ length: 5 }, () => ({ x: r() * W, y: 120 + r() * 1500, s: 120 + r() * 120, v: 10 + r() * 18 }));
  const msg = makeMessage(data, fonts, {
    start: 0.8,
    title: "Para ti, con amor",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 70,
    titleColor: "#c9184a",
    titleY: 620,
    nameColor: "#7a1235",
    nameY: 770,
    msgColor: "#5a1a2e",
    msgY: 1130,
    msgH: 520,
    panel: { y: 470, h: 1000, color: "rgba(255,255,255,0.82)", stroke: "rgba(201,24,74,0.25)" },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#ffc2d4", "#ffe5ec", "#fff5f8"]);
    for (const c of clouds) cloud(ctx, ((c.x + c.v * f.t) % (W + 400)) - 200, c.y, c.s, "#ffffff", 0.75);

    const free = f.tap;
    msg(ctx, f);

    // Cuerdas y globos
    for (const b of balloons) {
      const up = free === null ? 0 : easeInCubic(clamp((free - b.d) / 2.4)) * 2400;
      const bob = Math.sin(f.t * b.sp + b.ph) * 14;
      const x = b.x + Math.sin(f.t * 0.8 + b.ph) * 10 + (free === null ? 0 : Math.sin(free * 1.5 + b.ph) * 40 * clamp(free));
      const y = b.y + bob - up;
      if (y < -300) continue;
      const bottom = y + b.s * 0.95;
      const kx = free === null ? KX : x + Math.sin(free * 3 + b.ph) * 20;
      const ky = free === null ? KY : bottom + 380;
      ctx.strokeStyle = "rgba(122,18,53,0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, bottom);
      ctx.quadraticCurveTo((x + kx) / 2 + 20, (bottom + ky) / 2, kx, ky);
      ctx.stroke();
      const g = ctx.createLinearGradient(x - b.s / 2, y, x + b.s / 2, y + b.s);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.15, b.c);
      g.addColorStop(1, b.c);
      ctx.fillStyle = g;
      heartPath(ctx, x, y, b.s);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(x - b.s * 0.24, y + b.s * 0.2, b.s * 0.06, b.s * 0.1, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Lazo que los une
    if (free === null || free < 0.3) {
      const a = free === null ? 1 : 1 - free / 0.3;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = "#c9184a";
      ctx.beginPath();
      ctx.ellipse(KX - 34, KY + 6, 36, 20, -0.4, 0, Math.PI * 2);
      ctx.ellipse(KX + 34, KY + 6, 36, 20, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(KX, KY + 6, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 1) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Tengo algo para ti", W / 2, 330, `italic 500 66px ${fonts.serif}`, "#a4133c", intro);
    drawHint(ctx, "Toca para soltar los globos", f, fonts, "#a4133c", H - 330);
  };
};
