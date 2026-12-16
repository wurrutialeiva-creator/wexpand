import {
  H, W, type SceneFactory, clamp, drawGlow, drawHint, drawSparkles, drawText, drawTextBlock, easeOutBack, easeOutCubic,
  fitLine, fitText, heartPath, makeSparkles, prog, rng, roundRect, seedFrom, starPath, type TextBlock,
} from "./engine";

/** Foto instantánea: se revela, aparecen stickers animados y el mensaje progresivo. */
export const polaroidAmistad: SceneFactory = (data, fonts) => {
  const seed = seedFrom(data.destinatario + data.mensaje);
  const r = rng(seed);
  const sparkles = makeSparkles(30, seed + 2, { x: 60, y: 100, w: W - 120, h: H - 200 }, 4);
  const confettiDots = Array.from({ length: 50 }, () => ({ x: r() * W, y: r() * H, s: 6 + r() * 10, c: ["#ff8fab", "#7bdff2", "#ffd166", "#b8f2e6", "#cdb4db"][Math.floor(r() * 5)], p: r() * 6 }));
  let block: TextBlock | null = null;

  const PW = 760;
  const PH = 900;
  const PX = (W - PW) / 2;
  const PY = 330;
  const PHOTO = { x: PX + 50, y: PY + 50, w: PW - 100, h: 640 };

  const stickers: { kind: "heart" | "star" | "smile" | "rainbow" | "text"; x: number; y: number; s: number; rot: number; d: number; c: string }[] = [
    { kind: "heart", x: PX + 40, y: PY + 20, s: 110, rot: -0.3, d: 1.2, c: "#ff5d8f" },
    { kind: "star", x: PX + PW - 30, y: PY + 90, s: 80, rot: 0.2, d: 1.45, c: "#ffd166" },
    { kind: "smile", x: PX + PW - 60, y: PY + PH - 200, s: 90, rot: 0.25, d: 1.7, c: "#ffd166" },
    { kind: "rainbow", x: PX + 70, y: PY + 590, s: 120, rot: -0.15, d: 1.95, c: "#7bdff2" },
    { kind: "text", x: W / 2 + 230, y: PY - 40, s: 1, rot: 0.12, d: 2.2, c: "#06d6a0" },
  ];

  function sticker(ctx: CanvasRenderingContext2D, st: (typeof stickers)[number], k: number, t: number) {
    if (k <= 0) return;
    const e = easeOutBack(k);
    ctx.save();
    ctx.translate(st.x, st.y + Math.sin(t * 2 + st.x) * 6);
    ctx.rotate(st.rot + Math.sin(t * 1.5 + st.y) * 0.05);
    ctx.scale(e, e);
    // borde blanco tipo sticker
    ctx.lineJoin = "round";
    if (st.kind === "heart") {
      heartPath(ctx, 0, -st.s * 0.45, st.s);
      ctx.lineWidth = 14; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.fillStyle = st.c; ctx.fill();
    } else if (st.kind === "star") {
      starPath(ctx, 0, 0, st.s * 0.6, 5, 0.48);
      ctx.lineWidth = 14; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.fillStyle = st.c; ctx.fill();
    } else if (st.kind === "smile") {
      ctx.beginPath(); ctx.arc(0, 0, st.s * 0.5, 0, Math.PI * 2);
      ctx.lineWidth = 14; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.fillStyle = st.c; ctx.fill();
      ctx.fillStyle = "#5a3e2b";
      ctx.beginPath(); ctx.arc(-st.s * 0.17, -st.s * 0.1, st.s * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(st.s * 0.17, -st.s * 0.1, st.s * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = "#5a3e2b";
      ctx.beginPath(); ctx.arc(0, st.s * 0.02, st.s * 0.25, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (st.kind === "rainbow") {
      const cols = ["#ff5d8f", "#ffd166", "#06d6a0", "#118ab2"];
      ctx.lineCap = "round";
      ctx.lineWidth = 50; ctx.strokeStyle = "#fff";
      ctx.beginPath(); ctx.arc(0, 0, st.s * 0.5, Math.PI, 0); ctx.stroke();
      cols.forEach((c, i) => {
        ctx.lineWidth = 11; ctx.strokeStyle = c;
        ctx.beginPath(); ctx.arc(0, 0, st.s * 0.5 + 16 - i * 11, Math.PI, 0); ctx.stroke();
      });
    } else {
      ctx.font = `800 54px ${fonts.sans}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const w = ctx.measureText("BFF").width + 60;
      ctx.fillStyle = "#fff";
      roundRect(ctx, -w / 2 - 8, -48, w + 16, 96, 48); ctx.fill();
      ctx.fillStyle = st.c;
      roundRect(ctx, -w / 2, -40, w, 80, 40); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText("BFF", 0, 3);
    }
    ctx.restore();
  }

  function photoScene(ctx: CanvasRenderingContext2D, t: number) {
    const { x, y, w, h } = PHOTO;
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, "#ffafcc");
    sky.addColorStop(0.55, "#ffd6a5");
    sky.addColorStop(1, "#fdffb6");
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    drawGlow(ctx, "rgba(255,255,220,0.95)", x + w / 2, y + h * 0.62, 220, 1);
    ctx.fillStyle = "#fff6d5";
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.62, 90, 0, Math.PI * 2); ctx.fill();
    // colinas
    ctx.fillStyle = "#9bd4c4";
    ctx.beginPath(); ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.25, y + h * 0.62, x + w * 0.55, y + h * 0.82);
    ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.95, x + w, y + h * 0.72);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6cc3b0";
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.9);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.75, x + w, y + h * 0.95);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    // dos siluetas tomadas de la mano
    ctx.fillStyle = "#3d405b";
    for (const [cx, hh] of [[x + w * 0.42, 1], [x + w * 0.58, 0.92]] as const) {
      const base = y + h * 0.84;
      ctx.beginPath(); ctx.arc(cx, base - 150 * hh, 26, 0, Math.PI * 2); ctx.fill();
      roundRect(ctx, cx - 24, base - 120 * hh, 48, 120 * hh, 18); ctx.fill();
    }
    ctx.strokeStyle = "#3d405b"; ctx.lineWidth = 12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + w * 0.45, y + h * 0.84 - 80); ctx.lineTo(x + w * 0.55, y + h * 0.84 - 76); ctx.stroke();
    // pájaros
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const bx = x + w * (0.2 + i * 0.12) + Math.sin(t + i) * 8;
      const by = y + h * (0.2 + i * 0.05);
      ctx.beginPath(); ctx.moveTo(bx - 16, by); ctx.quadraticCurveTo(bx - 8, by - 10, bx, by); ctx.quadraticCurveTo(bx + 8, by - 10, bx + 16, by); ctx.stroke();
    }
  }

  return (ctx, f) => {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#ffe5ec");
    bg.addColorStop(0.5, "#e2f0fb");
    bg.addColorStop(1, "#d8f8ee");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (const d of confettiDots) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = d.c;
      ctx.beginPath(); ctx.arc(d.x, d.y + Math.sin(f.t * 0.8 + d.p) * 10, d.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    const develop = easeOutCubic(prog(f.tap, 0.1, 2.0));
    const intro = easeOutBack(clamp(f.t / 0.9));
    const tilt = -0.04 + Math.sin(f.t * 0.9) * 0.008;

    ctx.save();
    ctx.translate(W / 2, PY + PH / 2);
    ctx.rotate(tilt);
    ctx.scale(0.85 + 0.15 * intro, 0.85 + 0.15 * intro);
    ctx.translate(-W / 2, -(PY + PH / 2));
    ctx.globalAlpha = clamp(f.t / 0.5);

    // sombra + marco
    ctx.fillStyle = "rgba(60,40,80,0.18)";
    roundRect(ctx, PX + 16, PY + 24, PW, PH, 10); ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, PX, PY, PW, PH, 10); ctx.fill();
    // cinta adhesiva
    ctx.fillStyle = "rgba(255,214,165,0.8)";
    ctx.save(); ctx.translate(W / 2, PY - 6); ctx.rotate(0.04); ctx.fillRect(-90, -24, 180, 50); ctx.restore();

    // foto: revelado progresivo (de oscuro a color)
    ctx.save();
    ctx.beginPath(); ctx.rect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h); ctx.clip();
    photoScene(ctx, f.t);
    ctx.fillStyle = "#1d1b2a";
    ctx.globalAlpha = 1 - develop * 0.98;
    ctx.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
    ctx.globalAlpha = (1 - develop) * 0.5;
    ctx.fillStyle = "#4b3f72";
    ctx.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
    ctx.restore();
    if (f.tap === null) {
      drawText(ctx, "?", W / 2, PHOTO.y + PHOTO.h / 2, `700 160px ${fonts.serif}`, "#ffffff", 0.35 + 0.2 * Math.sin(f.t * 3));
    }

    // pie de foto
    const nf = fitLine(ctx, data.destinatario, fonts.script, "400", 96, PW - 120);
    drawText(ctx, data.destinatario, W / 2, PY + PH - 110, nf, "#3d405b", 1);
    ctx.restore();

    // stickers
    if (f.tap !== null) {
      for (const st of stickers) sticker(ctx, st, clamp((f.tap - st.d) / 0.45), f.t);
      drawSparkles(ctx, sparkles, f.tap, "#ffffff", "rgba(255,230,120,0.9)", 4);
    }

    // mensaje progresivo
    const msgA = easeOutCubic(prog(f.tap, 2.2, 0.8));
    if (msgA > 0) {
      drawText(ctx, "Para mi persona favorita", W / 2, PY + PH + 110, `600 44px ${fonts.sans}`, "#e85d75", msgA);
      if (!block) {
        block = fitText(ctx, data.mensaje, { family: fonts.sans, maxWidth: W - 180, maxHeight: 340, maxSize: 44, minSize: 24, weight: "500" });
      }
      drawTextBlock(ctx, block, W / 2, PY + PH + 330, "#3d405b", msgA, prog(f.tap, 2.4, 3.2));
    }

    drawHint(ctx, "Toca para revelar la foto", f, fonts, "#e85d75", PY + PH + 140);
  };
};
