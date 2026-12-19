import { H, W, type SceneFactory, clamp, drawHint, drawText, easeOutCubic, fitLine, prog, rng, seedFrom } from "./engine";
import { fillVertical, makeMessage } from "./kit";

function bubble(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,0.05)");
  g.addColorStop(0.8, "rgba(200,230,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0.5)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Borde iridiscente
  const hue = (t * 40) % 360;
  ctx.lineWidth = Math.max(2, r * 0.04);
  ctx.strokeStyle = `hsla(${hue},90%,70%,0.6)`;
  ctx.beginPath();
  ctx.arc(x, y, r, -0.4, 1.6);
  ctx.stroke();
  ctx.strokeStyle = `hsla(${(hue + 140) % 360},90%,70%,0.6)`;
  ctx.beginPath();
  ctx.arc(x, y, r, 1.6, 5.9);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.4, y - r * 0.42, r * 0.16, r * 0.09, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Burbujas de jabón; al tocar la burbuja grande, revienta y libera el mensaje. */
export const burbujas: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "burbujas");
  const r = rng(seed);
  const small = Array.from({ length: 26 }, () => ({ x: r() * W, y: r() * (H + 300), r: 20 + r() * 70, sp: 50 + r() * 90, ph: r() * 6 }));
  const drops = Array.from({ length: 28 }, (_, i) => ({ a: (i / 28) * Math.PI * 2 + r() * 0.2, v: 500 + r() * 500, s: 5 + r() * 8 }));
  const BX = W / 2;
  const BY = 820;
  const BR = 330;
  let nameFont = "";
  const msg = makeMessage(data, fonts, {
    start: 0.5,
    title: "¡Gracias por tu amistad!",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 66,
    titleColor: "#3a0ca3",
    titleY: 660,
    nameColor: "#0077b6",
    nameY: 800,
    nameSize: 130,
    msgColor: "#14213d",
    msgY: 1140,
    msgH: 480,
    panel: { y: 540, h: 900, color: "rgba(255,255,255,0.6)", r: 60 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#a9def9", "#d0f4de", "#e4c1f9"]);

    for (const b of small) {
      const span = H + 300;
      const y = span - (((b.y + b.sp * f.t) % span) + span) % span - 100;
      const x = b.x + Math.sin(f.t * 0.8 + b.ph) * 30;
      bubble(ctx, x, y, b.r, f.t + b.ph, 0.9);
    }

    msg(ctx, f);

    // Burbuja grande con el nombre
    const popT = f.tap;
    if (popT === null || popT < 0.12) {
      const wob = 1 + Math.sin(f.t * 2.4) * 0.02;
      const swell = popT === null ? 1 : 1 + popT * 0.8;
      const appear = easeOutCubic(clamp(f.t / 1));
      ctx.save();
      ctx.translate(BX, BY + Math.sin(f.t * 1.2) * 14);
      ctx.scale(wob * swell * appear, (2 - wob) * swell * appear);
      bubble(ctx, 0, 0, BR, f.t);
      if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts.script, "400", 120, BR * 1.6);
      drawText(ctx, "Para", 0, -70, `italic 500 54px ${fonts.serif}`, "#3a0ca3");
      drawText(ctx, data.destinatario, 0, 40, nameFont, "#0077b6");
      ctx.restore();
    } else {
      const tt = popT - 0.12;
      if (tt < 0.8) {
        const k = 1 - tt / 0.8;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 6 * k;
        ctx.beginPath();
        ctx.arc(BX, BY, BR * (1.1 + tt * 0.6), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        for (const d of drops) {
          const dist = (d.v / 3) * (1 - Math.exp(-3 * tt));
          ctx.beginPath();
          ctx.arc(BX + Math.cos(d.a) * (BR + dist), BY + Math.sin(d.a) * (BR + dist) + 300 * tt * tt, d.s * k, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    const intro = f.tap === null ? clamp((f.t - 0.4) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Una burbuja de alegría", W / 2, 300, `italic 500 66px ${fonts.serif}`, "#3a0ca3", intro);
    drawHint(ctx, "Toca para reventar la burbuja", f, fonts, "#3a0ca3", 1330);
  };
};
