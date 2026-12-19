import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, easeInOutCubic, easeOutCubic, heartPath, makeBurst, makeFalling, fallingPos, prog, seedFrom } from "./engine";
import { drawHeartBurst, makeMessage } from "./kit";

/** Un gran corazón que late; al tocarlo estalla en corazoncitos y aparece el mensaje. */
export const corazonLatido: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "latido");
  const PINKS = ["#ff4d6d", "#ff758f", "#ffb3c1", "#c9184a", "#ffccd5"];
  const burst = makeBurst(90, seed, PINKS, 0.8);
  const rising = makeFalling(26, seed + 1, { speed: [40, 90], size: [14, 34] });
  const msg = makeMessage(data, fonts, {
    start: 0.9,
    title: "Con todo mi amor",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 70,
    titleColor: "#ffd6de",
    titleY: 820,
    nameColor: "#ffffff",
    nameY: 960,
    nameSize: 130,
    msgColor: "#ffe5ea",
    msgY: 1330,
    msgH: 480,
    msgFont: "serif",
    msgStyle: "italic",
    msgMax: 48,
  });

  return (ctx, f) => {
    const bg = ctx.createRadialGradient(W / 2, 820, 80, W / 2, 900, 1300);
    bg.addColorStop(0, "#7a0f2b");
    bg.addColorStop(1, "#1f030b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Corazoncitos que suben al fondo
    for (const p of rising) {
      const { x, y } = fallingPos(p, f.t);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#ff8fa3";
      heartPath(ctx, x, H - y, p.size);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Latido: dos golpes por segundo
    const ph = (f.t % 1.1) / 1.1;
    const beat = Math.exp(-Math.pow((ph - 0.1) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.3) / 0.06, 2));

    const grow = easeOutCubic(prog(f.tap, 0, 0.25));
    const move = easeInOutCubic(prog(f.tap, 0.35, 0.9));
    const pre = clamp(f.t / 0.8);
    const size = (520 + beat * 40) * (1 + grow * 0.15) * (1 - move * 0.55) * pre;
    const cy = 820 - move * 330;

    drawGlow(ctx, "rgba(255,77,109,0.55)", W / 2, cy + size * 0.35, size * (1.1 + beat * 0.15), 1);
    const g = ctx.createLinearGradient(W / 2 - size / 2, cy - size * 0.2, W / 2 + size / 2, cy + size);
    g.addColorStop(0, "#ff758f");
    g.addColorStop(1, "#c9184a");
    ctx.fillStyle = g;
    heartPath(ctx, W / 2, cy - size * 0.15, size);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(W / 2 - size * 0.25, cy + size * 0.02, size * 0.08, size * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (f.tap === null) {
      drawText(ctx, "Para ti", W / 2, 300, `400 110px ${fonts.script}`, "#ffd6de", pre);
    } else {
      drawHeartBurst(ctx, burst, W / 2, 820, f.tap - 0.15);
    }

    msg(ctx, f);
    drawHint(ctx, "Toca el corazón", f, fonts, "#ffd6de");
  };
};
