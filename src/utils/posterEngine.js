export const TEMPLATES = [
  { id: "royal", name: "Royal Festive" },
  { id: "glass", name: "Glass Modern" },
  { id: "spotlight", name: "Photo Spotlight" },
  { id: "promo", name: "Bold Promo" }
];

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = (text || "").trim().split(/\s+/);
  let line = "";
  let currY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(line.trim() + "...", x, currY);
        return currY + lineHeight;
      }
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + " ";
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
  }
  return currY + lineHeight;
}

export function drawPosterFrame(ctx, canvas, config, timeSec = 0) {
  const {
    event,
    mode,
    ratio,
    templateId,
    senderName,
    customMsg,
    userPhoto,
    bizLogo,
    brand,
    proUnlocked
  } = config;

  if (!event) return;

  const isVertical = ratio === "9:16";
  const W = 1080;
  const H = isVertical ? 1920 : 1080;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }

  // 1. Background per template
  if (templateId === "promo") {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#09090b");
    grad.addColorStop(0.5, event.colors[0]);
    grad.addColorStop(1, event.colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Bold diagonal accent stripe
    ctx.save();
    ctx.fillStyle = event.colors[2];
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.14);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H * 0.26);
    ctx.lineTo(0, H * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, event.colors[0]);
    grad.addColorStop(0.55, event.colors[1]);
    grad.addColorStop(1, event.colors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Animated floating bokeh & sparkles
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const baseX = (i * 197 + 60) % W;
    const baseY = (i * 313 + 80) % H;
    const driftX = Math.sin(timeSec * 1.4 + i) * 18;
    const driftY = (baseY - timeSec * (28 + (i % 4) * 14) + H * 5) % H;
    const radius = 10 + (i % 5) * 14;
    const alpha = 0.08 + 0.06 * Math.abs(Math.sin(timeSec * 2 + i));
    ctx.beginPath();
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(253,224,71,${alpha + 0.04})`;
    ctx.arc(baseX + driftX, driftY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Layout Frame / Glass Card
  if (templateId === "glass") {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
    drawRoundedRect(ctx, 64, isVertical ? 140 : 72, W - 128, isVertical ? H - 280 : H - 144, 42);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  } else if (templateId === "royal") {
    ctx.strokeStyle = event.accent;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, 38, 38, W - 76, H - 76, 36);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 26);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 30);
    ctx.stroke();
  }

  // 4. Top Badge
  const badgeY = isVertical ? 200 : 108;
  ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
  drawRoundedRect(ctx, W / 2 - 230, badgeY, 460, 62, 31);
  ctx.fill();
  ctx.strokeStyle = event.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = event.accent;
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(event.badge, W / 2, badgeY + 40);

  // 5. Centerpiece (Photo or Emoji)
  const isSpotlight = templateId === "spotlight";
  const circleR = isSpotlight ? 168 : 132;
  const mediaY = isVertical ? (isSpotlight ? 500 : 470) : (isSpotlight ? 320 : 295);

  if (mode === "personal" && userPhoto) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, mediaY, circleR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const scale = Math.max((circleR * 2) / userPhoto.width, (circleR * 2) / userPhoto.height);
    const dw = userPhoto.width * scale;
    const dh = userPhoto.height * scale;
    ctx.drawImage(userPhoto, W / 2 - dw / 2, mediaY - dh / 2, dw, dh);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(W / 2, mediaY, circleR + 5, 0, Math.PI * 2);
    ctx.strokeStyle = event.accent;
    ctx.lineWidth = 10;
    ctx.stroke();
  } else {
    const pulse = 1 + Math.sin(timeSec * 3) * 0.04;
    ctx.save();
    ctx.translate(W / 2, mediaY);
    ctx.scale(pulse, pulse);
    ctx.font = `${isSpotlight ? 165 : 138}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(event.emoji, 0, 8);
    ctx.restore();
    ctx.textBaseline = "alphabetic";
  }

  // 6. Main Event Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 70px system-ui, -apple-system, sans-serif";
  const titleY = isVertical ? 765 : (isSpotlight ? 545 : 495);
  wrapText(ctx, event.name, W / 2, titleY, W - 180, 82, 2);

  // 7. Message Copy
  ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
  ctx.font = "500 36px system-ui, -apple-system, sans-serif";
  const msgY = isVertical ? 965 : (isSpotlight ? 660 : 625);
  wrapText(ctx, customMsg, W / 2, msgY, W - 200, 52, 4);

  // 8. Footer: Personal Sender Pill OR Business Branding Bar
  if (mode === "personal") {
    const pillY = H - (isVertical ? 340 : 210);
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    drawRoundedRect(ctx, 150, pillY, W - 300, 114, 57);
    ctx.fill();
    ctx.strokeStyle = event.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = event.accent;
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText("WARM WISHES FROM", W / 2, pillY + 40);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText((senderName || "Your Name").slice(0, 28), W / 2, pillY + 90);
  } else {
    const barH = 210;
    const barY = H - barH - (isVertical ? 110 : 62);
    ctx.fillStyle = templateId === "promo" ? "#ffffff" : "rgba(15, 23, 42, 0.92)";
    drawRoundedRect(ctx, 72, barY, W - 144, barH, 28);
    ctx.fill();
    ctx.strokeStyle = event.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    let textX = 114;
    if (bizLogo) {
      ctx.save();
      drawRoundedRect(ctx, 102, barY + 35, 140, 140, 20);
      ctx.clip();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(102, barY + 35, 140, 140);
      const lScale = Math.min(126 / bizLogo.width, 126 / bizLogo.height);
      const lw = bizLogo.width * lScale;
      const lh = bizLogo.height * lScale;
      ctx.drawImage(bizLogo, 102 + (140 - lw) / 2, barY + 35 + (140 - lh) / 2, lw, lh);
      ctx.restore();
      textX = 270;
    }

    const darkText = templateId === "promo";
    ctx.textAlign = "left";
    ctx.fillStyle = darkText ? "#0f172a" : event.accent;
    ctx.font = "800 40px system-ui, sans-serif";
    ctx.fillText((brand.name || "Your Business Name").slice(0, 28), textX, barY + 76);

    ctx.fillStyle = darkText ? "#334155" : "#e2e8f0";
    ctx.font = "500 26px system-ui, sans-serif";
    ctx.fillText((brand.tagline || "Quality Products & Services").slice(0, 42), textX, barY + 122);

    ctx.fillStyle = darkText ? "#0f172a" : "#94a3b8";
    ctx.font = "600 24px system-ui, sans-serif";
    const contactLine = `${brand.phone || "+91 98765 43210"}  •  ${brand.web || "yourbrand.in"}`;
    ctx.fillText(contactLine.slice(0, 46), textX, barY + 170);
    ctx.textAlign = "center";
  }

  // 9. Free-tier watermark
  if (!proUnlocked) {
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Made with FestivalPoster Studio", W - 70, H - 18);
    ctx.textAlign = "center";
  }
}

export async function exportAnimatedVideo(canvas, config, durationMs = 6000, onProgress = () => {}) {
  if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
    throw new Error("Video export is not supported in this browser. Try Chrome on Android or Desktop.");
  }

  const candidates = [
    { mime: "video/mp4;codecs=avc1", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9", ext: "webm" },
    { mime: "video/webm;codecs=vp8", ext: "webm" },
    { mime: "video/webm", ext: "webm" }
  ];
  const chosen = candidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) || { mime: "", ext: "webm" };

  const ctx = canvas.getContext("2d");
  const stream = canvas.captureStream(30);
  const recorder = chosen.mime
    ? new MediaRecorder(stream, { mimeType: chosen.mime, videoBitsPerSecond: 3500000 })
    : new MediaRecorder(stream);

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return new Promise((resolve, reject) => {
    recorder.onerror = (err) => reject(err);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: chosen.mime || "video/webm" });
      resolve({ blob, ext: chosen.ext });
    };

    recorder.start();
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      onProgress(pct);
      drawPosterFrame(ctx, canvas, config, elapsed / 1000);

      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
      }
    }
    requestAnimationFrame(step);
  });
}

export function playCelebrationSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.11);
      osc.stop(ctx.currentTime + idx * 0.11 + 0.38);
    });
  } catch {
    // Ignore autoplay audio restrictions
  }
}
