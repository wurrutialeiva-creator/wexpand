import {
  H, W, type SceneFactory, clamp, drawBurst, drawGlow, drawHint, drawText, drawTextBlock, easeOutBack, easeOutCubic,
  fitLine, fitText, makeBurst, prog, rng, roundRect, seedFrom, type TextBlock,
} from "./engine";

/** Pastel minimalista con vela: al tocar se apaga y explota el confeti. */
export const cumpleVela: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje);
  const COLORS = ["#ff5d8f", "#ffd166", "#06d6a0", "#118ab2", "#ef476f", "#c77dff", "#ff9f1c"];
  const burstL = makeBurst(110, seed, COLORS, 0.9);
  const burstR = makeBurst(110, seed + 1, COLORS, 0.9);
  const burstC = makeBurst(90, seed + 2, COLORS, 1.1);
  const r = rng(seed + 3);
  const dots = Array.from({ length: 40 }, () => ({ x: r() * W, y: r() * H, s: 4 + r() * 8, c: COLORS[Math.floor(r() * COLORS.length)], p: r() * 6 }));
  const smoke = Array.from({ length: 7 }, (_, i) => ({ d: i * 0.12, sway: 20 + r() * 30, s: 30 + r() * 30 }));
  let block: TextBlock | null = null;

  const CX = W / 2;
  const CAKE_TOP = 1060;

  return (ctx, f) => {
    // Fondo pastel
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#fff6ee");
    bg.addColorStop(1, "#ffe1e8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (const d of dots) {
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(f.t * 1.5 + d.p);
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, d.y + Math.sin(f.t + d.p) * 8, d.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const out = prog(f.tap, 0, 0.35); // la llama se apaga
    const textIn = easeOutCubic(prog(f.tap, 0.9, 0.9));
    const cakeShift = easeOutCubic(prog(f.tap, 0.6, 1.0)) * 260;

    // Encabezado
    const head = f.tap === null ? clamp(f.t / 1) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Pide un deseo…", W / 2, 420, `italic 400 64px ${fonts.serif}`, "#7a3b4f", head);

    ctx.save();
    ctx.translate(0, cakeShift);

    // Plato
    ctx.fillStyle = "rgba(122,59,79,0.12)";
    ctx.beginPath();
    ctx.ellipse(CX, CAKE_TOP + 560, 420, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(CX, CAKE_TOP + 540, 400, 44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Piso inferior
    ctx.fillStyle = "#f7a8b8";
    roundRect(ctx, CX - 320, CAKE_TOP + 260, 640, 280, 36);
    ctx.fill();
    ctx.fillStyle = "#fbd0da";
    roundRect(ctx, CX - 320, CAKE_TOP + 260, 640, 70, 36);
    ctx.fill();
    // Piso superior
    ctx.fillStyle = "#fff0f3";
    roundRect(ctx, CX - 230, CAKE_TOP + 40, 460, 240, 30);
    ctx.fill();
    // Glaseado que gotea
    ctx.fillStyle = "#ff8fab";
    ctx.beginPath();
    ctx.moveTo(CX - 230, CAKE_TOP + 70);
    for (let i = 0; i <= 10; i++) {
      const x = CX - 230 + i * 46;
      const drip = i % 2 ? 60 + (i % 3) * 18 : 30;
      ctx.quadraticCurveTo(x - 23, CAKE_TOP + 70 + drip, x, CAKE_TOP + 70);
    }
    ctx.lineTo(CX + 230, CAKE_TOP + 40);
    ctx.lineTo(CX - 230, CAKE_TOP + 40);
    ctx.closePath();
    ctx.fill();
    roundRect(ctx, CX - 230, CAKE_TOP + 30, 460, 50, 25);
    ctx.fill();
    // Perlitas
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "#ffd166" : "#ffffff";
      ctx.beginPath();
      ctx.arc(CX - 280 + i * 70, CAKE_TOP + 420, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vela
    const VX = CX;
    const VY = CAKE_TOP - 170;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, VX - 22, VY, 44, 210, 10);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, VX - 22, VY, 44, 210, 10);
    ctx.clip();
    ctx.strokeStyle = "#7bdff2";
    ctx.lineWidth = 14;
    for (let i = -2; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(VX - 40, VY + i * 40);
      ctx.lineTo(VX + 40, VY + i * 40 + 40);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(VX, VY);
    ctx.lineTo(VX, VY - 22);
    ctx.stroke();

    // Llama
    if (out < 1) {
      const k = 1 - out;
      const flick = 1 + Math.sin(f.t * 13) * 0.06 + Math.sin(f.t * 7.3) * 0.05;
      const fx = VX + Math.sin(f.t * 5) * 3;
      const fy = VY - 30;
      drawGlow(ctx, "rgba(255,200,90,0.55)", fx, fy - 30, 260 * k * flick, 1);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(k * flick, k * (1 + Math.sin(f.t * 9) * 0.08));
      const g = ctx.createRadialGradient(0, -20, 4, 0, -30, 70);
      g.addColorStop(0, "#fffbe6");
      g.addColorStop(0.45, "#ffd166");
      g.addColorStop(1, "#ff7b00");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -110);
      ctx.bezierCurveTo(36, -60, 38, -10, 0, 8);
      ctx.bezierCurveTo(-38, -10, -36, -60, 0, -110);
      ctx.fill();
      ctx.restore();
    }

    // Humo tras apagar
    if (f.tap !== null) {
      for (const s of smoke) {
        const tt = f.tap - s.d;
        if (tt <= 0 || tt > 2.4) continue;
        const a = (1 - tt / 2.4) * 0.35;
        ctx.globalAlpha = a;
        ctx.fillStyle = "#9a8c98";
        ctx.beginPath();
        ctx.arc(VX + Math.sin(tt * 3) * s.sway, VY - 40 - tt * 160, s.s * (0.6 + tt * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Confeti
    if (f.tap !== null) {
      drawBurst(ctx, burstL, 120, H - 200, f.tap - 0.15);
      drawBurst(ctx, burstR, W - 120, H - 200, f.tap - 0.15);
      drawBurst(ctx, burstC, W / 2, 900, f.tap - 0.05, 700);
    }

    // Mensaje
    if (textIn > 0) {
      const sc = easeOutBack(textIn);
      ctx.save();
      ctx.translate(W / 2, 300);
      ctx.scale(sc, sc);
      drawText(ctx, "¡Feliz cumpleaños!", 0, 0, `700 84px ${fonts.serif}`, "#c9184a", 1);
      ctx.restore();
      const nf = fitLine(ctx, data.destinatario, fonts.script, "400", 120, W - 160);
      drawText(ctx, data.destinatario, W / 2, 440, nf, "#7a3b4f", textIn);
      if (!block) {
        block = fitText(ctx, data.mensaje, { family: fonts.sans, maxWidth: W - 200, maxHeight: 420, maxSize: 46, minSize: 26, weight: "500" });
      }
      drawTextBlock(ctx, block, W / 2, 780, "#4d2433", textIn, prog(f.tap, 1.2, 2.2));
    }

    drawHint(ctx, "Toca para soplar la vela", f, fonts, "#7a3b4f");
  };
};
