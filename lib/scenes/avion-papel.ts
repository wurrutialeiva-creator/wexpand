import { H, W, type SceneFactory, clamp, drawHint, drawText, easeInOutCubic, easeOutCubic, fitLine, fitText, drawTextBlock, prog, rng, roundRect, seedFrom, type TextBlock } from "./engine";
import { cloud, fillVertical } from "./kit";

/** Avión de papel dibujado en el origen, apuntando a la derecha. */
function plane(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(s, 0);
  ctx.lineTo(-s, -s * 0.55);
  ctx.lineTo(-s * 0.45, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#dbe7f5";
  ctx.beginPath();
  ctx.moveTo(s, 0);
  ctx.lineTo(-s * 0.45, 0);
  ctx.lineTo(-s * 0.8, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#a9bcd6";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s, 0);
  ctx.lineTo(-s * 0.45, 0);
  ctx.stroke();
}

/** Un avión de papel da vueltas por el cielo; al tocarlo aterriza y se abre como carta. */
export const avionPapel: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "avion");
  const r = rng(seed);
  const clouds = Array.from({ length: 7 }, () => ({ x: r() * W, y: 100 + r() * 1650, s: 90 + r() * 120, v: 14 + r() * 20 }));
  let block: TextBlock | null = null;
  let nameFont = "";
  const path = (t: number) => ({ x: W / 2 + Math.sin(t * 0.8) * 330, y: 820 + Math.sin(t * 1.6) * 260 });

  const PW = W - 160;
  const PH = 1240;
  const PX = 80;
  const PY = 300;

  return (ctx, f) => {
    fillVertical(ctx, ["#8ecdf7", "#cdeafd", "#f3fbff"]);
    for (const c of clouds) cloud(ctx, ((c.x + c.v * f.t) % (W + 400)) - 200, c.y, c.s, "#ffffff", 0.9);

    const land = easeInOutCubic(prog(f.tap, 0, 0.9));
    const unfold = easeOutCubic(prog(f.tap, 0.8, 0.8));
    const tFlight = f.tap === null ? f.t : f.t - f.tap;
    const p = path(f.tap === null ? f.t : f.t - f.tap);
    const pAhead = path(tFlight + 0.05);
    const ang = Math.atan2(pAhead.y - p.y, pAhead.x - p.x);

    // Estela punteada
    if (land < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - land;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (let i = 1; i < 24; i++) {
        const q = path(tFlight - i * 0.06);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 6 - i * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (unfold < 1) {
      const x = p.x + (W / 2 - p.x) * land;
      const y = p.y + (H / 2 - p.y) * land;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang * (1 - land));
      ctx.scale(1 + land * 0.6 - unfold * 1.6, 1 + land * 0.6);
      plane(ctx, 150);
      ctx.restore();
    }

    if (unfold > 0) {
      // Carta abierta
      ctx.save();
      ctx.globalAlpha = unfold;
      ctx.translate(W / 2, H / 2 - 60);
      ctx.scale(0.4 + 0.6 * unfold, 0.4 + 0.6 * unfold);
      ctx.rotate((1 - unfold) * 0.3 - 0.02);
      ctx.translate(-W / 2, -(H / 2 - 60));
      ctx.fillStyle = "rgba(30,60,100,0.15)";
      roundRect(ctx, PX + 14, PY + 18, PW, PH, 18);
      ctx.fill();
      ctx.fillStyle = "#fffdf7";
      roundRect(ctx, PX, PY, PW, PH, 18);
      ctx.fill();
      // Pliegues
      ctx.strokeStyle = "rgba(120,150,190,0.25)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(PX, PY + PH / 3);
      ctx.lineTo(PX + PW, PY + PH / 3);
      ctx.moveTo(PX, PY + (PH * 2) / 3);
      ctx.lineTo(PX + PW, PY + (PH * 2) / 3);
      ctx.stroke();
      // Renglones
      ctx.strokeStyle = "rgba(100,160,220,0.18)";
      ctx.lineWidth = 2;
      for (let y = PY + 360; y < PY + PH - 60; y += 64) {
        ctx.beginPath();
        ctx.moveTo(PX + 60, y);
        ctx.lineTo(PX + PW - 60, y);
        ctx.stroke();
      }
      ctx.restore();

      const k = easeOutCubic(prog(f.tap, 1.3, 0.8));
      drawText(ctx, "Un mensaje volando hacia", W / 2, PY + 120, `italic 500 54px ${fonts.serif}`, "#2a6f97", k);
      if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts.script, "400", 130, PW - 120);
      drawText(ctx, data.destinatario, W / 2, PY + 250, nameFont, "#014f86", k);
      if (k > 0) {
        if (!block) block = fitText(ctx, data.mensaje, { family: fonts.sans, maxWidth: PW - 150, maxHeight: 720, maxSize: 46, minSize: 24, weight: "500", lh: 1.4 });
        drawTextBlock(ctx, block, W / 2, PY + 340 + 760 / 2, "#1d3557", k, prog(f.tap, 1.6, 2.4));
      }
      drawText(ctx, "— con cariño", PX + PW - 90, PY + PH - 70, `italic 500 40px ${fonts.serif}`, "#2a6f97", easeOutCubic(prog(f.tap, 4, 0.8)), "right");
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "¡Atrápalo!", W / 2, 260, `800 80px ${fonts.sans}`, "#ffffff", intro);
    drawHint(ctx, "Toca para atrapar el avión", f, fonts, "#1d4e89");
  };
};
