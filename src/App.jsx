import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Check,
  Crown,
  Download,
  Gift,
  Globe,
  Link2,
  Palette,
  Share2,
  Smartphone,
  Sparkles,
  Upload,
  User,
  Video,
  X
} from "lucide-react";
import {
  TEMPLATES,
  drawPosterFrame,
  exportAnimatedVideo,
  playCelebrationSound
} from "./utils/posterEngine";
import {
  LANGUAGES,
  detectBrowserLang,
  getLangMeta,
  getLocalizedPosterText
} from "./utils/i18n";

const DEFAULT_BRAND = {
  name: "",
  tagline: "",
  phone: "",
  web: ""
};

const REGIONS = [
  { id: "all", label: "All Events" },
  { id: "global", label: "Global" },
  { id: "india", label: "India" },
  { id: "evergreen", label: "Daily" }
];

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getCountdownParts(eventDate) {
  if (!eventDate || eventDate === "evergreen") return { type: "evergreen" };
  const today = getTodayISO();
  if (eventDate === today) return { type: "live" };
  const diff = new Date(`${eventDate}T00:00:00`).getTime() - Date.now();
  if (diff <= 0) return { type: "celebrate" };
  return {
    type: "timer",
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60)
  };
}

export default function App() {
  const canvasRef = useRef(null);
  const editorRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [regionFilter, setRegionFilter] = useState("all");
  const [activeEvent, setActiveEvent] = useState(null);
  const [mode, setMode] = useState("personal");
  const [lang, setLang] = useState(() => detectBrowserLang());
  const [ratio, setRatio] = useState("1:1");
  const [templateId, setTemplateId] = useState("royal");
  const [senderName, setSenderName] = useState("");
  const [customMsg, setCustomMsg] = useState("");
  const [displayTitle, setDisplayTitle] = useState("");
  const [userPhoto, setUserPhoto] = useState(null);
  const [bizLogo, setBizLogo] = useState(null);
  const [brand, setBrand] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fps_brand_v1"));
      return saved ? { ...DEFAULT_BRAND, ...saved } : DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  const [proUnlocked, setProUnlocked] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [surpriseData, setSurpriseData] = useState(null);
  const [statusNote, setStatusNote] = useState("");
  const [videoProgress, setVideoProgress] = useState(null);
  const [countdown, setCountdown] = useState({ type: "evergreen" });
  const [installPrompt, setInstallPrompt] = useState(null);

  const langMeta = getLangMeta(lang);
  const globalLangs = LANGUAGES.filter((l) => l.group === "Global Languages");
  const regionalLangs = LANGUAGES.filter((l) => l.group === "Indian Regional");

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    fetch("/events.json")
      .then((res) => res.json())
      .then((list) => {
        setEvents(list);
        const today = getTodayISO();
        const festivals = list.filter((e) => e.type === "festival");
        let chosen = festivals.find((e) => e.eventDate >= today) || festivals[0];

        const params = new URLSearchParams(window.location.search);
        const pEv = params.get("e");
        const pName = params.get("n");
        const pLang = params.get("l");
        const pMode = params.get("m");
        const pTpl = params.get("t");

        const validLang = LANGUAGES.some((l) => l.code === pLang) ? pLang : detectBrowserLang();
        const nextMode = pMode === "business" ? "business" : "personal";

        if (pEv) {
          const found = list.find((e) => e.id === pEv);
          if (found) chosen = found;
        }
        if (pTpl && TEMPLATES.some((t) => t.id === pTpl)) {
          setTemplateId(pTpl);
        }

        setLang(validLang);
        setMode(nextMode);
        setActiveEvent(chosen);

        let initialBizName = brand.name || "Your Business Name";
        if (pName) {
          if (nextMode === "business") {
            initialBizName = pName;
            setBrand((prev) => ({ ...prev, name: pName }));
          } else {
            setSenderName(pName);
          }
          const localizedForSurprise = getLocalizedPosterText(chosen, validLang, nextMode, initialBizName);
          setSurpriseData({ sender: pName, eventName: localizedForSurprise.title });
        }

        const localized = getLocalizedPosterText(chosen, validLang, nextMode, initialBizName);
        setDisplayTitle(localized.title);
        setCustomMsg(localized.message);
      })
      .catch(() => setStatusNote("Unable to load events.json"));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("fps_brand_v1", JSON.stringify(brand));
    } catch {
      // ignore storage quota errors
    }
  }, [brand]);

  useEffect(() => {
    if (!activeEvent) return;
    const tick = () => setCountdown(getCountdownParts(activeEvent.eventDate));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [activeEvent]);

  function getPosterConfig() {
    return {
      event: activeEvent,
      mode,
      ratio,
      templateId,
      senderName: senderName.trim() || "Your Name",
      customMsg,
      displayTitle: displayTitle || activeEvent?.name,
      wishesLabel: langMeta.warmWishes,
      isRtl: langMeta.dir === "rtl",
      userPhoto,
      bizLogo,
      brand: {
        name: brand.name.trim() || "Your Business Name",
        tagline: brand.tagline.trim() || "Quality Products & Services",
        phone: brand.phone.trim() || "+91 98765 43210",
        web: brand.web.trim() || "yourbrand.in"
      },
      proUnlocked
    };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeEvent || videoProgress !== null) return;
    const ctx = canvas.getContext("2d");
    drawPosterFrame(ctx, canvas, getPosterConfig());
  }, [
    activeEvent,
    mode,
    ratio,
    templateId,
    senderName,
    customMsg,
    displayTitle,
    lang,
    userPhoto,
    bizLogo,
    brand,
    proUnlocked,
    videoProgress
  ]);

  function syncLocalized(ev, nextLang, nextMode, bizNameOverride) {
    if (!ev) return;
    const localized = getLocalizedPosterText(ev, nextLang, nextMode, bizNameOverride ?? brand.name);
    setDisplayTitle(localized.title);
    setCustomMsg(localized.message);
  }

  function handleSelectEvent(ev) {
    setActiveEvent(ev);
    syncLocalized(ev, lang, mode);
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    syncLocalized(activeEvent, lang, nextMode);
  }

  function handleLangChange(nextLang) {
    setLang(nextLang);
    syncLocalized(activeEvent, nextLang, mode);
  }

  function handleImageUpload(e, setter) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => setter(img);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function buildShareUrl() {
    const url = new URL(window.location.href.split("?")[0]);
    if (activeEvent) url.searchParams.set("e", activeEvent.id);
    url.searchParams.set("l", lang);
    url.searchParams.set("m", mode);
    url.searchParams.set("t", templateId);
    const label = mode === "business" ? (brand.name.trim() || "Our Brand") : (senderName.trim() || "Your Friend");
    url.searchParams.set("n", label);
    return url.toString();
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !activeEvent) return;
    const a = document.createElement("a");
    a.download = `${activeEvent.id}-${lang}-${mode}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    setStatusNote("1080p HD PNG saved to your device!");
  }

  async function handleExportVideo() {
    const canvas = canvasRef.current;
    if (!canvas || !activeEvent) return;
    try {
      setVideoProgress(1);
      setStatusNote("Rendering animated Status video with audio...");
      const { blob, ext } = await exportAnimatedVideo(canvas, getPosterConfig(), 6000, (pct) =>
        setVideoProgress(pct)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeEvent.id}-${lang}-${mode}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatusNote(`Animated Status video (.${ext}) saved!`);
    } catch (err) {
      setStatusNote(err.message || "Could not export video on this browser.");
    } finally {
      setVideoProgress(null);
    }
  }

  function handleWhatsAppShare() {
    if (!activeEvent) return;
    const link = buildShareUrl();
    const who = mode === "business" ? (brand.name.trim() || "Our Brand") : (senderName.trim() || "Your Friend");
    const msg = encodeURIComponent(
      `${activeEvent.emoji} ${who}: ${displayTitle || activeEvent.name}! Open here: ${link}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  }

  async function handleCopyLink() {
    const link = buildShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      setStatusNote("Interactive surprise link copied!");
    } catch {
      setStatusNote(link);
    }
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function handleOpenSurprise() {
    playCelebrationSound();
    setSurpriseData(null);
  }

  const visibleEvents =
    regionFilter === "all" ? events : events.filter((e) => e.region === regionFilter);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 pb-24">
      {/* Interactive Surprise Reveal Curtain */}
      {surpriseData && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-purple-950 via-slate-950 to-black p-6 text-center">
          <button
            onClick={handleOpenSurprise}
            className="animate-bounce rounded-full bg-amber-500/20 p-6 text-amber-400 ring-2 ring-amber-400/50"
            aria-label="Open Surprise Gift"
          >
            <Gift className="h-16 w-16" />
          </button>
          <h2 className="mt-6 text-2xl font-extrabold text-amber-300">
            {surpriseData.sender} sent you a {surpriseData.eventName} surprise!
          </h2>
          <p className="mt-2 max-w-xs text-sm text-slate-300">
            Tap the gift box to reveal your personalized greeting with sound.
          </p>
          <button
            onClick={handleOpenSurprise}
            className="mt-6 w-full max-w-xs rounded-xl bg-amber-500 px-6 py-3.5 font-bold text-slate-950 shadow-lg shadow-amber-500/25"
          >
            Tap to Open Gift
          </button>
        </div>
      )}

      {/* Pro Upgrade Modal */}
      {showProModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-amber-400">
                <Crown className="h-5 w-5" /> Unlock Pro Studio
              </h3>
              <button onClick={() => setShowProModal(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> Remove watermark on 1080p PNG & Video
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> 100% Ad-free global & business studio
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> Unlimited Business Brand profiles
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" /> All 13 global & regional languages unlocked
              </li>
            </ul>
            <button
              onClick={() => {
                setProUnlocked(true);
                setShowProModal(false);
                setStatusNote("Watermark removed (Pro Demo active)!");
              }}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-slate-950"
            >
              Test Free Watermark Removal (Demo)
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-3.5 pt-3">
        {/* Top Header */}
        <header className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <span className="text-lg font-extrabold tracking-tight">
              Festival<span className="text-amber-400">Poster</span> Studio
            </span>
          </div>
          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                onClick={handleInstallPwa}
                className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200"
              >
                <Smartphone className="h-3.5 w-3.5 text-amber-400" /> Install
              </button>
            )}
            <button
              onClick={() => setShowProModal(true)}
              className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950"
            >
              <Crown className="h-3.5 w-3.5" /> {proUnlocked ? "Pro Active" : "Go Pro"}
            </button>
          </div>
        </header>

        {/* Auto-Switching Festival Hero */}
        <section className="mt-3.5 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-4 text-center">
          <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-300">
            {activeEvent
              ? activeEvent.type === "festival"
                ? `${activeEvent.badge} • ${activeEvent.eventDate}`
                : `EVERGREEN • ${activeEvent.badge}`
              : "AUTO-SWITCHING 2027 GLOBAL CALENDAR"}
          </span>
          <h1 className="mt-2 text-xl font-extrabold sm:text-2xl">
            {activeEvent ? `${activeEvent.emoji} ${displayTitle || activeEvent.name}` : "Loading calendar..."}
          </h1>

          <div className="mt-3 flex justify-center gap-2.5">
            {countdown.type === "timer" ? (
              [
                { val: countdown.days, lbl: "Days" },
                { val: String(countdown.hours).padStart(2, "0"), lbl: "Hrs" },
                { val: String(countdown.mins).padStart(2, "0"), lbl: "Min" },
                { val: String(countdown.secs).padStart(2, "0"), lbl: "Sec" }
              ].map((b) => (
                <div
                  key={b.lbl}
                  className="min-w-[60px] rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2"
                >
                  <div className="text-lg font-extrabold text-amber-400">{b.val}</div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">{b.lbl}</div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-5 py-2">
                <div className="text-base font-extrabold text-amber-400">
                  {countdown.type === "live"
                    ? "LIVE TODAY!"
                    : countdown.type === "evergreen"
                    ? "365-DAY TEMPLATE"
                    : "CELEBRATE NOW"}
                </div>
                <div className="text-xs text-slate-400">Ready in 13 global & regional languages</div>
              </div>
            )}
          </div>
        </section>

        {/* Top Display Ad Slot */}
        {!proUnlocked && (
          <div className="my-3.5 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 py-3 text-center text-xs text-slate-400">
            Ad Slot (320x50 / Responsive Display Ad Ready)
          </div>
        )}

        {/* Dual Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5">
          <button
            onClick={() => handleModeChange("personal")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold transition ${
              mode === "personal" ? "bg-amber-500 text-slate-950" : "text-slate-400"
            }`}
          >
            <User className="h-4 w-4" /> Personal Wishes
          </button>
          <button
            onClick={() => handleModeChange("business")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold transition ${
              mode === "business" ? "bg-amber-500 text-slate-950" : "text-slate-400"
            }`}
          >
            <Briefcase className="h-4 w-4" /> Business Poster
          </button>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {REGIONS.map((reg) => (
            <button
              key={reg.id}
              onClick={() => setRegionFilter(reg.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                regionFilter === reg.id
                  ? "bg-slate-800 text-amber-300 ring-1 ring-amber-400/50"
                  : "bg-slate-900/60 text-slate-400"
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        {/* Festival + Evergreen Strip */}
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {visibleEvents.map((ev) => (
            <button
              key={ev.id}
              onClick={() => handleSelectEvent(ev)}
              className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                activeEvent?.id === ev.id
                  ? "border-amber-400 bg-amber-500/15 text-amber-200"
                  : "border-slate-800 bg-slate-900 text-slate-300"
              }`}
            >
              {ev.emoji} {ev.name}
            </button>
          ))}
        </div>

        {/* Main Workspace Grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
          {/* Left: Preview & Exports */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="mb-2.5 grid grid-cols-2 gap-2">
              {["1:1", "9:16"].map((r) => (
                <button
                  key={r}
                  onClick={() => setRatio(r)}
                  className={`rounded-lg border py-2 text-xs font-bold ${
                    ratio === r
                      ? "border-amber-400 bg-amber-500/10 text-amber-300"
                      : "border-slate-700 bg-slate-950 text-slate-400"
                  }`}
                >
                  {r === "1:1" ? "1:1 Post (Square)" : "9:16 Status / Reel"}
                </button>
              ))}
            </div>

            <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto">
              <Palette className="h-4 w-4 shrink-0 text-amber-400" />
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplateId(t.id)}
                  className={`whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                    templateId === t.id
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[390px] rounded-xl bg-slate-950 shadow-2xl"
              />
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                onClick={handleDownloadPng}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-3 text-xs font-extrabold text-slate-950"
              >
                <Download className="h-4 w-4" /> Download PNG
              </button>
              <button
                onClick={handleExportVideo}
                disabled={videoProgress !== null}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 py-3 text-xs font-extrabold text-white disabled:opacity-60"
              >
                <Video className="h-4 w-4" />
                {videoProgress !== null ? `Rendering ${videoProgress}%` : "Status Video"}
              </button>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                onClick={handleWhatsAppShare}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-slate-950"
              >
                <Share2 className="h-4 w-4" /> Share WhatsApp
              </button>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-bold text-slate-100"
              >
                <Link2 className="h-4 w-4" /> Surprise Link
              </button>
            </div>

            {statusNote && (
              <p className="mt-2.5 text-center text-xs font-medium text-emerald-400">{statusNote}</p>
            )}
          </div>

          {/* Right: Customization Form */}
          <div ref={editorRef} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="text-base font-bold">
              {mode === "personal" ? "Customize Personal Greeting" : "Business Brand Profile"}
            </h2>

            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Globe className="h-3.5 w-3.5" /> Language (Global & Regional)
                </label>
                <select
                  value={lang}
                  onChange={(e) => handleLangChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                >
                  <optgroup label="Global Languages">
                    {globalLangs.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Indian Regional Languages">
                    {regionalLangs.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">
                  Poster Headline (Editable)
                </label>
                <input
                  type="text"
                  dir={langMeta.dir}
                  value={displayTitle}
                  onChange={(e) => setDisplayTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                />
              </div>

              {mode === "personal" ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-400">Your Name</label>
                    <input
                      type="text"
                      dir={langMeta.dir}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g., Sanajit"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                      <Upload className="h-3.5 w-3.5" /> Optional Photo (Circular Frame)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setUserPhoto)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-400">
                      Business / Shop Name (Auto-Saved)
                    </label>
                    <input
                      type="text"
                      value={brand.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBrand((prev) => ({ ...prev, name: val }));
                        syncLocalized(activeEvent, lang, "business", val);
                      }}
                      placeholder="e.g., Royal Jewellers or Tech Studio"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-400">
                      Tagline / Offer Line
                    </label>
                    <input
                      type="text"
                      value={brand.tagline}
                      onChange={(e) => setBrand((prev) => ({ ...prev, tagline: e.target.value }))}
                      placeholder="e.g., Flat 20% Festive Discount"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-400">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={brand.phone}
                        onChange={(e) => setBrand((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-400">
                        Website / Instagram
                      </label>
                      <input
                        type="text"
                        value={brand.web}
                        onChange={(e) => setBrand((prev) => ({ ...prev, web: e.target.value }))}
                        placeholder="@yourbrand"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                      <Upload className="h-3.5 w-3.5" /> Business Logo (PNG/JPG)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, setBizLogo)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">Greeting Message</label>
                <textarea
                  rows={3}
                  dir={langMeta.dir}
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Ad Slot */}
        {!proUnlocked && (
          <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 py-3 text-center text-xs text-slate-400">
            Ad Slot (Native Card / Export Interstitial Ready)
          </div>
        )}
      </div>

      {/* App-Style Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t border-slate-800 bg-slate-950/95 py-2 backdrop-blur">
        <button
          onClick={() => {
            handleModeChange("personal");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
            mode === "personal" ? "text-amber-400" : "text-slate-400"
          }`}
        >
          <Sparkles className="h-4 w-4" /> Studio
        </button>
        <button
          onClick={() => {
            handleModeChange("business");
            editorRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
            mode === "business" ? "text-amber-400" : "text-slate-400"
          }`}
        >
          <Briefcase className="h-4 w-4" /> My Brand
        </button>
        <button
          onClick={() => setShowProModal(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-bold text-slate-400"
        >
          <Crown className="h-4 w-4" /> Pro
        </button>
      </nav>
    </div>
  );
}
