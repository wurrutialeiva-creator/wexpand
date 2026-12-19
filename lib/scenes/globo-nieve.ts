import { H, W, type SceneFactory, clamp, drawGlow, drawHint, drawText, fitLine, prog, rng, seedFrom } from "./engine";
import { makeMessage } from "./kit";

/** Bola de nieve con una casita: al tocar se agita y la nieve se arremolina. */
export const globoNieve: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "globo");
  const r = rng(seed);
  const CX = W / 2;
  const CY = 760;
  const R = 340;
  const flakes = Array.from({ length: 110 }, () => ({ a: r() * Math.PI * 2, d: Math.sqrt(r()) * R, s: 3 + r() * 6, sp: 30 + r() * 50, ph: r() * 6 }));
  const bokeh = Array.from({ length: 16 }, () => ({ x: r() * W, y: r() * H, s: 40 + r() * 90, c: ["rgba(255,200,120,0.18)", "rgba(255,120,120,0.14)", "rgba(255,255,255,0.1)"][Math.floor(r() * 3)] }));
  let nameFont = "";
  const msg = makeMessage(data, fonts, {
    start: 1.4,
    title: "¡Feliz Navidad!",
    titleFont: "serif",
    titleWeight: "700",
    titleSize: 90,
    titleColor: "#ffe8b0",
    titleY: 230,
    nameColor: "rgba(0,0,0,0)",
    nameY: -500,
    msgColor: "#fff2ea",
    msgFont: "serif",
    msgY: 1470,
    msgH: 330,
    msgMax: 44,
  });

  return (ctx, f) => {
    const bg = ctx.createRadialGradient(CX, CY, 100, CX, CY, 1300);
    bg.addColorStop(0, "#8c1c24");
    bg.addColorStop(1, "#2a0508");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (const b of bokeh) drawGlow(ctx, b.c, b.x, b.y + Math.sin(f.t * 0.5 + b.s) * 10, b.s, 1);

    const shake = f.tap === null ? 0 : Math.exp(-f.tap * 2.5) * Math.sin(f.tap * 22) * 0.09;
    const swirl = f.tap === null ? 0 : Math.exp(-f.tap * 0.8);

    ctx.save();
    ctx.translate(CX, CY + R + 120);
    ctx.rotate(shake);
    ctx.translate(-CX, -(CY + R + 120));

    // Base
    const bg2 = ctx.createLinearGradient(CX - 300, 0, CX + 300, 0);
    bg2.addColorStop(0, "#7a4b1f");
    bg2.addColorStop(0.5, "#c58b3f");
    bg2.addColorStop(1, "#6b3d14");
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.moveTo(CX - 260, CY + R - 40);
    ctx.lineTo(CX + 260, CY + R - 40);
    ctx.lineTo(CX + 320, CY + R + 190);
    ctx.lineTo(CX - 320, CY + R + 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(CX - 330, CY + R + 180, 660, 30);
    // Placa con el nombre
    ctx.fillStyle = "#f6dd9a";
    ctx.fillRect(CX - 190, CY + R + 40, 380, 100);
    if (!nameFont) nameFont = fitLine(ctx, data.destinatario, fonts.script, "400", 80, 340);
    drawText(ctx, data.destinatario, CX, CY + R + 92, nameFont, "#5a2a0a");

    // Interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, CY - R, 0, CY + R);
    sky.addColorStop(0, "#1d3a6e");
    sky.addColorStop(1, "#6fa3d8");
    ctx.fillStyle = sky;
    ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
    // Pinos
    for (const [x, s] of [[-220, 1], [200, 1.2], [-130, 0.7], [260, 0.7]] as const) {
      ctx.fillStyle = "#1b4d3e";
      ctx.beginPath();
      ctx.moveTo(CX + x, CY + 200 - 230 * s);
      ctx.lineTo(CX + x + 80 * s, CY + 200);
      ctx.lineTo(CX + x - 80 * s, CY + 200);
      ctx.closePath();
      ctx.fill();
    }
    // Casita
    ctx.fillStyle = "#b5523b";
    ctx.fillRect(CX - 110, CY + 40, 220, 170);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(CX - 140, CY + 50);
    ctx.lineTo(CX, CY - 80);
    ctx.lineTo(CX + 140, CY + 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(CX - 70, CY + 90, 50, 50);
    ctx.fillRect(CX + 25, CY + 120, 50, 90);
    drawGlow(ctx, "rgba(255,209,102,0.6)", CX - 45, CY + 115, 70, 1);
    // Suelo
    ctx.fillStyle = "#f4f7ff";
    ctx.beginPath();
    ctx.ellipse(CX, CY + 290, R + 40, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    // Nieve dentro
    ctx.fillStyle = "#ffffff";
    for (const p of flakes) {
      const a = p.a + swirl * 3.2 * Math.sin((f.tap ?? 0) * 1.3 + p.ph);
      const d = p.d * (1 - swirl * 0.3);
      const baseY = CY + Math.sin(a) * d;
      const fallSpan = R * 2;
      const y = ((baseY - (CY - R) + p.sp * f.t * (1 + swirl * 4)) % fallSpan) + (CY - R);
      const x = CX + Math.cos(a) * d + Math.sin(f.t + p.ph) * 12;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x, y, p.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Cristal
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse(CX - 150, CY - 160, 60, 130, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Un deseo de invierno", W / 2, 230, `italic 500 70px ${fonts.serif}`, "#ffe8b0", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para agitar la bola", f, fonts, "#ffe8b0", 1480);
  };
};
