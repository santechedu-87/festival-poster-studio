const state = {
  events: [],
  activeEvent: null,
  mode: "personal", // "personal" | "business"
  lang: "en",
  ratio: "1:1",
  senderName: "Your Name",
  customMsg: "",
  userPhoto: null,
  bizLogo: null,
  proUnlocked: false,
  brand: {
    name: "Your Business Name",
    tagline: "Quality Products & Services",
    phone: "+91 98765 43210",
    web: "www.yourbrand.in"
  }
};

const els = {
  canvas: document.getElementById("posterCanvas"),
  heroBadge: document.getElementById("heroBadge"),
  heroTitle: document.getElementById("heroTitle"),
  countdownBox: document.getElementById("countdownBox"),
  eventStrip: document.getElementById("eventStrip"),
  modePersonal: document.getElementById("modePersonal"),
  modeBusiness: document.getElementById("modeBusiness"),
  personalFields: document.getElementById("personalFields"),
  businessFields: document.getElementById("businessFields"),
  editorHeading: document.getElementById("editorHeading"),
  langSelect: document.getElementById("langSelect"),
  senderName: document.getElementById("senderName"),
  photoInput: document.getElementById("photoInput"),
  bizName: document.getElementById("bizName"),
  bizTagline: document.getElementById("bizTagline"),
  bizPhone: document.getElementById("bizPhone"),
  bizWeb: document.getElementById("bizWeb"),
  logoInput: document.getElementById("logoInput"),
  customMsg: document.getElementById("customMsg"),
  downloadBtn: document.getElementById("downloadBtn"),
  whatsappBtn: document.getElementById("whatsappBtn"),
  copyLinkBtn: document.getElementById("copyLinkBtn"),
  statusNote: document.getElementById("statusNote"),
  surpriseOverlay: document.getElementById("surpriseOverlay"),
  surpriseTitle: document.getElementById("surpriseTitle"),
  openGiftBtn: document.getElementById("openGiftBtn"),
  openGiftCta: document.getElementById("openGiftCta"),
  proModal: document.getElementById("proModal"),
  openProBtn: document.getElementById("openProBtn"),
  closeProBtn: document.getElementById("closeProBtn"),
  unlockDemoBtn: document.getElementById("unlockDemoBtn"),
  navStudio: document.getElementById("navStudio"),
  navBrand: document.getElementById("navBrand"),
  navPro: document.getElementById("navPro")
};

const ctx = els.canvas.getContext("2d");

function loadSavedBrand() {
  try {
    const saved = JSON.parse(localStorage.getItem("fps_brand_v1"));
    if (saved) state.brand = { ...state.brand, ...saved };
  } catch {}
  els.bizName.value = state.brand.name === "Your Business Name" ? "" : state.brand.name;
  els.bizTagline.value = state.brand.tagline === "Quality Products & Services" ? "" : state.brand.tagline;
  els.bizPhone.value = state.brand.phone === "+91 98765 43210" ? "" : state.brand.phone;
  els.bizWeb.value = state.brand.web === "www.yourbrand.in" ? "" : state.brand.web;
}

function saveBrand() {
  state.brand = {
    name: els.bizName.value.trim() || "Your Business Name",
    tagline: els.bizTagline.value.trim() || "Quality Products & Services",
    phone: els.bizPhone.value.trim() || "+91 98765 43210",
    web: els.bizWeb.value.trim() || "www.yourbrand.in"
  };
  try {
    localStorage.setItem("fps_brand_v1", JSON.stringify(state.brand));
  } catch {}
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function pickUpcomingFestival(events) {
  const today = getTodayISO();
  const festivals = events.filter((e) => e.type === "festival");
  return festivals.find((e) => e.eventDate >= today) || festivals[0];
}

function getDefaultMessage() {
  if (!state.activeEvent) return "";
  const raw = state.activeEvent.copy[state.lang][state.mode] || "";
  return raw.replaceAll("{{biz}}", state.brand.name);
}

function syncMessageField() {
  state.customMsg = getDefaultMessage();
  els.customMsg.value = state.customMsg;
}

function renderEventStrip() {
  els.eventStrip.innerHTML = "";
  state.events.forEach((ev) => {
    const btn = document.createElement("button");
    btn.className = "chip" + (state.activeEvent && state.activeEvent.id === ev.id ? " active" : "");
    btn.textContent = `${ev.emoji} ${ev.name}`;
    btn.onclick = () => selectEvent(ev);
    els.eventStrip.appendChild(btn);
  });
}

function selectEvent(ev) {
  state.activeEvent = ev;
  els.heroBadge.textContent = ev.type === "festival" ? `${ev.badge} | ${ev.eventDate}` : `EVERGREEN | ${ev.badge}`;
  els.heroTitle.textContent = `${ev.emoji} ${ev.name}`;
  syncMessageField();
  renderEventStrip();
  updateCountdown();
  drawPoster();
}

function updateCountdown() {
  if (!state.activeEvent) return;
  if (state.activeEvent.eventDate === "evergreen") {
    els.countdownBox.innerHTML = `<div class="cd-box" style="min-width:180px;"><span class="cd-num">365 Days</span><span class="cd-lbl">Ready to share anytime</span></div>`;
    return;
  }
  const today = getTodayISO();
  if (state.activeEvent.eventDate === today) {
    els.countdownBox.innerHTML = `<div class="cd-box" style="min-width:220px;"><span class="cd-num">LIVE TODAY!</span><span class="cd-lbl">Create & share your greeting now</span></div>`;
    return;
  }
  const target = new Date(`${state.activeEvent.eventDate}T00:00:00`).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    els.countdownBox.innerHTML = `<div class="cd-box" style="min-width:200px;"><span class="cd-num">CELEBRATE</span><span class="cd-lbl">Festival template active</span></div>`;
    return;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  els.countdownBox.innerHTML = `
    <div class="cd-box"><span class="cd-num">${days}</span><span class="cd-lbl">Days</span></div>
    <div class="cd-box"><span class="cd-num">${String(hrs).padStart(2, "0")}</span><span class="cd-lbl">Hours</span></div>
    <div class="cd-box"><span class="cd-num">${String(mins).padStart(2, "0")}</span><span class="cd-lbl">Mins</span></div>
    <div class="cd-box"><span class="cd-num">${String(secs).padStart(2, "0")}</span><span class="cd-lbl">Secs</span></div>
  `;
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = "";
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (context.measureText(testLine).width > maxWidth && i > 0) {
      context.fillText(line.trim(), x, currY);
      line = words[i] + " ";
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line.trim(), x, currY);
  return currY + lineHeight;
}

function drawRoundedRect(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

function drawPoster() {
  if (!state.activeEvent) return;
  const isVertical = state.ratio === "9:16";
  const W = 1080;
  const H = isVertical ? 1920 : 1080;
  els.canvas.width = W;
  els.canvas.height = H;

  const ev = state.activeEvent;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, ev.colors[0]);
  grad.addColorStop(0.55, ev.colors[1]);
  grad.addColorStop(1, ev.colors[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Decorative glowing circles
  ctx.save();
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    const px = ((i * 197) % W);
    const py = ((i * 313) % H);
    const pr = 12 + (i % 5) * 14;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(253,224,71,0.10)";
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Inner ornamental frame
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 34);
  ctx.stroke();

  // Top badge pill
  ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
  drawRoundedRect(ctx, W / 2 - 220, isVertical ? 130 : 88, 440, 62, 31);
  ctx.fill();
  ctx.fillStyle = ev.accent;
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(ev.badge, W / 2, isVertical ? 171 : 129);

  // Center Emoji or User Photo
  const mediaY = isVertical ? 410 : 280;
  if (state.mode === "personal" && state.userPhoto) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, mediaY, 130, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const img = state.userPhoto;
    const scale = Math.max(260 / img.width, 260 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, W / 2 - dw / 2, mediaY - dh / 2, dw, dh);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(W / 2, mediaY, 134, 0, Math.PI * 2);
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 8;
    ctx.stroke();
  } else {
    ctx.font = "140px system-ui, sans-serif";
    ctx.fillText(ev.emoji, W / 2, mediaY + 45);
  }

  // Event Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 72px system-ui, sans-serif";
  const titleY = isVertical ? 670 : 475;
  wrapText(ctx, ev.name, W / 2, titleY, W - 150, 82);

  // Message Text
  ctx.fillStyle = "rgba(248,250,252,0.94)";
  ctx.font = "500 38px system-ui, sans-serif";
  const msgY = isVertical ? 880 : 620;
  wrapText(ctx, state.customMsg || getDefaultMessage(), W / 2, msgY, W - 180, 54);

  // Footer: Personal Pill OR Business Branding Strip
  if (state.mode === "personal") {
    const pillY = H - (isVertical ? 320 : 215);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    drawRoundedRect(ctx, 140, pillY, W - 280, 110, 55);
    ctx.fill();
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = ev.accent;
    ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText("WARM WISHES FROM", W / 2, pillY + 40);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText(state.senderName || "Your Name", W / 2, pillY + 88);
  } else {
    const barH = 210;
    const barY = H - barH - 58;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    drawRoundedRect(ctx, 64, barY, W - 128, barH, 26);
    ctx.fill();
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    let textStartX = 110;
    if (state.bizLogo) {
      ctx.save();
      drawRoundedRect(ctx, 96, barY + 35, 140, 140, 20);
      ctx.clip();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(96, barY + 35, 140, 140);
      const lImg = state.bizLogo;
      const lScale = Math.min(130 / lImg.width, 130 / lImg.height);
      const lw = lImg.width * lScale;
      const lh = lImg.height * lScale;
      ctx.drawImage(lImg, 96 + (140 - lw) / 2, barY + 35 + (140 - lh) / 2, lw, lh);
      ctx.restore();
      textStartX = 266;
    }

    ctx.textAlign = "left";
    ctx.fillStyle = ev.accent;
    ctx.font = "800 42px system-ui, sans-serif";
    ctx.fillText(state.brand.name, textStartX, barY + 78);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "500 28px system-ui, sans-serif";
    ctx.fillText(state.brand.tagline, textStartX, barY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(`📞 ${state.brand.phone}   |   🌐 ${state.brand.web}`, textStartX, barY + 172);
    ctx.textAlign = "center";
  }

  // Subtle corner watermark on free tier
  if (!state.proUnlocked) {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Made with FestivalPoster Studio", W - 70, H - 18);
    ctx.textAlign = "center";
  }
}

function setMode(mode) {
  state.mode = mode;
  els.modePersonal.classList.toggle("active", mode === "personal");
  els.modeBusiness.classList.toggle("active", mode === "business");
  els.personalFields.classList.toggle("hidden", mode !== "personal");
  els.businessFields.classList.toggle("hidden", mode !== "business");
  els.editorHeading.textContent = mode === "personal" ? "Customize Personal Greeting" : "Business Poster Branding";
  syncMessageField();
  drawPoster();
}

function buildShareURL() {
  const url = new URL(window.location.href.split("?")[0]);
  url.searchParams.set("e", state.activeEvent.id);
  url.searchParams.set("l", state.lang);
  url.searchParams.set("m", state.mode);
  const label = state.mode === "business" ? state.brand.name : (state.senderName || "Your Friend");
  url.searchParams.set("n", label);
  return url.toString();
}

function handleFileUpload(inputEl, targetKey) {
  inputEl.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state[targetKey] = img;
        drawPoster();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function checkIncomingSurprise() {
  const params = new URLSearchParams(window.location.search);
  const evId = params.get("e");
  const sender = params.get("n");
  const lang = params.get("l");
  const mode = params.get("m");
  if (!evId || !sender) return;

  const found = state.events.find((e) => e.id === evId);
  if (lang === "hi" || lang === "en") {
    state.lang = lang;
    els.langSelect.value = lang;
  }
  if (mode === "business") {
    state.brand.name = sender;
    els.bizName.value = sender;
    setMode("business");
  } else {
    state.senderName = sender;
    els.senderName.value = sender;
  }
  if (found) selectEvent(found);

  els.surpriseTitle.textContent = `${sender} sent you a ${found ? found.name : "special"} surprise!`;
  els.surpriseOverlay.classList.remove("hidden");
}

function bindEvents() {
  els.modePersonal.onclick = () => setMode("personal");
  els.modeBusiness.onclick = () => setMode("business");

  els.langSelect.onchange = () => {
    state.lang = els.langSelect.value;
    syncMessageField();
    drawPoster();
  };

  els.senderName.oninput = () => {
    state.senderName = els.senderName.value.trim() || "Your Name";
    drawPoster();
  };

  [els.bizName, els.bizTagline, els.bizPhone, els.bizWeb].forEach((input) => {
    input.oninput = () => {
      saveBrand();
      if (state.mode === "business") syncMessageField();
      drawPoster();
    };
  });

  els.customMsg.oninput = () => {
    state.customMsg = els.customMsg.value;
    drawPoster();
  };

  document.querySelectorAll(".ratio-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".ratio-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.ratio = btn.dataset.ratio;
      drawPoster();
    };
  });

  handleFileUpload(els.photoInput, "userPhoto");
  handleFileUpload(els.logoInput, "bizLogo");

  els.downloadBtn.onclick = () => {
    const link = document.createElement("a");
    link.download = `${state.activeEvent.id}-${state.mode}.png`;
    link.href = els.canvas.toDataURL("image/png");
    link.click();
    els.statusNote.textContent = "HD poster saved to your device!";
  };

  els.whatsappBtn.onclick = () => {
    const shareUrl = buildShareURL();
    const who = state.mode === "business" ? state.brand.name : state.senderName;
    const text = encodeURIComponent(`${state.activeEvent.emoji} ${who} sent you a special ${state.activeEvent.name} greeting! Open here: ${shareUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  els.copyLinkBtn.onclick = async () => {
    const shareUrl = buildShareURL();
    try {
      await navigator.clipboard.writeText(shareUrl);
      els.statusNote.textContent = "Interactive surprise link copied!";
    } catch {
      els.statusNote.textContent = shareUrl;
    }
  };

  const closeSurprise = () => els.surpriseOverlay.classList.add("hidden");
  els.openGiftBtn.onclick = closeSurprise;
  els.openGiftCta.onclick = closeSurprise;

  els.openProBtn.onclick = () => els.proModal.classList.remove("hidden");
  els.navPro.onclick = () => els.proModal.classList.remove("hidden");
  els.closeProBtn.onclick = () => els.proModal.classList.add("hidden");
  els.unlockDemoBtn.onclick = () => {
    state.proUnlocked = true;
    els.proModal.classList.add("hidden");
    els.statusNote.textContent = "Watermark removed (Pro Demo active)!";
    drawPoster();
  };

  els.navStudio.onclick = () => {
    setMode("personal");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  els.navBrand.onclick = () => {
    setMode("business");
    els.editorPanel.scrollIntoView({ behavior: "smooth" });
  };
}

async function init() {
  loadSavedBrand();
  bindEvents();
  try {
    const res = await fetch("./events.json");
    state.events = await res.json();
    const upcoming = pickUpcomingFestival(state.events);
    selectEvent(upcoming);
    checkIncomingSurprise();
    setInterval(updateCountdown, 1000);
  } catch {
    els.heroTitle.textContent = "Could not load events.json";
  }
}

init();
