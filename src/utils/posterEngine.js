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

function drawStar(ctx, cx, cy, spikes, outerR, innerR, color) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawVectorEmblem(ctx, eventId, cx, cy, radius, accent, timeSec) {
  const id = (eventId || "").toLowerCase();
  ctx.save();
  ctx.translate(cx, cy);

  // Soft ambient halo behind every emblem
  const halo = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.15);
  halo.addColorStop(0, "rgba(253, 224, 71, 0.28)");
  halo.addColorStop(0.6, "rgba(255, 255, 255, 0.08)");
  halo.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  if (id.includes("new-year")) {
    // Multi-layered radiating golden firework burst
    const pulse = 1 + Math.sin(timeSec * 3.5) * 0.06;
    ctx.scale(pulse, pulse);
    const rays = 16;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + timeSec * 0.25;
      const len = i % 2 === 0 ? radius * 0.92 : radius * 0.64;
      ctx.strokeStyle = i % 3 === 0 ? "#fb7185" : i % 2 === 0 ? "#fde047" : "#38bdf8";
      ctx.lineWidth = i % 2 === 0 ? 7 : 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * radius * 0.18, Math.sin(ang) * radius * 0.18);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = "#ffffff";
      ctx.arc(Math.cos(ang) * (len + 10), Math.sin(ang) * (len + 10), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawStar(ctx, 0, 0, 8, radius * 0.34, radius * 0.14, "#fef08a");
    drawStar(ctx, -radius * 0.58, -radius * 0.52, 4, 18, 6, "#ffffff");
    drawStar(ctx, radius * 0.62, -radius * 0.44, 4, 14, 5, "#fde047");
  } else if (id.includes("sankranti")) {
    // Swaying festive kite (Patang) + rising harvest sun
    const sway = Math.sin(timeSec * 2.4) * 0.08;
    ctx.beginPath();
    ctx.fillStyle = "rgba(253, 224, 71, 0.35)";
    ctx.arc(radius * 0.35, -radius * 0.35, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(sway - 0.18);
    // Tail ribbon
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.72);
    ctx.quadraticCurveTo(radius * 0.28, radius * 0.92, -radius * 0.1, radius * 1.08);
    ctx.stroke();

    // Diamond kite halves
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(radius * 0.62, 0);
    ctx.lineTo(0, radius * 0.78);
    ctx.closePath();
    ctx.fillStyle = "#f97316";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(-radius * 0.62, 0);
    ctx.lineTo(0, radius * 0.78);
    ctx.closePath();
    ctx.fillStyle = "#facc15";
    ctx.fill();

    // Kite frame spars
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(0, radius * 0.78);
    ctx.moveTo(-radius * 0.62, 0);
    ctx.quadraticCurveTo(0, -radius * 0.22, radius * 0.62, 0);
    ctx.stroke();
  } else if (id.includes("republic") || id.includes("independence")) {
    // Tricolor circular emblem + rotating 24-spoke Ashoka Chakra
    const r = radius * 0.82;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#ff9933";
    ctx.fillRect(-r, -r, r * 2, (r * 2) / 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-r, -r / 3, r * 2, (r * 2) / 3);
    ctx.fillStyle = "#138808";
    ctx.fillRect(-r, r / 3, r * 2, (r * 2) / 3);
    ctx.restore();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Ashoka Chakra
    ctx.save();
    ctx.rotate(timeSec * 0.5);
    const cr = r * 0.3;
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * cr, Math.sin(a) * cr);
      ctx.stroke();
    }
    ctx.restore();
  } else if (id.includes("diwali")) {
    // Ornate golden Diya lamp with flickering layered flame
    const flicker = Math.sin(timeSec * 9) * 5;
    // Outer flame
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.85 + flicker);
    ctx.bezierCurveTo(radius * 0.34, -radius * 0.35, radius * 0.28, radius * 0.08, 0, radius * 0.12);
    ctx.bezierCurveTo(-radius * 0.28, radius * 0.08, -radius * 0.34, -radius * 0.35, 0, -radius * 0.85 + flicker);
    const fGrad = ctx.createLinearGradient(0, -radius * 0.85, 0, radius * 0.12);
    fGrad.addColorStop(0, "#fef08a");
    fGrad.addColorStop(0.6, "#f97316");
    fGrad.addColorStop(1, "#dc2626");
    ctx.fillStyle = fGrad;
    ctx.fill();

    // Inner bright core
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.45 + flicker * 0.5);
    ctx.bezierCurveTo(radius * 0.14, -radius * 0.2, radius * 0.12, radius * 0.02, 0, radius * 0.04);
    ctx.bezierCurveTo(-radius * 0.12, radius * 0.02, -radius * 0.14, -radius * 0.2, 0, -radius * 0.45 + flicker * 0.5);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    // Diya bowl
    ctx.beginPath();
    ctx.moveTo(-radius * 0.78, radius * 0.12);
    ctx.quadraticCurveTo(0, radius * 0.92, radius * 0.78, radius * 0.12);
    ctx.quadraticCurveTo(0, radius * 0.32, -radius * 0.78, radius * 0.12);
    ctx.fillStyle = "#d97706";
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (id.includes("holi")) {
    // Playful multi-color gulal splashes
    const blobs = [
      { x: -34, y: -22, r: 58, c: "#ec4899" },
      { x: 38, y: -16, r: 54, c: "#facc15" },
      { x: 0, y: 34, r: 56, c: "#22c55e" },
      { x: -38, y: 30, r: 44, c: "#38bdf8" },
      { x: 34, y: 32, r: 42, c: "#a855f7" }
    ];
    blobs.forEach((b, idx) => {
      const s = 1 + Math.sin(timeSec * 3 + idx) * 0.07;
      ctx.beginPath();
      ctx.fillStyle = b.c;
      ctx.globalAlpha = 0.88;
      ctx.arc(b.x, b.y, b.r * s, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    drawStar(ctx, 0, 0, 6, 32, 13, "#ffffff");
  } else if (id.includes("eid")) {
    // Golden crescent moon + stars
    ctx.save();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-10, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    // Use overlay circle in theme tone instead of cutout so background stays intact
    ctx.restore();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(-8, 0, radius * 0.68, 0.45, Math.PI * 2 - 0.45);
    ctx.arc(radius * 0.24, -radius * 0.06, radius * 0.56, Math.PI * 2 - 0.68, 0.68, true);
    ctx.closePath();
    ctx.fill();

    drawStar(ctx, radius * 0.42, -radius * 0.22, 5, 22, 9, "#ffffff");
    drawStar(ctx, radius * 0.2, radius * 0.34, 4, 14, 5, "#fef08a");
  } else if (id.includes("christmas")) {
    // Layered evergreen tree + star topper
    const tiers = [
      { y: -radius * 0.55, w: radius * 0.42, h: radius * 0.45 },
      { y: -radius * 0.22, w: radius * 0.62, h: radius * 0.52 },
      { y: radius * 0.14, w: radius * 0.82, h: radius * 0.56 }
    ];
    tiers.forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(0, t.y);
      ctx.lineTo(t.w, t.y + t.h);
      ctx.lineTo(-t.w, t.y + t.h);
      ctx.closePath();
      ctx.fillStyle = "#16a34a";
      ctx.fill();
      ctx.strokeStyle = "#86efac";
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.fillStyle = "#92400e";
    ctx.fillRect(-16, radius * 0.7, 32, 28);
    drawStar(ctx, 0, -radius * 0.64, 5, 26, 11, "#fde047");
    [
      [-24, 12, "#ef4444"],
      [26, 26, "#fde047"],
      [0, -14, "#38bdf8"],
      [-34, 50, "#facc15"],
      [32, 52, "#ef4444"]
    ].forEach(([ox, oy, c]) => {
      ctx.beginPath();
      ctx.fillStyle = c;
      ctx.arc(ox, oy, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id.includes("birthday")) {
    // Celebration tiered cake with glowing candles
    ctx.fillStyle = "#f472b6";
    drawRoundedRect(ctx, -radius * 0.68, radius * 0.08, radius * 1.36, radius * 0.62, 18);
    ctx.fill();
    ctx.fillStyle = "#fdf2f8";
    drawRoundedRect(ctx, -radius * 0.52, -radius * 0.34, radius * 1.04, radius * 0.44, 14);
    ctx.fill();
    [-34, 0, 34].forEach((cxPos, i) => {
      ctx.fillStyle = i === 1 ? "#38bdf8" : "#facc15";
      ctx.fillRect(cxPos - 6, -radius * 0.64, 12, 34);
      const fl = Math.sin(timeSec * 8 + i) * 3;
      ctx.beginPath();
      ctx.fillStyle = "#fde047";
      ctx.ellipse(cxPos, -radius * 0.75 + fl, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (id.includes("morning")) {
    // Radiant sunrise emblem
    const rays = 12;
    ctx.save();
    ctx.rotate(timeSec * 0.25);
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.56, Math.sin(a) * radius * 0.56);
      ctx.lineTo(Math.cos(a) * radius * 0.88, Math.sin(a) * radius * 0.88);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.fillStyle = "#facc15";
    ctx.arc(0, 0, radius * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (id.includes("offer")) {
    // Bold starburst discount badge
    ctx.save();
    ctx.rotate(timeSec * 0.35);
    drawStar(ctx, 0, 0, 12, radius * 0.86, radius * 0.66, "#facc15");
    ctx.restore();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 74px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("%", 0, 4);
    ctx.textBaseline = "alphabetic";
  } else {
    // Ornate glowing festive lotus / mandala medallion (Vasant, Shivaratri, Rakhi, Dussehra, Baisakhi)
    ctx.save();
    ctx.rotate(timeSec * 0.2);
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i / petals) * Math.PI * 2);
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.46, radius * 0.17, radius * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? accent : "rgba(255, 255, 255, 0.85)";
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.fillStyle = "#0f172a";
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    drawStar(ctx, 0, 0, 6, radius * 0.18, radius * 0.08, "#fef08a");
  }

  ctx.restore();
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

  // Smooth entrance animation only during video playback (timeSec > 0)
  const enterT = timeSec > 0 ? Math.min(1, timeSec / 0.55) : 1;
  const easeOut = 1 - Math.pow(1 - enterT, 3);

  // 1. Background per template
  if (templateId === "promo") {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#09090b");
    grad.addColorStop(0.5, event.colors[0]);
    grad.addColorStop(1, event.colors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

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

  // 2. Animated floating bokeh + twinkling festive stars/confetti
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const baseX = (i * 197 + 60) % W;
    const baseY = (i * 313 + 80) % H;
    const driftX = Math.sin(timeSec * 1.4 + i) * 20;
    const driftY = (baseY - timeSec * (36 + (i % 4) * 18) + H * 6) % H;
    const radius = 12 + (i % 5) * 14;
    const alpha = 0.07 + 0.06 * Math.abs(Math.sin(timeSec * 2 + i));
    ctx.beginPath();
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(253,224,71,${alpha + 0.05})`;
    ctx.arc(baseX + driftX, driftY, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp 4-point sparkles + festive confetti ribbons
  const confettiColors = ["#fde047", "#fb7185", "#38bdf8", "#34d399", "#ffffff"];
  for (let j = 0; j < 18; j++) {
    const sx = (j * 251 + 90) % W;
    const sy = ((j * 179 + 40) + timeSec * (65 + (j % 4) * 22)) % H;
    const sway = Math.sin(timeSec * 3 + j) * 24;
    if (j % 3 === 0) {
      const starSize = 8 + (j % 3) * 4;
      ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(timeSec * 3.2 + j));
      drawStar(ctx, sx + sway, sy, 4, starSize, starSize * 0.32, "#fef08a");
    } else if (timeSec > 0) {
      ctx.save();
      ctx.translate(sx + sway, sy);
      ctx.rotate(timeSec * 2.5 + j);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = confettiColors[j % confettiColors.length];
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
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
  const badgeY = isVertical ? 200 : 104;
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

  // 5. Centerpiece (Uploaded User Photo OR Custom Vector Festival Art)
  const isSpotlight = templateId === "spotlight";
  const circleR = isSpotlight ? 168 : 124;
  const mediaY = isVertical ? (isSpotlight ? 500 : 470) : (isSpotlight ? 320 : 292);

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
    drawVectorEmblem(ctx, event.id, W / 2, mediaY, circleR * (0.9 + 0.1 * easeOut), event.accent, timeSec);
  }

  // 6. Main Event Title
  ctx.save();
  ctx.globalAlpha = easeOut;
  const slideOffset = (1 - easeOut) * 28;
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 12;
  ctx.font = "800 70px system-ui, -apple-system, sans-serif";
  const titleY = (isVertical ? 765 : (isSpotlight ? 545 : 495)) + slideOffset;
  wrapText(ctx, event.name, W / 2, titleY, W - 180, 82, 2);

  // 7. Message Copy
  ctx.shadowBlur = 6;
  ctx.fillStyle = "rgba(248, 250, 252, 0.96)";
  ctx.font = "500 36px system-ui, -apple-system, sans-serif";
  const msgY = (isVertical ? 965 : (isSpotlight ? 660 : 625)) + slideOffset;
  wrapText(ctx, customMsg, W / 2, msgY, W - 200, 52, 4);
  ctx.restore();

  // 8. Footer: Personal Sender Pill OR Business Branding Bar
  if (mode === "personal") {
    const pillY = H - (isVertical ? 340 : 216);
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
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
    const barY = H - barH - (isVertical ? 115 : 70);
    ctx.fillStyle = templateId === "promo" ? "#ffffff" : "rgba(15, 23, 42, 0.93)";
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

  // 9. High-contrast free-tier watermark pill
  if (!proUnlocked) {
    ctx.save();
    const wmText = "Made with FestivalPoster Studio";
    ctx.font = "600 21px system-ui, sans-serif";
    const tw = ctx.measureText(wmText).width;
    const pillW = tw + 34;
    const pillH = 36;
    const px = W - pillW - 56;
    const py = H - pillH - 14;

    ctx.fillStyle = "rgba(9, 13, 24, 0.72)";
    drawRoundedRect(ctx, px, py, pillW, pillH, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.fillText(wmText, px + pillW / 2, py + 25);
    ctx.restore();
  }
}

function createFestiveAudioTrack(durationMs) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const audioCtx = new AudioCtx();
    const dest = audioCtx.createMediaStreamDestination();

    // Cheerful pentatonic festive melody looped across the clip
    const melody = [523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25];
    const stepSec = 0.34;
    const totalSec = durationMs / 1000;
    const now = audioCtx.currentTime + 0.05;

    // Soft warm chord pad
    [261.63, 329.63, 392.0].forEach((freq) => {
      const pad = audioCtx.createOscillator();
      const padGain = audioCtx.createGain();
      pad.type = "sine";
      pad.frequency.setValueAtTime(freq, now);
      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(0.035, now + 0.5);
      padGain.gain.setValueAtTime(0.035, Math.max(now + 0.6, now + totalSec - 0.6));
      padGain.gain.linearRampToValueAtTime(0.001, now + totalSec);
      pad.connect(padGain);
      padGain.connect(dest);
      pad.start(now);
      pad.stop(now + totalSec + 0.05);
    });

    // Bell-like melody notes
    for (let t = 0, idx = 0; t < totalSec - 0.15; t += stepSec, idx++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(melody[idx % melody.length], now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.exponentialRampToValueAtTime(0.11, now + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + stepSec * 0.92);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now + t);
      osc.stop(now + t + stepSec);
    }

    return { audioCtx, track: dest.stream.getAudioTracks()[0] };
  } catch {
    return null;
  }
}

export async function exportAnimatedVideo(canvas, config, durationMs = 6000, onProgress = () => {}) {
  if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
    throw new Error("Video export is not supported in this browser. Try Chrome on Android or Desktop.");
  }

  const ctx = canvas.getContext("2d");
  const videoStream = canvas.captureStream(30);
  const audioBundle = createFestiveAudioTrack(durationMs);

  const candidatesWithAudio = [
    { mime: "video/mp4;codecs=avc1,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" }
  ];
  const candidatesVideoOnly = [
    { mime: "video/mp4;codecs=avc1", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9", ext: "webm" },
    { mime: "video/webm", ext: "webm" }
  ];

  let recorder = null;
  let chosen = { mime: "", ext: "webm" };

  if (audioBundle?.track) {
    try {
      const combined = new MediaStream([...videoStream.getVideoTracks(), audioBundle.track]);
      chosen = candidatesWithAudio.find((c) => MediaRecorder.isTypeSupported(c.mime)) || chosen;
      recorder = chosen.mime
        ? new MediaRecorder(combined, { mimeType: chosen.mime, videoBitsPerSecond: 3800000 })
        : new MediaRecorder(combined);
    } catch {
      recorder = null;
    }
  }

  // Fallback to video-only if browser rejects combined audio stream
  if (!recorder) {
    chosen = candidatesVideoOnly.find((c) => MediaRecorder.isTypeSupported(c.mime)) || chosen;
    recorder = chosen.mime
      ? new MediaRecorder(videoStream, { mimeType: chosen.mime, videoBitsPerSecond: 3800000 })
      : new MediaRecorder(videoStream);
  }

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      if (audioBundle?.audioCtx) {
        audioBundle.audioCtx.close().catch(() => {});
      }
    };

    recorder.onerror = (err) => {
      cleanup();
      reject(err);
    };
    recorder.onstop = () => {
      cleanup();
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
