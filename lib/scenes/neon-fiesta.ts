import { H, W, type SceneFactory, clamp, drawBurst, drawHint, makeBurst, prog, rng, roundRect, seedFrom } from "./engine";
import { makeMessage } from "./kit";

/** Letrero de neón apagado que se enciende al tocar, con luces de fiesta. */
export const neonFiesta: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "neon");
  const r = rng(seed);
  const burst = makeBurst(120, seed, ["#ff2bd6", "#00f0ff", "#fff35c", "#7cff6b"], 1);
  const bricks = Array.from({ length: 40 }, (_, row) => r() * 0.04 + row * 0);
  const msg = makeMessage(data, fonts, {
    start: 1.0,
    nameColor: "#00f0ff",
    nameY: 940,
    nameSize: 140,
    msgColor: "#f4ecff",
    msgY: 1340,
    msgH: 480,
  });

  /** Intermitencia de encendido: devuelve 0..1 */
  const power = (tap: number | null, t: number) => {
    if (tap === null) return 0.04 + (Math.sin(t * 23) > 0.97 ? 0.25 : 0);
    if (tap > 0.9) return 1;
    const steps = [0.05, 0.12, 0.3, 0.38, 0.55, 0.62, 0.9];
    let on = false;
    for (const s of steps) if (tap > s) on = !on;
    return on ? 1 : 0.15;
  };

  const neonText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, color: string, p: number) => {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    if (p > 0.5) {
      ctx.strokeStyle = color;
      for (const [lw, a] of [[34, 0.08], [20, 0.14], [10, 0.3]] as const) {
        ctx.globalAlpha = a * p;
        ctx.lineWidth = lw;
        ctx.strokeText(text, x, y);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = p > 0.5 ? "#ffffff" : "#3b2a4d";
    ctx.fillText(text, x, y);
    ctx.globalAlpha = p > 0.5 ? 0.5 : 0;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  return (ctx, f) => {
    ctx.fillStyle = "#120a1f";
    ctx.fillRect(0, 0, W, H);
    // Pared de ladrillos
    ctx.fillStyle = "#1b1030";
    for (let row = 0; row < 40; row++) {
      for (let col = -1; col < 9; col++) {
        const x = col * 140 + (row % 2) * 70;
        ctx.globalAlpha = 0.6 + bricks[row] * 5;
        ctx.fillRect(x + 4, row * 50 + 4, 132, 42);
      }
    }
    ctx.globalAlpha = 1;

    const p = power(f.tap, f.t);
    if (p > 0.5) {
      // Halo sobre la pared
      const g = ctx.createRadialGradient(W / 2, 560, 50, W / 2, 560, 700);
      g.addColorStop(0, "rgba(255,43,214,0.35)");
      g.addColorStop(1, "rgba(255,43,214,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // Haces de luz giratorios
      const k = clamp(((f.tap ?? 0) - 0.9) / 0.6);
      ["rgba(0,240,255,0.10)", "rgba(255,243,92,0.08)", "rgba(255,43,214,0.10)"].forEach((c, i) => {
        ctx.save();
        ctx.translate(i === 0 ? 0 : i === 1 ? W / 2 : W, 0);
        ctx.rotate(Math.sin(f.t * 0.9 + i * 2) * 0.6);
        ctx.globalAlpha = k;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-180, H);
        ctx.lineTo(180, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    }

    // Marco de neón
    ctx.save();
    ctx.lineJoin = "round";
    roundRect(ctx, 90, 330, W - 180, 470, 60);
    if (p > 0.5) {
      for (const [lw, a] of [[36, 0.08], [20, 0.16], [8, 0.9]] as const) {
        ctx.globalAlpha = a;
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "#2a3a4a";
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    ctx.restore();

    neonText(ctx, "Feliz", W / 2, 470, `400 170px ${fonts.script}`, "#ff2bd6", p);
    neonText(ctx, "CUMPLEAÑOS", W / 2, 680, `800 104px ${fonts.sans}`, "#fff35c", p);

    if (f.tap !== null) drawBurst(ctx, burst, W / 2, 800, f.tap - 1.0, 800);
    msg(ctx, f);
    drawHint(ctx, "Toca para encender la fiesta", f, fonts, "#c9b6ff", 1150);
  };
};
