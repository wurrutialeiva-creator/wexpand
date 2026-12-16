import {
  H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, drawTextBlock, easeInOutCubic, easeOutBack, easeOutCubic,
  fallingPos, fitLine, fitText, heartPath, lerp, makeFalling, prog, roundRect, seedFrom, type TextBlock,
} from "./engine";

/** Sobre elegante con sello de lacre: al tocarlo se abre y sale la carta entre pétalos. */
export const sobreAmor: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje);
  const petals = makeFalling(34, seed, { speed: [70, 160], size: [22, 42] });
  const extraPetals = makeFalling(40, seed + 7, { speed: [160, 300], size: [20, 38] });
  let block: TextBlock | null = null;
  let nameFont = "";

  const EW = 820; // ancho del sobre
  const EH = 540;
  const EX = (W - EW) / 2;
  const EY = 980;

  function petal(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, hue: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(rot * 1.3)));
    ctx.fillStyle = hue > 0.5 ? "#e8506d" : "#f4a3b4";
    ctx.beginPath();
    ctx.moveTo(0, -s / 2);
    ctx.bezierCurveTo(s * 0.6, -s * 0.4, s * 0.5, s * 0.4, 0, s / 2);
    ctx.bezierCurveTo(-s * 0.5, s * 0.4, -s * 0.6, -s * 0.4, 0, -s / 2);
    ctx.fill();
    ctx.restore();
  }

  return (ctx, f) => {
    // Fondo
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#3a0714");
    bg.addColorStop(0.55, "#6d1027");
    bg.addColorStop(1, "#2a0510");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawGlow(ctx, "rgba(255,170,180,0.35)", W / 2, EY + EH / 2, 900, 1);

    const open = prog(f.tap, 0.25, 0.9); // solapa
    const seal = prog(f.tap, 0, 0.35); // sello se rompe
    const rise = easeInOutCubic(prog(f.tap, 0.9, 1.3)); // la carta sube
    const grow = easeOutCubic(prog(f.tap, 2.0, 0.9)); // la carta crece al frente
    const envFade = 1 - prog(f.tap, 2.0, 0.7);

    // Pétalos de fondo
    for (const p of petals) {
      const { x, y, rot } = fallingPos(p, f.t);
      petal(ctx, x, y, p.size, rot, p.hue);
    }

    // Título superior
    if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts.script, "400", 120, W - 160);
    const titleA = clamp(f.t / 1.2) * (1 - grow);
    drawText(ctx, "Una carta para", W / 2, 360, `italic 400 48px ${fonts.serif}`, "#f6d5c8", titleA * 0.9);
    drawText(ctx, data.destinatario, W / 2, 490, nameFont, "#ffe9e1", titleA);

    // Flotación suave del sobre
    const bob = Math.sin(f.t * 1.6) * 10 * (1 - open);
    const ey = EY + bob;

    ctx.save();
    ctx.globalAlpha = envFade;

    // Solapa (gira alrededor del borde superior)
    const flap = Math.cos(easeInOutCubic(open) * Math.PI); // 1 -> -1
    const drawFlap = () => {
    ctx.save();
    ctx.translate(0, ey);
    ctx.scale(1, flap);
    ctx.fillStyle = flap > 0 ? "#ead3c2" : "#d9bba7";
    ctx.beginPath();
    ctx.moveTo(EX, 0);
    ctx.lineTo(W / 2, EH * 0.6);
    ctx.lineTo(EX + EW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(120,60,50,0.2)";
    ctx.stroke();
    ctx.restore();
    };

    // Interior / fondo del sobre
    ctx.fillStyle = "#e9d3c4";
    roundRect(ctx, EX, ey, EW, EH, 18);
    ctx.fill();

    if (flap < 0) drawFlap(); // abierta: queda detrás de la carta

    // Carta saliendo (detrás del frente)
    if (f.tap !== null && grow < 1) {
      const lw = EW - 90;
      const lh = 700;
      const lx = EX + 45;
      const ly = ey + 40 - rise * 520;
      ctx.save();
      ctx.fillStyle = "#fffaf4";
      roundRect(ctx, lx, ly, lw, lh, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(160,40,60,0.25)";
      ctx.lineWidth = 3;
      roundRect(ctx, lx + 24, ly + 24, lw - 48, lh - 48, 10);
      ctx.stroke();
      drawText(ctx, "♥", W / 2, ly + 90, `400 56px ${fonts.serif}`, "#b3243f", 1);
      ctx.restore();
    }

    // Frente del sobre (bolsillo)
    ctx.fillStyle = "#f3e1d3";
    ctx.beginPath();
    ctx.moveTo(EX, ey + EH * 0.38);
    ctx.lineTo(W / 2, ey + EH * 0.72);
    ctx.lineTo(EX + EW, ey + EH * 0.38);
    ctx.lineTo(EX + EW, ey + EH - 18);
    ctx.quadraticCurveTo(EX + EW, ey + EH, EX + EW - 18, ey + EH);
    ctx.lineTo(EX + 18, ey + EH);
    ctx.quadraticCurveTo(EX, ey + EH, EX, ey + EH - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(120,60,50,0.18)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (flap >= 0) drawFlap(); // cerrada: tapa el bolsillo

    // Sello de lacre
    if (seal < 1) {
      const sx = W / 2;
      const sy = ey + EH * 0.6;
      const pulse = f.tap === null ? 1 + Math.sin(f.t * 3) * 0.04 : 1;
      const s = (1 + seal * 0.5) * pulse;
      ctx.save();
      ctx.globalAlpha = (1 - seal) * envFade;
      ctx.translate(sx, sy);
      ctx.scale(s, s);
      drawGlow(ctx, "rgba(255,80,100,0.6)", 0, 0, 150, f.tap === null ? 0.5 + 0.3 * Math.sin(f.t * 3) : 0);
      ctx.fillStyle = "#9e1630";
      ctx.beginPath();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = 78 + (i % 2 ? 6 : -2);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#c2213f";
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7d0f24";
      heartPath(ctx, 0, -26, 56);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Pétalos extra tras abrir
    if (f.tap !== null) {
      const a = clamp(f.tap / 0.8);
      ctx.save();
      ctx.globalAlpha = a;
      for (const p of extraPetals) {
        const { x, y, rot } = fallingPos(p, f.tap + 3);
        petal(ctx, x, y, p.size, rot, p.hue);
      }
      ctx.restore();
    }

    // Carta al frente con el mensaje
    if (grow > 0) {
      const lw = lerp(EW - 90, W - 120, grow);
      const lh = lerp(700, 1380, grow);
      const lx = (W - lw) / 2;
      const ly = lerp(EY + 40 - 520, (H - lh) / 2 - 40, grow);
      ctx.save();
      ctx.globalAlpha = clamp(grow * 3);
      ctx.fillStyle = "#fffaf4";
      roundRect(ctx, lx, ly, lw, lh, 18);
      ctx.fill();
      ctx.strokeStyle = "rgba(160,40,60,0.28)";
      ctx.lineWidth = 3;
      roundRect(ctx, lx + 28, ly + 28, lw - 56, lh - 56, 12);
      ctx.stroke();
      ctx.restore();

      const textA = easeOutCubic(prog(f.tap, 2.6, 0.8));
      const cardScale = easeOutBack(clamp(grow));
      ctx.save();
      ctx.translate(W / 2, ly + lh / 2);
      ctx.scale(0.9 + 0.1 * cardScale, 0.9 + 0.1 * cardScale);
      ctx.translate(-W / 2, -(ly + lh / 2));
      drawText(ctx, "♥", W / 2, ly + 120, `400 64px ${fonts.serif}`, "#b3243f", textA);
      const nf = fitLine(ctx, data.destinatario, fonts.script, "400", 110, lw - 160);
      drawText(ctx, data.destinatario, W / 2, ly + 250, nf, "#8a1a30", textA);
      if (!block) {
        block = fitText(ctx, data.mensaje, {
          family: fonts.serif, maxWidth: W - 300, maxHeight: 820, maxSize: 54, minSize: 28, style: "italic", lh: 1.45,
        });
      }
      drawTextBlock(ctx, block, W / 2, ly + lh / 2 + 110, "#4a1520", textA, prog(f.tap, 2.7, 2.4));
      ctx.restore();
    }

    drawHint(ctx, "Toca el sello para abrir", f, fonts, "#ffe1e6");
  };
};
