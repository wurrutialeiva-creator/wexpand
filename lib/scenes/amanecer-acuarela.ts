import { H, W, type SceneFactory, clamp, drawHint, drawText, easeInOutCubic, prog, rng, seedFrom } from "./engine";
import { makeMessage, mix, softGlow } from "./kit";

/** Paisaje en acuarela: al tocar sale el sol, el cielo se entibia y vuelan aves. */
export const amanecerAcuarela: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "amanecer");
  const r = rng(seed);
  const birds = Array.from({ length: 7 }, () => ({ y: 260 + r() * 380, d: r() * 2, sp: 120 + r() * 90, s: 18 + r() * 16, ph: r() * 6 }));
  const hills = [
    { y: 1250, amp: 70, f: 1.3, c: "#f4a6a6", a: 0.55, ph: 0.3 },
    { y: 1380, amp: 90, f: 0.9, c: "#c38fb7", a: 0.6, ph: 1.7 },
    { y: 1520, amp: 60, f: 1.6, c: "#7a6fa8", a: 0.7, ph: 2.9 },
    { y: 1680, amp: 50, f: 1.1, c: "#4d4a7a", a: 0.85, ph: 4.1 },
  ];
  // Bordes irregulares tipo acuarela (fijos por semilla)
  const jitter = hills.map(() => Array.from({ length: 28 }, () => (r() - 0.5) * 22));
  const msg = makeMessage(data, fonts, {
    start: 1.6,
    title: "Un día especial",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 76,
    titleColor: "#8a3b56",
    titleY: 820,
    nameColor: "#4d2a52",
    nameY: 960,
    nameSize: 130,
    msgColor: "#3f2b45",
    msgFont: "serif",
    msgY: 1270,
    msgH: 380,
    panel: { y: 700, h: 830, color: "rgba(255,250,246,0.82)", r: 50 },
  });

  return (ctx, f) => {
    const rise = easeInOutCubic(prog(f.tap, 0, 2.2));
    const top = mix("#b8c6f0", "#ffd3a8", rise);
    const mid = mix("#e6d7f2", "#ffb4a2", rise);
    const low = mix("#fbe3e8", "#fff1d6", rise);
    const g = ctx.createLinearGradient(0, 0, 0, 1400);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, low);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Sol
    const sunY = 1300 - rise * 900 + (f.tap === null ? Math.sin(f.t) * 6 : 0);
    softGlow(ctx, [255, 200, 120], W / 2, sunY, 360 + rise * 160, 0.45 + rise * 0.4);
    if (rise > 0) {
      ctx.save();
      ctx.translate(W / 2, sunY);
      ctx.rotate(f.t * 0.05);
      ctx.fillStyle = `rgba(255,220,160,${0.18 * rise})`;
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-40, -900);
        ctx.lineTo(40, -900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = "#ffcf8b";
    ctx.beginPath();
    ctx.arc(W / 2, sunY, 130, 0, Math.PI * 2);
    ctx.fill();

    // Colinas en capas translúcidas
    hills.forEach((h, i) => {
      ctx.save();
      ctx.globalAlpha = h.a;
      ctx.fillStyle = h.c;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let k = 0; k < 28; k++) {
        const x = (k / 27) * W;
        const y = h.y + Math.sin((x / W) * Math.PI * 2 * h.f + h.ph) * h.amp + jitter[i][k];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Aves
    if (f.tap !== null) {
      ctx.strokeStyle = "#4d3a5c";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const b of birds) {
        const tt = f.tap - 1 - b.d;
        if (tt <= 0) continue;
        const x = -60 + tt * b.sp;
        if (x > W + 60) continue;
        const flap = Math.sin(f.t * 8 + b.ph) * b.s * 0.5;
        ctx.beginPath();
        ctx.moveTo(x - b.s, b.y - flap);
        ctx.quadraticCurveTo(x - b.s * 0.4, b.y - b.s * 0.3, x, b.y);
        ctx.quadraticCurveTo(x + b.s * 0.4, b.y - b.s * 0.3, x + b.s, b.y - flap);
        ctx.stroke();
      }
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Hoy amanece para ti", W / 2, 520, `italic 500 70px ${fonts.serif}`, "#5d3b6b", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para que salga el sol", f, fonts, "#5d3b6b", 640);
  };
};
