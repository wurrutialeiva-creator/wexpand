import { H, W, type SceneFactory, clamp, drawHint, drawText, easeInOutCubic, prog, rng, seedFrom } from "./engine";
import { fillVertical, makeMessage } from "./kit";

function butterfly(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, flap: number, rot: number, c1: string, c2: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const k = 0.25 + 0.75 * Math.abs(Math.cos(flap));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * k, 1);
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.ellipse(s * 0.45, -s * 0.3, s * 0.5, s * 0.38, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(s * 0.35, s * 0.25, s * 0.32, s * 0.26, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(s * 0.55, -s * 0.35, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#3d2c3e";
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.07, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3d2c3e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.38);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.6, -s * 0.2, -s * 0.66);
  ctx.moveTo(0, -s * 0.38);
  ctx.quadraticCurveTo(s * 0.1, -s * 0.6, s * 0.2, -s * 0.66);
  ctx.stroke();
  ctx.restore();
}

/** Mariposas posadas sobre un ramo: al tocar levantan el vuelo y revelan el mensaje. */
export const mariposas: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "mariposas");
  const r = rng(seed);
  const PAL = [["#ff8fab", "#ffc2d1"], ["#9b5de5", "#cdb4db"], ["#00bbf9", "#a2d2ff"], ["#fee440", "#ffd6a5"], ["#f15bb5", "#ffafcc"]];
  const flock = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return {
      hx: W / 2 + Math.cos(a) * (90 + r() * 70),
      hy: 900 + Math.sin(a) * (70 + r() * 60),
      ox: 100 + r() * (W - 200),
      oy: 160 + r() * 1500,
      ax: 60 + r() * 90,
      ay: 40 + r() * 70,
      sp: 0.4 + r() * 0.5,
      ph: r() * 6,
      s: 50 + r() * 40,
      c: PAL[i % PAL.length],
      d: r() * 0.5,
      flap: 8 + r() * 5,
    };
  });
  const flowers = Array.from({ length: 9 }, (_, i) => ({ x: 40 + i * 125 + r() * 30, h: 120 + r() * 160, c: PAL[(i + 2) % PAL.length][0] }));
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    title: "Un día especial para",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 62,
    titleColor: "#7b2cbf",
    titleY: 640,
    nameColor: "#3c096c",
    nameY: 780,
    msgColor: "#3d2c3e",
    msgFont: "serif",
    msgY: 1120,
    msgH: 470,
    panel: { y: 520, h: 960, color: "rgba(255,255,255,0.86)", r: 60 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#e7f6ee", "#f6ecfb", "#fdf0f5"]);
    // Flores al pie
    for (const fl of flowers) {
      const sw = Math.sin(f.t * 1.2 + fl.x) * 8;
      ctx.strokeStyle = "#74a57f";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(fl.x, H);
      ctx.quadraticCurveTo(fl.x + sw, H - fl.h / 2, fl.x + sw, H - fl.h);
      ctx.stroke();
      ctx.fillStyle = fl.c;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + f.t * 0.2;
        ctx.beginPath();
        ctx.arc(fl.x + sw + Math.cos(a) * 20, H - fl.h + Math.sin(a) * 20, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(fl.x + sw, H - fl.h, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ramo central (antes del toque)
    const bouquet = f.tap === null ? clamp(f.t / 0.8) : 1 - prog(f.tap, 0.2, 0.6);
    if (bouquet > 0) {
      ctx.save();
      ctx.globalAlpha = bouquet;
      ctx.strokeStyle = "#52796f";
      ctx.lineWidth = 8;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2, 1260);
        ctx.quadraticCurveTo(W / 2 + i * 30, 1080, W / 2 + i * 70, 930);
        ctx.stroke();
      }
      ctx.fillStyle = "#f7c6d9";
      ctx.beginPath();
      ctx.moveTo(W / 2 - 110, 1080);
      ctx.lineTo(W / 2 + 110, 1080);
      ctx.lineTo(W / 2 + 40, 1280);
      ctx.lineTo(W / 2 - 40, 1280);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawText(ctx, "Algo bonito te espera", W / 2, 480, `italic 500 64px ${fonts.serif}`, "#7b2cbf", bouquet);
    }

    for (const b of flock) {
      const k = f.tap === null ? 0 : easeInOutCubic(clamp((f.tap - b.d) / 1.6));
      const tt = f.t * b.sp + b.ph;
      const fx = b.ox + Math.sin(tt) * b.ax;
      const fy = b.oy + Math.sin(tt * 1.7) * b.ay;
      const x = b.hx + (fx - b.hx) * k;
      const y = b.hy + (fy - b.hy) * k;
      const flapSpeed = f.tap === null ? 2 : b.flap;
      const rot = k > 0 ? Math.cos(tt) * 0.4 : (b.hx - W / 2) * 0.004;
      butterfly(ctx, x, y, b.s * (1 - 0.2 * (1 - k)) * bouquet + b.s * (1 - bouquet), f.t * flapSpeed + b.ph, rot, b.c[0], b.c[1]);
    }

    msg(ctx, f);
    drawHint(ctx, "Toca para que vuelen", f, fonts, "#7b2cbf", 1400);
  };
};
