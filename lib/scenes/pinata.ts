import { H, W, type SceneFactory, clamp, drawHint, drawText, easeOutCubic, makeBurst, prog, rng, seedFrom } from "./engine";
import { burstPos, fillVertical, makeMessage } from "./kit";

const STRIPES = ["#ff006e", "#ffbe0b", "#3a86ff", "#06d6a0", "#fb5607", "#8338ec"];

/** Piñata de estrella con conos de colores (dibujada en el origen). */
function drawPinata(ctx: CanvasRenderingContext2D) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = STRIPES[i % STRIPES.length];
    ctx.beginPath();
    ctx.moveTo(-58, -150);
    ctx.lineTo(0, -330);
    ctx.lineTo(58, -150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let k = 0; k < 3; k++) {
      const y = -190 - k * 45;
      const w = 46 - k * 14;
      ctx.fillRect(-w, y, w * 2, 12);
    }
    // Flecos en la punta
    ctx.strokeStyle = STRIPES[(i + 2) % STRIPES.length];
    ctx.lineWidth = 6;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(0, -330);
      ctx.lineTo(k * 14, -380);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = "#ffbe0b";
  ctx.beginPath();
  ctx.arc(0, 0, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 170, 0, Math.PI * 2);
  ctx.clip();
  STRIPES.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(-180, -170 + i * 58, 360, 30);
  });
  ctx.restore();
}

/** Piñata que se balancea: al tocar se rompe y llueven dulces. */
export const pinata: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "pinata");
  const r = rng(seed);
  const candies = makeBurst(70, seed, STRIPES, 0.75);
  const flags = Array.from({ length: 9 }, (_, i) => ({ c: STRIPES[i % STRIPES.length], p: r() * 6 }));
  const PX = W / 2;
  const PY = 760;
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    title: "¡Feliz cumpleaños!",
    titleFont: "sans",
    titleWeight: "800",
    titleSize: 90,
    titleColor: "#ff006e",
    titleY: 660,
    nameColor: "#3a0ca3",
    nameY: 820,
    nameSize: 140,
    msgColor: "#2b2d42",
    msgY: 1170,
    msgH: 480,
    panel: { y: 520, h: 960, color: "rgba(255,255,255,0.92)", r: 56 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#ff4d9d", "#ff7a59", "#ffb347"]);
    // Rayos de fondo
    ctx.save();
    ctx.translate(W / 2, PY);
    ctx.rotate(f.t * 0.08);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-110, -1600);
      ctx.lineTo(110, -1600);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Papel picado
    for (let row = 0; row < 2; row++) {
      flags.forEach((fl, i) => {
        const x = 60 + i * 120 + row * 60;
        const y = 70 + row * 150 + Math.sin(f.t * 2 + fl.p) * 4 + Math.sin((i / 8) * Math.PI) * 30;
        ctx.fillStyle = STRIPES[(i + row * 3) % STRIPES.length];
        ctx.beginPath();
        ctx.moveTo(x - 50, y);
        ctx.lineTo(x + 50, y);
        ctx.lineTo(x + 50, y + 90);
        ctx.lineTo(x, y + 110);
        ctx.lineTo(x - 50, y + 90);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.arc(x, y + 45, 16, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    msg(ctx, f);

    const swing = Math.sin(f.t * 1.8) * 0.12;
    const hit = f.tap === null ? 0 : Math.exp(-f.tap * 6) * Math.sin(f.tap * 40) * 0.15;
    const split = f.tap === null ? 0 : easeOutCubic(prog(f.tap, 0.15, 1));
    const fallY = f.tap === null ? 0 : Math.max(0, f.tap - 0.15) ** 2 * 900;

    // Cuerda
    if (split < 1) {
      ctx.strokeStyle = "rgba(60,30,10,0.8)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(PX, 0);
      ctx.lineTo(PX + Math.sin(swing) * (PY - 380), PY - 380 + 10);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      if (f.tap === null && side === 1) break;
      ctx.save();
      ctx.translate(PX + side * split * 320, PY + fallY);
      ctx.rotate(swing + hit + side * split * 0.9);
      ctx.translate(0, 0);
      if (f.tap !== null) {
        ctx.beginPath();
        if (side === -1) ctx.rect(-500, -500, 500, 1000);
        else ctx.rect(0, -500, 500, 1000);
        ctx.clip();
      }
      drawPinata(ctx);
      ctx.restore();
    }

    // Dulces
    if (f.tap !== null) {
      for (const c of candies) {
        const q = burstPos(c, PX, PY, f.tap - 0.15, 1300);
        if (!q) continue;
        ctx.save();
        ctx.globalAlpha = q.alpha;
        ctx.translate(q.x, q.y);
        ctx.rotate(c.spin * q.tt);
        ctx.fillStyle = c.color;
        if (c.shape === 0) {
          ctx.beginPath();
          ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
          ctx.moveTo(-18, 0);
          ctx.lineTo(-36, -14);
          ctx.lineTo(-36, 14);
          ctx.moveTo(18, 0);
          ctx.lineTo(36, -14);
          ctx.lineTo(36, 14);
          ctx.fill();
        } else if (c.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 1.5);
          ctx.stroke();
        } else {
          ctx.fillRect(-8, -22, 16, 44);
        }
        ctx.restore();
      }
    }

    const intro = f.tap === null ? clamp((f.t - 0.4) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "¡Rompe la piñata!", W / 2, 1290, `800 76px ${fonts.sans}`, "#ffffff", intro);
    drawHint(ctx, "Toca para darle un golpe", f, fonts, "#ffffff");
  };
};
