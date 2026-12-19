import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, easeOutCubic, prog, rng, seedFrom, starPath } from "./engine";
import { drawStars, fillVertical, makeMessage, makeStars } from "./kit";

/** Cielo nocturno: al tocar, las estrellas se unen formando un corazón. */
export const cieloEstrellas: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "cielo");
  const stars = makeStars(170, seed, H);
  const r = rng(seed + 1);
  const CX = W / 2;
  const CY = 640;
  const N = 18;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(a), 3);
    const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
    return { x: CX + x * 19 + (r() - 0.5) * 10, y: CY + y * 19 + (r() - 0.5) * 10, p: r() * 6 };
  });
  const shooting = Array.from({ length: 4 }, (_, i) => ({ at: 1.6 + i * 2.3, x: 80 + r() * 500, y: 80 + r() * 300 }));
  const msg = makeMessage(data, fonts, {
    start: 1.4,
    title: "Mi universo eres tú",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "400",
    titleSize: 64,
    titleColor: "#e9d8ff",
    titleY: 1040,
    nameColor: "#ffffff",
    nameY: 1170,
    msgColor: "#e8e6ff",
    msgY: 1460,
    msgH: 380,
    msgMax: 44,
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#060a1f", "#151a45", "#3b2063"]);
    drawStars(ctx, stars, f.t);

    // Luna
    drawGlow(ctx, "rgba(255,244,214,0.35)", 880, 220, 200, 1);
    ctx.fillStyle = "#fff4d6";
    ctx.beginPath();
    ctx.arc(880, 220, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b1130";
    ctx.beginPath();
    ctx.arc(910, 200, 64, 0, Math.PI * 2);
    ctx.fill();

    // Constelación
    const draw = easeOutCubic(prog(f.tap, 0, 1.6));
    if (draw > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(220,200,255,0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const segs = draw * N;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= Math.ceil(segs); i++) {
        const a = pts[(i - 1) % N];
        const b = pts[i % N];
        const k = Math.min(1, segs - (i - 1));
        ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
      }
      ctx.stroke();
      ctx.restore();
      drawGlow(ctx, "rgba(255,120,180,0.25)", CX, CY + 20, 380 * draw, 1);
    }
    pts.forEach((p, i) => {
      const lit = f.tap === null ? 0 : clamp((f.tap - (i / N) * 1.6) / 0.3);
      const tw = 0.6 + 0.4 * Math.sin(f.t * 2 + p.p);
      const s = 9 + lit * 9;
      drawGlow(ctx, "rgba(255,230,255,0.8)", p.x, p.y, s * 3 * tw, 0.6 + lit * 0.4);
      ctx.fillStyle = "#ffffff";
      starPath(ctx, p.x, p.y, s * tw, 4, 0.3);
      ctx.fill();
    });

    // Estrellas fugaces
    if (f.tap !== null) {
      for (const s of shooting) {
        const local = (f.tap - s.at) % 9.2;
        if (f.tap < s.at || local > 0.9) continue;
        const k = local / 0.9;
        const x = s.x + k * 600;
        const y = s.y + k * 260;
        const g = ctx.createLinearGradient(x - 220, y - 95, x, y);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(255,255,255,${0.9 * (1 - k)})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - 220, y - 95);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }

    const intro = f.tap === null ? clamp((f.t - 0.4) / 1) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Mira el cielo esta noche…", W / 2, 1120, `italic 400 58px ${fonts.serif}`, "#e9d8ff", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para unir las estrellas", f, fonts, "#e9d8ff");
  };
};
