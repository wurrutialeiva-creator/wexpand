import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, fallingPos, makeFalling, prog, rng, seedFrom, starPath } from "./engine";
import { fillVertical, makeMessage } from "./kit";

/** Árbol de Navidad con luces apagadas: al tocar se encienden una a una. */
export const arbolLuces: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "arbol");
  const r = rng(seed);
  const snow = makeFalling(90, seed, { speed: [50, 130], size: [3, 9] });
  const LIGHTS = ["#ff5964", "#ffe066", "#4cc9f0", "#80ed99", "#ff9f1c", "#f7aef8"];
  const TX = W / 2;
  const TOP = 380;
  const BASE = 1200;
  // Luces repartidas en 4 guirnaldas diagonales
  const lights: { x: number; y: number; c: string; d: number; p: number }[] = [];
  for (let g = 0; g < 4; g++) {
    const y0 = TOP + 170 + g * 165;
    for (let k = 0; k <= 9; k++) {
      const u = k / 9;
      const y = y0 + u * 130;
      const half = ((y - TOP) / (BASE - TOP)) * 390;
      const x = TX - half + u * half * 2;
      lights.push({ x, y: y + Math.sin(u * Math.PI) * 30, c: LIGHTS[(k + g) % LIGHTS.length], d: (g * 10 + k) * 0.035, p: r() * 6 });
    }
  }
  const balls = Array.from({ length: 9 }, (_, i) => {
    const y = TOP + 260 + r() * 640;
    const half = ((y - TOP) / (BASE - TOP)) * 330;
    return { x: TX + (r() * 2 - 1) * half, y, c: ["#d62828", "#f2c14e", "#e9ecef"][i % 3] };
  });
  const msg = makeMessage(data, fonts, {
    start: 1.6,
    title: "¡Feliz Navidad!",
    titleFont: "serif",
    titleWeight: "700",
    titleSize: 92,
    titleColor: "#f2c14e",
    titleY: 160,
    nameColor: "#c1121f",
    nameY: 1365,
    nameSize: 110,
    msgColor: "#14213d",
    msgY: 1575,
    msgH: 250,
    msgMax: 42,
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#060b26", "#13205a", "#1d2f6f"]);
    // Suelo nevado
    const snowG = ctx.createLinearGradient(0, 1200, 0, H);
    snowG.addColorStop(0, "#f4f7ff");
    snowG.addColorStop(1, "#b9c8ee");
    ctx.fillStyle = snowG;
    ctx.beginPath();
    ctx.moveTo(0, 1280);
    ctx.quadraticCurveTo(W / 2, 1180, W, 1290);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    const on = f.tap !== null;
    if (on) drawGlow(ctx, "rgba(255,224,102,0.25)", TX, 800, 700 * clamp(f.tap! / 1.5), 1);

    // Tronco y copa
    ctx.fillStyle = "#6b3e26";
    ctx.fillRect(TX - 50, BASE - 20, 100, 110);
    const tiers = [
      [TOP + 40, TOP + 420, 230],
      [TOP + 240, TOP + 640, 320],
      [TOP + 460, BASE, 400],
    ];
    tiers.forEach(([y0, y1, half], i) => {
      const g = ctx.createLinearGradient(TX - half, 0, TX + half, 0);
      g.addColorStop(0, "#114b2f");
      g.addColorStop(0.5, i === 1 ? "#1f7a4a" : "#1b6b41");
      g.addColorStop(1, "#0d3b25");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(TX, y0 - 60);
      ctx.lineTo(TX + half, y1);
      ctx.quadraticCurveTo(TX, y1 + 50, TX - half, y1);
      ctx.closePath();
      ctx.fill();
    });
    for (const b of balls) {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.arc(b.x - 7, b.y - 7, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Luces
    for (const l of lights) {
      const k = on ? clamp((f.tap! - l.d) / 0.12) : 0;
      const blink = 0.65 + 0.35 * Math.sin(f.t * 3 + l.p);
      if (k > 0) drawGlow(ctx, l.c, l.x, l.y, 46 * k * blink, 0.9);
      ctx.fillStyle = k > 0 ? l.c : "#3a4a5a";
      ctx.beginPath();
      ctx.arc(l.x, l.y, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Estrella
    const sk = on ? clamp((f.tap! - 1.45) / 0.3) : 0;
    const SY = TOP - 40;
    if (sk > 0) {
      drawGlow(ctx, "rgba(255,224,102,0.8)", TX, SY, 200 * sk, 1);
      ctx.save();
      ctx.translate(TX, SY);
      ctx.rotate(f.t * 0.3);
      ctx.fillStyle = `rgba(255,236,150,${0.25 * sk})`;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -230);
        ctx.lineTo(14, -230);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = sk > 0 ? "#ffe066" : "#8a7a3a";
    starPath(ctx, TX, SY, 70, 5, 0.45);
    ctx.fill();

    // Nieve
    ctx.fillStyle = "#ffffff";
    for (const p of snow) {
      const { x, y } = fallingPos(p, f.t);
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const intro = f.tap === null ? clamp((f.t - 0.4) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Enciende la Navidad", W / 2, 180, `italic 500 70px ${fonts.serif}`, "#f2c14e", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para encender las luces", f, fonts, "#1d2f6f", 1460);
  };
};
