import { H, W, type SceneFactory, clamp, drawBurst, drawHint, drawText, easeOutCubic, makeBurst, prog, rng, seedFrom } from "./engine";
import { balloon, cloud, fillVertical, makeMessage, softGlow } from "./kit";

/** Cielo lleno de globos: al tocar revientan uno tras otro en confeti. */
export const globosFiesta: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "fiesta");
  const r = rng(seed);
  const COLORS = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#c77dff", "#ff9f1c", "#f15bb5"];
  const spots = [
    [220, 520], [520, 430], [830, 540], [350, 820], [700, 800], [190, 1120], [540, 1080], [880, 1140], [380, 1400], [720, 1420],
  ];
  const balloons = spots.map(([x, y], i) => ({
    x, y, r: 115 + r() * 35, c: COLORS[i % COLORS.length], ph: r() * 6, pop: 0.05 + i * 0.09,
    burst: makeBurst(26, seed + i * 7, COLORS, 0.45),
  }));
  const clouds = Array.from({ length: 4 }, () => ({ x: r() * W, y: 150 + r() * 1400, s: 110 + r() * 90, v: 12 + r() * 14 }));
  const msg = makeMessage(data, fonts, {
    start: 1.2,
    title: "¡Feliz cumpleaños!",
    titleFont: "sans",
    titleWeight: "800",
    titleSize: 92,
    titleColor: "#ef476f",
    titleY: 560,
    nameColor: "#118ab2",
    nameY: 720,
    nameSize: 140,
    msgColor: "#263147",
    msgY: 1100,
    msgH: 540,
    panel: { y: 420, h: 1060, color: "rgba(255,255,255,0.9)", r: 56 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#7fd1f5", "#bfe9ff", "#e9f8ff"]);
    for (const c of clouds) cloud(ctx, ((c.x + c.v * f.t) % (W + 400)) - 200, c.y, c.s, "#ffffff", 0.85);

    msg(ctx, f);

    for (const b of balloons) {
      const bx = b.x + Math.sin(f.t * 0.9 + b.ph) * 16;
      const by = b.y + Math.sin(f.t * 1.3 + b.ph) * 20 - (f.tap === null ? (1 - clamp(f.t / 1.2)) * -300 : 0);
      const popped = f.tap !== null && f.tap >= b.pop;
      if (!popped) {
        const swell = f.tap === null ? 1 : 1 + easeOutCubic(clamp(f.tap / b.pop)) * 0.12;
        balloon(ctx, bx, by, b.r * swell, b.c, 260, Math.sin(f.t + b.ph) * 14);
      } else {
        const tt = f.tap! - b.pop;
        if (tt < 0.25) {
          const k = tt / 0.25;
          softGlow(ctx, [255, 255, 255], bx, by, b.r * (1 + k), 0.9 * (1 - k));
          ctx.save();
          ctx.strokeStyle = b.c;
          ctx.globalAlpha = 1 - k;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(bx, by, b.r * (0.9 + k * 0.8), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawBurst(ctx, b.burst, bx, by, tt, 1100);
      }
    }

    const intro = f.tap === null ? clamp((f.t - 0.5) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "¡Sorpresa!", W / 2, 230, `800 86px ${fonts.sans}`, "#ffffff", intro);
    drawHint(ctx, "Toca para reventar los globos", f, fonts, "#0b4f6c", H - 280);
  };
};
