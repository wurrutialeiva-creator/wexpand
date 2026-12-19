import { H, W, type SceneFactory, clamp, drawBurst, drawHint, drawText, easeInOutCubic, easeOutBack, makeBurst, makeFalling, prog, rng, seedFrom, starPath } from "./engine";
import { fillVertical, makeMessage } from "./kit";

/** Guirnaldas de banderines y una insignia "Hoy es tu día": al tocar caen serpentinas. */
export const banderines: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "banderines");
  const r = rng(seed);
  const COLORS = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93", "#ff924c"];
  const streamers = makeFalling(22, seed, { speed: [260, 420], size: [90, 160] }).map((s, i) => ({ ...s, c: COLORS[i % COLORS.length] }));
  const burstL = makeBurst(80, seed + 1, COLORS, 0.9);
  const burstR = makeBurst(80, seed + 2, COLORS, 0.9);
  const dots = Array.from({ length: 30 }, () => ({ x: r() * W, y: r() * H, s: 5 + r() * 8, c: COLORS[Math.floor(r() * COLORS.length)] }));
  const garlands = [
    { y: 90, sag: 120, n: 9, off: 0 },
    { y: 40, sag: 220, n: 11, off: 2 },
  ];
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    title: "¡Feliz cumpleaños!",
    titleFont: "serif",
    titleWeight: "700",
    titleSize: 88,
    titleColor: "#1982c4",
    titleY: 760,
    nameColor: "#ff595e",
    nameY: 910,
    nameSize: 140,
    msgColor: "#33334d",
    msgY: 1270,
    msgH: 480,
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#fff6d6", "#ffe8ef"]);
    for (const d of dots) {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Guirnaldas
    for (const g of garlands) {
      const wave = Math.sin(f.t * 1.2 + g.off) * 10;
      const yAt = (x: number) => g.y + g.sag * Math.sin((x / W) * Math.PI) + wave * Math.sin((x / W) * Math.PI);
      ctx.strokeStyle = "#6b4f3a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, yAt(x));
      ctx.stroke();
      for (let i = 0; i < g.n; i++) {
        const x = ((i + 0.5) / g.n) * W;
        const y = yAt(x);
        const sw = Math.sin(f.t * 2 + i + g.off) * 0.08;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sw);
        ctx.fillStyle = COLORS[(i + g.off) % COLORS.length];
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.lineTo(42, 0);
        ctx.lineTo(0, 100);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Insignia
    const up = easeInOutCubic(prog(f.tap, 0.2, 0.9));
    const pop = f.tap === null ? easeOutBack(clamp(f.t / 0.9)) : 1 - up * 0.45;
    const by = 900 - up * 380;
    ctx.save();
    ctx.translate(W / 2, by);
    ctx.scale(pop, pop);
    ctx.rotate(Math.sin(f.t * 1.4) * 0.05);
    ctx.fillStyle = "#ffca3a";
    starPath(ctx, 0, 0, 330, 16, 0.86);
    ctx.fill();
    ctx.fillStyle = "#ff595e";
    ctx.beginPath();
    ctx.arc(0, 0, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.setLineDash([14, 14]);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawText(ctx, "HOY ES", 0, -70, `800 64px ${fonts.sans}`, "#ffffff");
    drawText(ctx, "TU DÍA", 0, 30, `800 104px ${fonts.sans}`, "#ffffff");
    drawText(ctx, "★ ★ ★", 0, 120, `800 40px ${fonts.sans}`, "#ffca3a");
    ctx.restore();

    // Serpentinas
    if (f.tap !== null) {
      const a = clamp((f.tap - 0.1) / 0.4);
      ctx.save();
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      for (const s of streamers) {
        const x = s.x + Math.sin(f.t * 0.9 + s.phase) * s.sway;
        const yy = ((s.speed * f.tap - 100 - s.y * 0.7) % (H + 500) + (H + 500)) % (H + 500) - 300;
        if (s.speed * f.tap < s.y * 0.7) continue;
        ctx.strokeStyle = s.c;
        ctx.globalAlpha = a;
        ctx.beginPath();
        for (let k = 0; k <= 24; k++) {
          const py = yy - k * (s.size / 24) * 1.6;
          const px = x + Math.sin(k * 0.8 + f.t * 4 + s.phase) * 18;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
      drawBurst(ctx, burstL, 80, H - 260, f.tap - 0.1);
      drawBurst(ctx, burstR, W - 80, H - 260, f.tap - 0.1);
    }

    msg(ctx, f);
    drawHint(ctx, "Toca para empezar la fiesta", f, fonts, "#6a4c93", 1450);
  };
};
