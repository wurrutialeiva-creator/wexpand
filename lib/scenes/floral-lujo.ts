import {
  H, W, type SceneFactory, clamp, drawHint, drawText, drawTextBlock, easeInOutCubic, easeOutBack, easeOutCubic,
  fallingPos, fitLine, fitText, makeFalling, prog, seedFrom, type TextBlock,
} from "./engine";

type Flower = { x: number; y: number; size: number; petals: number; color: string; center: string; delay: number; rot: number; stem: [number, number] };

/** Estilo editorial: flores que se despliegan suavemente y tipografía serif elegante. */
export const floralLujo: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje);
  const drift = makeFalling(16, seed, { speed: [30, 70], size: [14, 24] });

  // Composición fija tipo ramo en esquinas (superior derecha e inferior izquierda).
  const flowers: Flower[] = [
    { x: 880, y: 250, size: 150, petals: 8, color: "#e9a8a8", center: "#c9a227", delay: 0.0, rot: 0.2, stem: [1080, 520] },
    { x: 700, y: 140, size: 95, petals: 6, color: "#f3cfc6", center: "#b8860b", delay: 0.25, rot: 1.0, stem: [1080, 400] },
    { x: 1010, y: 470, size: 85, petals: 7, color: "#d98c8c", center: "#c9a227", delay: 0.4, rot: 0.6, stem: [1080, 620] },
    { x: 200, y: 1690, size: 160, petals: 8, color: "#e9a8a8", center: "#c9a227", delay: 0.15, rot: 0.4, stem: [0, 1450] },
    { x: 390, y: 1800, size: 100, petals: 6, color: "#f3cfc6", center: "#b8860b", delay: 0.35, rot: 1.3, stem: [0, 1600] },
    { x: 70, y: 1460, size: 90, petals: 7, color: "#d98c8c", center: "#c9a227", delay: 0.5, rot: 0.8, stem: [0, 1300] },
  ];
  const leaves = [
    { x: 760, y: 380, a: -0.6, s: 90 }, { x: 960, y: 640, a: 0.9, s: 80 }, { x: 600, y: 230, a: -1.4, s: 70 },
    { x: 330, y: 1580, a: 2.4, s: 90 }, { x: 120, y: 1300, a: -2.4, s: 80 }, { x: 500, y: 1720, a: 2.0, s: 70 },
  ];
  let block: TextBlock | null = null;

  function drawFlower(ctx: CanvasRenderingContext2D, fl: Flower, k: number, t: number) {
    const e = easeOutBack(clamp(k));
    if (e <= 0.01) {
      // Capullo
      ctx.fillStyle = fl.color;
      ctx.beginPath();
      ctx.ellipse(fl.x, fl.y, fl.size * 0.16, fl.size * 0.24, fl.rot, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(fl.x, fl.y);
    ctx.rotate(fl.rot + Math.sin(t * 0.6 + fl.x) * 0.03 + (1 - e) * 0.6);
    for (let layer = 0; layer < 2; layer++) {
      const n = fl.petals;
      const ls = (layer === 0 ? 1 : 0.62) * fl.size * e;
      ctx.fillStyle = layer === 0 ? fl.color : "#fbe7e1";
      ctx.globalAlpha = layer === 0 ? 0.95 : 0.9;
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.rotate((i / n) * Math.PI * 2 + layer * (Math.PI / n));
        ctx.beginPath();
        ctx.ellipse(0, -ls * 0.5, ls * 0.26, ls * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = fl.center;
    ctx.beginPath();
    ctx.arc(0, 0, fl.size * 0.13 * e, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, s: number, k: number) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(k, k);
    ctx.fillStyle = "#8aa37b";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.35, s, 0);
    ctx.quadraticCurveTo(s * 0.5, s * 0.35, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  return (ctx, f) => {
    ctx.fillStyle = "#f7f1e8";
    ctx.fillRect(0, 0, W, H);
    // Textura de papel sutil
    ctx.fillStyle = "rgba(201,162,39,0.05)";
    for (let i = 0; i < 12; i++) ctx.fillRect(0, i * 170 + 40, W, 1);

    // Marco dorado fino que se dibuja al inicio
    const frame = easeInOutCubic(clamp(f.t / 1.6));
    ctx.save();
    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 3;
    const per = 2 * (W - 120) + 2 * (H - 120);
    ctx.setLineDash([per * frame, per]);
    ctx.strokeRect(60, 60, W - 120, H - 120);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.globalAlpha = frame;
    ctx.strokeRect(84, 84, W - 168, H - 168);
    ctx.restore();

    // Floración: un brote previo, despliegue total tras el toque
    const pre = 0.0;
    const bloomBase = f.tap === null ? pre : f.tap;
    // Tallos
    ctx.strokeStyle = "#7d9670";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const fl of flowers) {
      const k = f.tap === null ? clamp((f.t - 0.6) / 1.2) * 0.35 : 0.35 + 0.65 * easeOutCubic(clamp((f.tap - fl.delay) / 1.2));
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(fl.stem[0], fl.stem[1]);
      const ex = fl.stem[0] + (fl.x - fl.stem[0]) * k;
      const ey = fl.stem[1] + (fl.y - fl.stem[1]) * k;
      ctx.quadraticCurveTo((fl.stem[0] + fl.x) / 2, fl.stem[1], ex, ey);
      ctx.stroke();
      ctx.restore();
    }
    leaves.forEach((l, i) => leaf(ctx, l.x, l.y, l.a + Math.sin(f.t * 0.8 + i) * 0.04, l.s, f.tap === null ? 0 : easeOutBack(clamp((f.tap - 0.2 - i * 0.08) / 0.9))));
    for (const fl of flowers) {
      const k = f.tap === null ? 0 : clamp((bloomBase - 0.3 - fl.delay) / 1.4);
      drawFlower(ctx, fl, k, f.t);
    }

    // Pétalos sueltos tras abrir
    if (f.tap !== null) {
      ctx.save();
      ctx.globalAlpha = clamp(f.tap / 1.5) * 0.7;
      ctx.fillStyle = "#e9a8a8";
      for (const p of drift) {
        const { x, y, rot } = fallingPos(p, f.t);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.4, p.size * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Tipografía editorial
    const intro = clamp((f.t - 0.4) / 1.2);
    const shift = easeOutCubic(prog(f.tap, 0.3, 1.2)) * -240;
    drawText(ctx, "CON CARIÑO PARA", W / 2, 820 + shift, `500 30px ${fonts.sans}`, "#a0812a", intro);
    ctx.save();
    ctx.globalAlpha = intro;
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(W / 2 - 60, 860 + shift, 120, 2);
    ctx.restore();
    const nf = fitLine(ctx, data.destinatario, fonts.serif, "500", 120, W - 240, "italic");
    drawText(ctx, data.destinatario, W / 2, 960 + shift, nf, "#3b2f2a", intro);

    const msgA = easeOutCubic(prog(f.tap, 1.0, 1.2));
    if (msgA > 0) {
      if (!block) {
        block = fitText(ctx, data.mensaje, { family: fonts.serif, maxWidth: W - 300, maxHeight: 620, maxSize: 50, minSize: 28, lh: 1.5 });
      }
      drawTextBlock(ctx, block, W / 2, 1080, "#4a3d36", msgA, prog(f.tap, 1.1, 3.0));
      drawText(ctx, "❦", W / 2, 1460, `400 54px ${fonts.serif}`, "#c9a227", easeOutCubic(prog(f.tap, 3.5, 1)));
    }

    drawHint(ctx, "Toca para que florezca", f, fonts, "#a0812a", H - 300);
  };
};
