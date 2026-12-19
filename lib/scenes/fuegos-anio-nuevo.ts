import { H, W, type SceneFactory, clamp, drawHint, drawText, prog, rng, seedFrom } from "./engine";
import { drawShells, drawStars, fillVertical, makeMessage, makeShells, makeStars } from "./kit";

/** Año que se celebra: en noviembre y diciembre ya es el siguiente. */
function anioNuevo() {
  const d = new Date();
  return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear();
}

/** Ciudad de noche: al tocar estallan los fuegos artificiales de Año Nuevo. */
export const fuegosAnioNuevo: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "fuegos");
  const r = rng(seed);
  const stars = makeStars(110, seed, 1200);
  const COLORS = ["#ffd166", "#ff6b9d", "#4cc9f0", "#b8f2e6", "#f72585", "#ffffff"];
  const LOOP = 4.2;
  const shells = makeShells(9, seed + 1, COLORS, LOOP);
  const teaser = makeShells(2, seed + 2, ["#ffd166", "#4cc9f0"], 3.5, { x: 200, w: 680, y: 400, h: 300 });
  const year = String(anioNuevo());
  const buildings = Array.from({ length: 14 }, (_, i) => {
    const w = 60 + r() * 70;
    return { x: i * 78 - 20, w, h: 180 + r() * 340, win: Array.from({ length: 24 }, () => r() > 0.55) };
  });
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    title: `¡Feliz Año ${year}!`,
    titleFont: "serif",
    titleWeight: "700",
    titleSize: 96,
    titleColor: "#ffd166",
    titleY: 940,
    nameColor: "#ffffff",
    nameY: 1070,
    nameSize: 120,
    msgColor: "#eef1ff",
    msgY: 1320,
    msgH: 260,
    msgMax: 40,
    msgMin: 22,
    panel: { y: 1190, h: 270, color: "rgba(5,8,22,0.55)", r: 36 },
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#03040f", "#0d1238", "#2a1a5e"]);
    drawStars(ctx, stars, f.t);

    if (f.tap === null) drawShells(ctx, teaser, f.t, 3.5, 1500);
    else drawShells(ctx, shells, f.tap, LOOP, 1500);

    // Silueta de la ciudad
    const ground = 1500;
    for (const b of buildings) {
      ctx.fillStyle = "#0a0d24";
      ctx.fillRect(b.x, ground - b.h, b.w, b.h + 20);
      for (let i = 0; i < b.win.length; i++) {
        if (!b.win[i]) continue;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const wy = ground - b.h + 24 + row * 40;
        if (wy > ground - 20) continue;
        ctx.fillStyle = "rgba(255,214,120,0.7)";
        ctx.fillRect(b.x + 12 + col * (b.w - 24) / 3, wy, 10, 16);
      }
    }
    // Agua con reflejo
    const water = ctx.createLinearGradient(0, ground, 0, H);
    water.addColorStop(0, "#141a4a");
    water.addColorStop(1, "#05061a");
    ctx.fillStyle = water;
    ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = "rgba(255,214,120,0.12)";
    for (let i = 0; i < 18; i++) {
      const y = ground + 20 + i * 22;
      const w = 200 + Math.sin(f.t * 2 + i) * 80;
      ctx.fillRect(W / 2 - w / 2 + Math.sin(i * 1.7) * 200, y, w, 4);
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.3);
    drawText(ctx, "Cuenta regresiva…", W / 2, 940, `italic 500 70px ${fonts.serif}`, "#ffd166", intro);
    drawText(ctx, year, W / 2, 1080, `800 150px ${fonts.sans}`, "#ffffff", intro * 0.9);
    msg(ctx, f);
    drawHint(ctx, "Toca para lanzar los fuegos", f, fonts, "#ffffff", 1640);
  };
};
