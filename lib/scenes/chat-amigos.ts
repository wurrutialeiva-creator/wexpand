import { H, W, type SceneFactory, clamp, drawHint, drawText, easeOutBack, fitLine, fitText, heartPath, prog, rng, roundRect, seedFrom, type TextBlock } from "./engine";

/** Conversación divertida: al tocar llegan las burbujas con el mensaje. */
export const chatAmigos: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "chat");
  const r = rng(seed);
  const doodles = Array.from({ length: 34 }, () => ({ x: r() * W, y: 240 + r() * (H - 240), s: 10 + r() * 16, k: Math.floor(r() * 3), a: r() * 6 }));
  const inicial = (data.destinatario.trim()[0] ?? "?").toUpperCase();
  let block: TextBlock | null = null;
  let bubbleH = 0;
  let bubbleW = 0;
  let nameFont = "";
  const saludo = `¡Hola, ${data.destinatario}!`;

  const bubble = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, mine: boolean, k: number) => {
    if (k <= 0) return;
    ctx.save();
    const ox = mine ? x + w : x;
    ctx.translate(ox, y + h);
    const sc = easeOutBack(k);
    ctx.scale(sc, sc);
    ctx.translate(-ox, -(y + h));
    ctx.globalAlpha = clamp(k * 2);
    ctx.fillStyle = mine ? "#7b5cff" : "#ffffff";
    roundRect(ctx, x, y, w, h, 40);
    ctx.fill();
    ctx.beginPath();
    if (mine) {
      ctx.moveTo(x + w - 30, y + h - 2);
      ctx.lineTo(x + w + 22, y + h + 18);
      ctx.lineTo(x + w - 2, y + h - 40);
    } else {
      ctx.moveTo(x + 30, y + h - 2);
      ctx.lineTo(x - 22, y + h + 18);
      ctx.lineTo(x + 2, y + h - 40);
    }
    ctx.fill();
    ctx.restore();
  };

  return (ctx, f) => {
    ctx.fillStyle = "#eef7f3";
    ctx.fillRect(0, 0, W, H);
    // Garabatos de fondo
    ctx.strokeStyle = "rgba(123,92,255,0.12)";
    ctx.fillStyle = "rgba(123,92,255,0.1)";
    ctx.lineWidth = 4;
    for (const d of doodles) {
      if (d.k === 0) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.s, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.k === 1) {
        heartPath(ctx, d.x, d.y, d.s * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.a);
        ctx.strokeRect(-d.s / 2, -d.s / 2, d.s, d.s);
        ctx.restore();
      }
    }

    // Barra superior
    ctx.fillStyle = "#5a3fd6";
    ctx.fillRect(0, 0, W, 230);
    ctx.fillStyle = "#ffcf56";
    ctx.beginPath();
    ctx.arc(130, 135, 62, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, inicial, 130, 138, `800 60px ${fonts.sans}`, "#5a3fd6");
    if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts.sans, "700", 54, W - 320);
    drawText(ctx, data.destinatario, 230, 115, nameFont, "#ffffff", 1, "left");
    const typing = f.tap === null || f.tap < 3.4;
    drawText(ctx, typing ? "escribiendo…" : "en línea", 230, 172, `500 34px ${fonts.sans}`, "#d9d0ff", 1, "left");

    const k1 = prog(f.tap, 0.1, 0.45);
    const k2 = prog(f.tap, 1.0, 0.5);
    const k3 = prog(f.tap, 3.4, 0.5);

    // Burbuja 1: saludo
    ctx.font = `700 54px ${fonts.sans}`;
    const sw = Math.min(W - 260, ctx.measureText(saludo).width + 90);
    const y1 = 330;
    bubble(ctx, 80, y1, sw, 120, false, k1);
    if (k1 > 0) {
      const sf = fitLine(ctx, saludo, fonts.sans, "700", 54, sw - 80);
      drawText(ctx, saludo, 125, y1 + 62, sf, "#2b2350", clamp(k1 * 2), "left");
    }

    // Burbuja 2: mensaje
    if (!block) {
      block = fitText(ctx, data.mensaje, { family: fonts.sans, maxWidth: W - 360, maxHeight: 880, maxSize: 46, minSize: 26, weight: "500", lh: 1.4 });
      ctx.font = block.font;
      bubbleW = Math.max(...block.lines.map((l) => ctx.measureText(l).width)) + 100;
      bubbleH = block.lines.length * block.lineHeight + 80;
    }
    const y2 = y1 + 170;
    bubble(ctx, 80, y2, bubbleW, bubbleH, false, k2);
    if (k2 > 0) {
      ctx.save();
      ctx.font = block.font;
      ctx.fillStyle = "#2b2350";
      ctx.textBaseline = "middle";
      ctx.globalAlpha = clamp(k2 * 2);
      const total = block.lines.reduce((n, l) => n + l.length, 0);
      let budget = Math.floor(total * prog(f.tap, 1.2, 2.0));
      block.lines.forEach((line, i) => {
        if (budget <= 0) return;
        ctx.fillText(line.slice(0, budget), 130, y2 + 40 + block!.lineHeight * (i + 0.5));
        budget -= line.length;
      });
      ctx.restore();
    }

    // Burbuja 3: corazones
    const y3 = y2 + bubbleH + 60;
    bubble(ctx, W - 80 - 300, y3, 300, 130, true, k3);
    if (k3 > 0) {
      ctx.fillStyle = "#ff6b9d";
      for (let i = 0; i < 3; i++) {
        const b = 1 + 0.12 * Math.sin(f.t * 5 + i);
        ctx.save();
        ctx.globalAlpha = clamp(k3 * 2);
        heartPath(ctx, W - 80 - 230 + i * 80, y3 + 30, 60 * b);
        ctx.fill();
        ctx.restore();
      }
      drawText(ctx, "ahora ✓✓", W - 90, y3 + 175, `500 30px ${fonts.sans}`, "#7c7aa0", clamp(k3 * 2), "right");
    }

    // Indicador "escribiendo"
    if (typing) {
      const yy = f.tap === null ? 330 : f.tap < 1.0 ? y1 + 170 : y2 + bubbleH + 60;
      const show = f.tap === null ? clamp((f.t - 0.4) / 0.4) : f.tap < 0.1 || (f.tap > 0.6 && f.tap < 1.0) || (f.tap > 2.8 && f.tap < 3.4) ? 1 : 0;
      if (show > 0) {
        ctx.save();
        ctx.globalAlpha = show;
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, 80, yy, 200, 100, 50);
        ctx.fill();
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = "#9b8cff";
          ctx.beginPath();
          ctx.arc(130 + i * 50, yy + 50 - Math.max(0, Math.sin(f.t * 7 - i * 0.8)) * 14, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    drawHint(ctx, "Toca para leer el mensaje", f, fonts, "#5a3fd6");
  };
};
