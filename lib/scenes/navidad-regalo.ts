import {
  H, W, type SceneFactory, clamp, drawGlow, drawHint, drawSparkles, drawText, drawTextBlock, easeInCubic, easeOutBack,
  easeOutCubic, fallingPos, fitLine, fitText, makeFalling, makeSparkles, prog, rng, roundRect, seedFrom, starPath, type TextBlock,
} from "./engine";

/** Caja de regalo en noche de bokeh: al tocar se abre con nieve y destellos dorados. */
export const navidadRegalo: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje);
  const r = rng(seed);
  const BOKEH = ["rgba(255,196,92,0.55)", "rgba(255,120,90,0.45)", "rgba(120,200,255,0.4)", "rgba(255,240,200,0.5)", "rgba(120,255,170,0.35)"];
  const bokeh = Array.from({ length: 26 }, () => ({
    x: r() * W, y: r() * H * 0.9, rad: 50 + r() * 130, c: BOKEH[Math.floor(r() * BOKEH.length)], p: r() * 6, sp: 0.3 + r() * 0.6,
  }));
  const snow = makeFalling(110, seed + 9, { speed: [60, 170], size: [4, 11] });
  const goldBurst = Array.from({ length: 70 }, () => {
    const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.1;
    return { a, sp: 500 + r() * 900, s: 8 + r() * 18, d: r() * 0.25 };
  });
  const sparkles = makeSparkles(26, seed + 4, { x: 80, y: 120, w: W - 160, h: H - 240 }, 5);
  const stars = Array.from({ length: 60 }, () => ({ x: r() * W, y: r() * 800, s: 1 + r() * 2.5, p: r() * 6 }));
  let block: TextBlock | null = null;

  const BX = W / 2;
  const BY = 1260; // base de la caja (parte superior del cuerpo)
  const BW = 520;
  const BH = 420;

  return (ctx, f) => {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#050a1f");
    bg.addColorStop(0.6, "#0b1a3d");
    bg.addColorStop(1, "#142a52");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(f.t * 2 + s.p);
      ctx.fillStyle = "#fff";
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;

    for (const b of bokeh) {
      const k = 0.6 + 0.4 * Math.sin(f.t * b.sp + b.p);
      drawGlow(ctx, b.c, b.x + Math.sin(f.t * 0.3 + b.p) * 30, b.y + Math.cos(f.t * 0.25 + b.p) * 20, b.rad, k);
    }

    const lid = prog(f.tap, 0.1, 1.1);
    const lidE = easeInCubic(lid);
    const light = easeOutCubic(prog(f.tap, 0.25, 0.8)) * (1 - 0.75 * easeOutCubic(prog(f.tap, 1.4, 1.2)));
    const textIn = easeOutCubic(prog(f.tap, 1.0, 1.0));
    const snowA = clamp(f.tap === null ? 0.25 : 0.25 + f.tap / 1.5);
    const boxDown = easeOutCubic(prog(f.tap, 1.2, 1.0)) * 120;

    // Nieve
    ctx.fillStyle = "#ffffff";
    for (const p of snow) {
      const { x, y } = fallingPos(p, f.t);
      ctx.globalAlpha = snowA * (0.5 + p.hue * 0.5);
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Encabezado previo
    const head = f.tap === null ? clamp(f.t / 1) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Un regalo para", W / 2, 420, `italic 400 54px ${fonts.serif}`, "#f2d48a", head);
    const nfTop = fitLine(ctx, data.destinatario, fonts.script, "400", 120, W - 160);
    drawText(ctx, data.destinatario, W / 2, 540, nfTop, "#ffffff", head);

    ctx.save();
    ctx.translate(0, boxDown);
    // Haz de luz dorada
    if (light > 0) {
      const g = ctx.createLinearGradient(0, BY - 900, 0, BY);
      g.addColorStop(0, "rgba(255,215,120,0)");
      g.addColorStop(1, `rgba(255,215,120,${0.45 * light})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(BX - BW / 2 + 40, BY);
      ctx.lineTo(BX - 420, BY - 900);
      ctx.lineTo(BX + 420, BY - 900);
      ctx.lineTo(BX + BW / 2 - 40, BY);
      ctx.closePath();
      ctx.fill();
      drawGlow(ctx, "rgba(255,220,140,0.9)", BX, BY, 420 * light, 0.9);
    }

    // Balanceo previo al toque
    const wig = f.tap === null ? Math.sin(f.t * 2.2) * 0.03 * (Math.sin(f.t * 0.7) > 0.6 ? 1 : 0.2) : 0;
    ctx.save();
    ctx.translate(BX, BY + BH);
    ctx.rotate(wig);
    ctx.translate(-BX, -(BY + BH));

    // Sombra
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(BX, BY + BH + 10, BW * 0.6, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cuerpo
    const body = ctx.createLinearGradient(BX - BW / 2, 0, BX + BW / 2, 0);
    body.addColorStop(0, "#a3161f");
    body.addColorStop(0.5, "#d42a33");
    body.addColorStop(1, "#9a121b");
    ctx.fillStyle = body;
    roundRect(ctx, BX - BW / 2, BY, BW, BH, 14);
    ctx.fill();
    // Cinta vertical
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(BX - 36, BY, 72, BH);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(BX - 36, BY, 14, BH);
    ctx.restore();

    // Tapa (sale volando y gira)
    ctx.save();
    const lx = BX + lidE * 380;
    const ly = BY - 40 - lidE * 900 - Math.sin(lid * Math.PI) * 120;
    ctx.translate(lx, ly);
    ctx.rotate(wig + lidE * 1.2);
    ctx.globalAlpha = 1 - prog(f.tap, 0.8, 0.4);
    ctx.fillStyle = "#c11f29";
    roundRect(ctx, -BW / 2 - 24, 0, BW + 48, 90, 14);
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(-36, 0, 72, 90);
    // Moño
    ctx.fillStyle = "#f6cd61";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 160, -150, s * 200, 10, 0, 0);
      ctx.fill();
    }
    ctx.fillStyle = "#e0a92e";
    ctx.beginPath();
    ctx.arc(0, -6, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Destellos dorados que salen de la caja
    if (f.tap !== null) {
      for (const g of goldBurst) {
        const tt = f.tap - 0.3 - g.d;
        if (tt <= 0 || tt > 2.6) continue;
        const dist = g.sp * (1 - Math.exp(-2.2 * tt)) / 2.2;
        const x = BX + Math.cos(g.a) * dist;
        const y = BY + Math.sin(g.a) * dist + 60 * tt * tt;
        const a = 1 - tt / 2.6;
        drawGlow(ctx, "rgba(255,210,110,0.9)", x, y, g.s * 2.5, a);
        ctx.globalAlpha = a;
        ctx.fillStyle = "#fff3c4";
        starPath(ctx, x, y, g.s, 4, 0.3);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();

    if (f.tap !== null) drawSparkles(ctx, sparkles, f.tap, "#fff3c4", "rgba(255,210,110,0.8)", 5);

    // Mensaje
    if (textIn > 0) {
      const sc = easeOutBack(textIn);
      ctx.save();
      ctx.translate(W / 2, 330);
      ctx.scale(sc, sc);
      drawText(ctx, "¡Felices Fiestas!", 0, 0, `700 88px ${fonts.serif}`, "#f2c14e", 1);
      ctx.restore();
      const nf = fitLine(ctx, data.destinatario, fonts.script, "400", 110, W - 160);
      drawText(ctx, data.destinatario, W / 2, 470, nf, "#ffffff", textIn);
      if (!block) {
        block = fitText(ctx, data.mensaje, { family: fonts.serif, maxWidth: W - 200, maxHeight: 500, maxSize: 50, minSize: 28, lh: 1.4 });
      }
      drawTextBlock(ctx, block, W / 2, 820, "#fdf6e3", textIn, prog(f.tap, 1.3, 2.4));
    }

    drawHint(ctx, "Toca el regalo para abrirlo", f, fonts, "#f2d48a");
  };
};
