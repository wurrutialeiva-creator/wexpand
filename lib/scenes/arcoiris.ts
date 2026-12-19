import { H, W, type SceneFactory, clamp, drawHint, drawSparkles, drawText, easeInOutCubic, makeSparkles, prog, seedFrom } from "./engine";
import { cloud, fillVertical, makeMessage } from "./kit";

/** Dos nubes que, al tocar, se unen con un arcoíris. */
export const arcoiris: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje + "arcoiris");
  const sparkles = makeSparkles(28, seed, { x: 80, y: 160, w: W - 160, h: 700 }, 4);
  const BANDS = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"];
  const CX = W / 2;
  const CY = 860;
  const R = 420;
  const msg = makeMessage(data, fonts, {
    start: 1.4,
    title: "Amigos para siempre",
    titleFont: "serif",
    titleStyle: "italic",
    titleWeight: "500",
    titleSize: 70,
    titleColor: "#7048e8",
    titleY: 1040,
    nameColor: "#e8590c",
    nameY: 1170,
    nameSize: 130,
    msgColor: "#3b3355",
    msgY: 1450,
    msgH: 380,
  });

  return (ctx, f) => {
    fillVertical(ctx, ["#d0ebff", "#f3f0ff", "#fff0f6"]);

    const k = easeInOutCubic(prog(f.tap, 0.1, 1.4));
    if (k > 0) {
      ctx.save();
      ctx.lineCap = "butt";
      BANDS.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 44;
        ctx.beginPath();
        ctx.arc(CX, CY, R - i * 42, Math.PI, Math.PI + Math.PI * k);
        ctx.stroke();
      });
      ctx.restore();
      drawSparkles(ctx, sparkles, f.t, "#ffd43b", "rgba(255,255,255,0)", 4);
    }

    // Nubes: se acercan a los extremos del arcoíris
    const bob = Math.sin(f.t * 1.4) * 10;
    const gather = f.tap === null ? 0 : 1;
    cloud(ctx, CX - R + 110 - 20 * (1 - gather), CY + 40 + bob, 200, "#ffffff");
    cloud(ctx, CX + R - 140 + 20 * (1 - gather), CY + 40 - bob, 200, "#ffffff");
    // Caritas
    for (const [x, y] of [[CX - R + 110, CY + 40 + bob], [CX + R - 140, CY + 40 - bob]] as const) {
      ctx.fillStyle = "#4a3f6b";
      ctx.beginPath();
      ctx.arc(x - 30, y - 10, 8, 0, Math.PI * 2);
      ctx.arc(x + 40, y - 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#4a3f6b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + 5, y + 5, 22, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,107,157,0.45)";
      ctx.beginPath();
      ctx.arc(x - 55, y + 15, 14, 0, Math.PI * 2);
      ctx.arc(x + 65, y + 15, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    const intro = f.tap === null ? clamp((f.t - 0.3) / 0.8) : 1 - prog(f.tap, 0, 0.4);
    drawText(ctx, "Juntos todo es más bonito", W / 2, 420, `italic 500 64px ${fonts.serif}`, "#7048e8", intro);
    msg(ctx, f);
    drawHint(ctx, "Toca para unir las nubes", f, fonts, "#7048e8", H - 330);
  };
};
