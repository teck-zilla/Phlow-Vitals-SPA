import { EP_META, EP_TRACKS } from "./data.js";
import { LofiAudioEngine } from "./audio.js";
import { CityCanvasRenderer } from "./canvas.js";

const STAMP_STORAGE_KEY = "vitals_ep_stamps_v1";
const HINT_STORAGE_KEY = "vitals_ep_hints_v1";

function loadStoredSet(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveStoredSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors in restricted/private contexts
  }
}

const state = {
  currentTrackIndex: 0,
  isPlaying: false,
  progressSec: 0,
  volume: 0.75,
  lastNonZeroVolume: 0.75,
  rainEnabled: false,
  vinylEnabled: true,
  cabinMuffled: false,
  cinemaMode: false,
  ticketOpen: false,
  streamModalOpen: false,
  zineModalOpen: false,
  prelaunchOpen: false,
  zinePageIndex: 0,
  linerFlipped: false,
  ledTriviaIndex: 0,
  loopMode: "off",
  sleepMode: "off",
  sleepEndAt: null,
  pointerX: 0,
  pointerY: 0,
  blastOffFxActive: false,
  blastOffFxNotified: false,
  stampedStops: loadStoredSet(STAMP_STORAGE_KEY),
  dismissedHints: loadStoredSet(HINT_STORAGE_KEY),
  currentTheme: JSON.parse(JSON.stringify(EP_TRACKS[0].theme)),
  trainVelocity: 0,
  beatPulse: 0
};

// DOM References
const el = {
  windowPhoto: document.getElementById("windowPhoto"),
  cityCanvas: document.getElementById("cityCanvas"),
  visualizerOrb: document.getElementById("visualizerOrb"),
  str8buttahTagBtn: document.getElementById("str8buttahTagBtn"),
  sillSealImg: document.getElementById("sillSealImg"),
  sealHintBadge: document.getElementById("sealHintBadge"),
  logoImg: document.getElementById("logoImg"),
  epTitle: document.getElementById("epTitle"),
  openStreamModalBtn: document.getElementById("openStreamModalBtn"),
  titleHintBadge: document.getElementById("titleHintBadge"),
  epTrackCount: document.getElementById("epTrackCount"),
  epByline: document.getElementById("epByline"),
  ledSignBtn: document.getElementById("ledSignBtn"),
  ledBannerText: document.getElementById("ledBannerText"),
  strapLeft: document.getElementById("strapLeft"),
  strapRight: document.getElementById("strapRight"),

  stopBadge: document.getElementById("stopBadge"),
  stopTimeBadge: document.getElementById("stopTimeBadge"),
  shareStopBtn: document.getElementById("shareStopBtn"),
  trackTitle: document.getElementById("trackTitle"),
  trackSubtitle: document.getElementById("trackSubtitle"),
  featuredLyric: document.getElementById("featuredLyric"),

  stopsContainer: document.getElementById("stopsContainer"),
  routeProgressLine: document.getElementById("routeProgressLine"),
  sleepCountdownPill: document.getElementById("sleepCountdownPill"),
  audioModeLabel: document.getElementById("audioModeLabel"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  playIcon: document.getElementById("playIcon"),
  pauseIcon: document.getElementById("pauseIcon"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  loopModeBtn: document.getElementById("loopModeBtn"),
  loopOneBadge: document.getElementById("loopOneBadge"),
  progressSlider: document.getElementById("progressSlider"),
  currentTimeEl: document.getElementById("currentTimeEl"),
  durationEl: document.getElementById("durationEl"),
  muteToggleBtn: document.getElementById("muteToggleBtn"),
  volumeOnIcon: document.getElementById("volumeOnIcon"),
  volumeMutedIcon: document.getElementById("volumeMutedIcon"),
  volumeSlider: document.getElementById("volumeSlider"),

  rainToggle: document.getElementById("rainToggle"),
  rainStatusDot: document.getElementById("rainStatusDot"),
  vinylToggle: document.getElementById("vinylToggle"),
  vinylStatusDot: document.getElementById("vinylStatusDot"),
  cabinFilterToggle: document.getElementById("cabinFilterToggle"),
  cabinFilterDot: document.getElementById("cabinFilterDot"),
  cinemaToggleBtn: document.getElementById("cinemaToggleBtn"),
  exitCinemaBtn: document.getElementById("exitCinemaBtn"),

  openTicketBtn: document.getElementById("openTicketBtn"),
  closeTicketBtn: document.getElementById("closeTicketBtn"),
  ticketBackdrop: document.getElementById("ticketBackdrop"),
  ticketDrawer: document.getElementById("ticketDrawer"),
  ticketStopCode: document.getElementById("ticketStopCode"),
  ticketStampedBadge: document.getElementById("ticketStampedBadge"),
  ticketTrackTitle: document.getElementById("ticketTrackTitle"),
  ticketBpm: document.getElementById("ticketBpm"),
  ticketTime: document.getElementById("ticketTime"),
  ticketCredits: document.getElementById("ticketCredits"),
  linerFlipCard: document.getElementById("linerFlipCard"),
  linerFlipTrigger: document.getElementById("linerFlipTrigger"),
  ticketStory: document.getElementById("ticketStory"),
  ticketProdNote: document.getElementById("ticketProdNote"),
  ticketLyrics: document.getElementById("ticketLyrics"),
  ticketSerial: document.getElementById("ticketSerial"),
  drawerShareBtn: document.getElementById("drawerShareBtn"),
  copyLyricsBtn: document.getElementById("copyLyricsBtn"),

  passportCount: document.getElementById("passportCount"),
  savePassBtn: document.getElementById("savePassBtn"),
  passportStamps: document.getElementById("passportStamps"),
  passportHint: document.getElementById("passportHint"),
  bonusVaultBox: document.getElementById("bonusVaultBox"),
  bonusVaultNote: document.getElementById("bonusVaultNote"),
  sleepStatusLabel: document.getElementById("sleepStatusLabel"),
  sleepPillBtns: Array.from(document.querySelectorAll(".sleep-pill-btn")),

  sleeveImg: document.getElementById("sleeveImg"),
  sealImg: document.getElementById("sealImg"),
  sleeveFrontBtn: document.getElementById("sleeveFrontBtn"),
  sleeveBackBtn: document.getElementById("sleeveBackBtn"),
  sleeveBonusBtn: document.getElementById("sleeveBonusBtn"),

  linkSpotify: document.getElementById("linkSpotify"),
  linkApple: document.getElementById("linkApple"),
  linkBandcamp: document.getElementById("linkBandcamp"),

  streamModalBackdrop: document.getElementById("streamModalBackdrop"),
  streamModal: document.getElementById("streamModal"),
  closeStreamModalBtn: document.getElementById("closeStreamModalBtn"),
  streamModalArt: document.getElementById("streamModalArt"),
  streamModalTitle: document.getElementById("streamModalTitle"),
  streamModalSub: document.getElementById("streamModalSub"),
  modalLinkSpotify: document.getElementById("modalLinkSpotify"),
  modalLinkApple: document.getElementById("modalLinkApple"),
  modalLinkBandcamp: document.getElementById("modalLinkBandcamp"),

  zineModalBackdrop: document.getElementById("zineModalBackdrop"),
  zineModal: document.getElementById("zineModal"),
  closeZineModalBtn: document.getElementById("closeZineModalBtn"),
  zinePageCounter: document.getElementById("zinePageCounter"),
  zinePageCard: document.getElementById("zinePageCard"),
  zinePageImg: document.getElementById("zinePageImg"),
  zineTapPrev: document.getElementById("zineTapPrev"),
  zineTapNext: document.getElementById("zineTapNext"),
  zinePageTag: document.getElementById("zinePageTag"),
  zinePageTitle: document.getElementById("zinePageTitle"),
  zinePageAnnotation: document.getElementById("zinePageAnnotation"),
  zinePrevBtn: document.getElementById("zinePrevBtn"),
  zineNextBtn: document.getElementById("zineNextBtn"),
  zineDots: document.getElementById("zineDots"),

  prelaunchOverlay: document.getElementById("prelaunchOverlay"),
  prelaunchTimer: document.getElementById("prelaunchTimer"),
  prelaunchRainBtn: document.getElementById("prelaunchRainBtn"),
  prelaunchRainLabel: document.getElementById("prelaunchRainLabel"),
  prelaunchRainDot: document.getElementById("prelaunchRainDot"),
  prelaunchTeaserBtn: document.getElementById("prelaunchTeaserBtn"),
  prelaunchTeaserLabel: document.getElementById("prelaunchTeaserLabel"),

  toastBanner: document.getElementById("toastBanner")
};

let toastTimeout = null;
function showToast(msg) {
  el.toastBanner.textContent = msg;
  el.toastBanner.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    el.toastBanner.classList.remove("is-visible");
  }, 2400);
}

function trackEvent(name, data) {
  if (typeof window.va !== "function") return;
  try {
    window.va("event", data ? { name, data } : { name });
  } catch {
    // Ignore analytics errors
  }
}

function formatTime(sec) {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

let lyricFadeTimeout = null;
function getActiveCueText(track, currentSec) {
  const cues = track.lyricCues;
  if (!Array.isArray(cues) || cues.length === 0) return track.featuredLyric;
  let active = cues[0].text;
  for (const cue of cues) {
    if (currentSec >= cue.time) active = cue.text;
    else break;
  }
  return active;
}

function syncFeaturedLyric(currentSec, animate = true) {
  const track = EP_TRACKS[state.currentTrackIndex];
  const nextText = getActiveCueText(track, currentSec);
  if (el.featuredLyric.textContent === nextText) return;

  clearTimeout(lyricFadeTimeout);
  if (!animate) {
    el.featuredLyric.classList.remove("is-fading");
    el.featuredLyric.textContent = nextText;
    return;
  }

  el.featuredLyric.classList.add("is-fading");
  lyricFadeTimeout = setTimeout(() => {
    el.featuredLyric.textContent = nextText;
    el.featuredLyric.classList.remove("is-fading");
  }, 160);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const tempArea = document.createElement("textarea");
    tempArea.value = text;
    document.body.appendChild(tempArea);
    tempArea.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Unable to copy to clipboard");
    }
    document.body.removeChild(tempArea);
  }
}

function parseHashTrackIndex() {
  const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
  if (!raw) return null;

  const stopMatch = raw.match(/stop=(\d+)/);
  if (stopMatch) {
    const num = parseInt(stopMatch[1], 10);
    if (num >= 1 && num <= EP_TRACKS.length) return num - 1;
  }

  const bySlug = EP_TRACKS.findIndex((t) => t.slug === raw || t.stopNumber === raw);
  return bySlug >= 0 ? bySlug : null;
}

function getStopShareUrl(index = state.currentTrackIndex) {
  return `${window.location.origin}${window.location.pathname}#stop=${index + 1}`;
}

async function shareCurrentStop() {
  const track = EP_TRACKS[state.currentTrackIndex];
  const url = getStopShareUrl();
  const title = `${EP_META.title} — Stop ${track.stopNumber}: ${track.title}`;
  const text = `${title}\n${el.featuredLyric.textContent}`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      trackEvent("share_stop", { stop: track.stopNumber, title: track.title, method: "native" });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }
  await copyText(url, `Link for Stop ${track.stopNumber} copied`);
  trackEvent("share_stop", { stop: track.stopNumber, title: track.title, method: "clipboard" });
}

function renderPassport() {
  const stampedCount = EP_TRACKS.filter((t) => state.stampedStops.has(t.stopNumber)).length;
  const allStamped = stampedCount === EP_TRACKS.length;
  const currentTrack = EP_TRACKS[state.currentTrackIndex];

  el.passportCount.textContent = `${stampedCount} / ${EP_TRACKS.length} STAMPED`;
  el.ticketStampedBadge.classList.toggle("hidden", !state.stampedStops.has(currentTrack.stopNumber));

  el.passportStamps.innerHTML = "";
  EP_TRACKS.forEach((track, idx) => {
    const stamped = state.stampedStops.has(track.stopNumber);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `stamp-chip${stamped ? " is-stamped" : ""}`;
    chip.title = `Jump to Stop ${track.stopNumber}: ${track.title}`;
    chip.textContent = stamped ? `${track.stopNumber} ✓` : track.stopNumber;
    chip.addEventListener("click", () => selectStop(idx, state.isPlaying));
    el.passportStamps.appendChild(chip);
  });

  el.sleeveBonusBtn.classList.toggle("hidden", !allStamped);
  el.passportHint.classList.toggle("hidden", allStamped);
  el.bonusVaultBox.classList.toggle("hidden", !allStamped);
  if (allStamped && EP_META.bonusNote) {
    el.bonusVaultNote.textContent = EP_META.bonusNote;
  }
}

function stampStop(track) {
  if (state.stampedStops.has(track.stopNumber)) return;
  state.stampedStops.add(track.stopNumber);
  saveStoredSet(STAMP_STORAGE_KEY, state.stampedStops);
  renderPassport();
  renderTransitStops();

  const completedAll = EP_TRACKS.every((t) => state.stampedStops.has(t.stopNumber));
  trackEvent(completedAll ? "all_stops_stamped" : "stamp_completed", { stop: track.stopNumber, title: track.title });
  showToast(
    completedAll
      ? "All 5 stops stamped! Bonus artwork unlocked in Lyrics & Pass"
      : `Stop ${track.stopNumber} stamped on your Transit Pass`
  );
}

function syncTrackProgressEffects(track, currentSec, totalSec, animateLyric = true) {
  syncFeaturedLyric(currentSec, animateLyric);
  syncActiveStanza(currentSec);

  const ratio = totalSec > 0 ? currentSec / totalSec : 0;
  if (ratio >= 0.75) {
    stampStop(track);
  }

  if (ratio >= 0.6 && state.loopMode !== "one") {
    const nextTrack = EP_TRACKS[(state.currentTrackIndex + 1) % EP_TRACKS.length];
    if (nextTrack?.audioUrl) audioEngine.preloadTrack(nextTrack.audioUrl);
  }

  const shouldEnableFx = track.slug === "blast-off" && ratio >= 0.5;
  if (shouldEnableFx && !state.blastOffFxActive) {
    state.blastOffFxActive = true;
    if (!state.blastOffFxNotified) {
      state.blastOffFxNotified = true;
      showToast("50% of Blast Off — window condensation & parallax active");
    }
  } else if (!shouldEnableFx && state.blastOffFxActive) {
    state.blastOffFxActive = false;
    state.pointerX = 0;
    state.pointerY = 0;
  }
}

const audioEngine = new LofiAudioEngine({
  state,
  onDuration: (duration) => {
    const track = EP_TRACKS[state.currentTrackIndex];
    track.durationSec = Math.round(duration);
    el.durationEl.textContent = formatTime(track.durationSec);
  },
  onProgress: (currentSec, duration) => {
    const track = EP_TRACKS[state.currentTrackIndex];
    const total = Number.isFinite(duration) && duration > 0 ? duration : track.durationSec;
    state.progressSec = currentSec;
    el.currentTimeEl.textContent = formatTime(currentSec);
    el.progressSlider.value = total ? (currentSec / total) * 100 : 0;
    syncTrackProgressEffects(track, currentSec, total, true);
    syncMediaPosition(currentSec, total);
  },
  onEnded: () => {
    stampStop(EP_TRACKS[state.currentTrackIndex]);
    advanceTrack();
  },
  onModeChange: (label) => {
    el.audioModeLabel.textContent = label;
  },
  onTagPlayChange: (playing) => {
    el.str8buttahTagBtn?.classList.toggle("is-playing", playing);
  }
});

const cityRenderer = new CityCanvasRenderer({
  canvas: el.cityCanvas,
  orbEl: el.visualizerOrb,
  windowPhotoEl: el.windowPhoto,
  strapLeftEl: el.strapLeft,
  strapRightEl: el.strapRight,
  audioEngine,
  tracks: EP_TRACKS,
  state
});

function syncDocumentTitle() {
  if (state.prelaunchOpen) {
    document.title = `BOARDING SOON — ${EP_META.title} // ${EP_META.artist}`;
    return;
  }
  const track = EP_TRACKS[state.currentTrackIndex];
  const playPrefix = state.isPlaying ? "\u25b6 " : "";
  document.title = `${playPrefix}${track.stopNumber}. ${track.title} — ${EP_META.title} // ${EP_META.artist}`;
}

function resolveAssetUrl(relUrl) {
  try {
    return new URL(relUrl, window.location.href).href;
  } catch {
    return relUrl;
  }
}

function syncMediaPosition(positionSec, durationSec) {
  if (!("mediaSession" in navigator) || typeof navigator.mediaSession.setPositionState !== "function") return;
  const dur = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
  if (!dur) return;
  const pos = Math.max(0, Math.min(dur, Number.isFinite(positionSec) ? positionSec : 0));
  try {
    navigator.mediaSession.setPositionState({ duration: dur, playbackRate: 1, position: pos });
  } catch {
    // Ignore invalid position updates on older platforms
  }
}

function syncMediaSession() {
  if (!("mediaSession" in navigator) || typeof MediaMetadata !== "function") return;
  const track = EP_TRACKS[state.currentTrackIndex];
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${track.stopNumber}. ${track.title}`,
      artist: `${EP_META.artist} (Prod. ${EP_META.producer})`,
      album: EP_META.title,
      artwork: [
        { src: resolveAssetUrl(EP_META.coverFrontUrl), sizes: "800x800", type: "image/jpeg" },
        { src: resolveAssetUrl("./assets/images/apple-touch-icon.png"), sizes: "180x180", type: "image/png" },
        { src: resolveAssetUrl("./assets/images/favicon-32.png"), sizes: "32x32", type: "image/png" }
      ]
    });
    navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
    syncMediaPosition(state.progressSec, track.durationSec);
  } catch {
    // Ignore unsupported MediaSession metadata errors
  }
}

function bindMediaSessionHandlers() {
  if (!("mediaSession" in navigator)) return;
  const seekBy = (delta) => {
    const track = EP_TRACKS[state.currentTrackIndex];
    const target = Math.max(0, Math.min(track.durationSec, state.progressSec + delta));
    state.progressSec = target;
    el.currentTimeEl.textContent = formatTime(target);
    el.progressSlider.value = track.durationSec ? (target / track.durationSec) * 100 : 0;
    syncTrackProgressEffects(track, target, track.durationSec, false);
    audioEngine.seek(target);
    syncMediaPosition(target, track.durationSec);
  };

  const handlers = {
    play: () => setPlayingState(true),
    pause: () => setPlayingState(false),
    previoustrack: () => {
      if (state.progressSec > 4) seekBy(-state.progressSec);
      else selectStop(state.currentTrackIndex - 1, state.isPlaying, { playChime: true });
    },
    nexttrack: () => selectStop(state.currentTrackIndex + 1, state.isPlaying, { playChime: true }),
    seekbackward: (details) => seekBy(-(details?.seekOffset || 10)),
    seekforward: (details) => seekBy(details?.seekOffset || 10),
    seekto: (details) => {
      if (typeof details?.seekTime === "number") seekBy(details.seekTime - state.progressSec);
    }
  };

  Object.entries(handlers).forEach(([action, handler]) => {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      // Action unsupported by this browser
    }
  });
}

function syncLoopUI() {
  if (!el.loopModeBtn) return;
  const modeLabels = {
    off: "Loop: Off (Off / EP / 1)",
    all: "Loop: Full 5-Stop EP",
    one: "Loop: Repeat Current Stop"
  };
  el.loopModeBtn.classList.toggle("is-active", state.loopMode !== "off");
  el.loopModeBtn.setAttribute("aria-pressed", String(state.loopMode !== "off"));
  el.loopModeBtn.setAttribute("aria-label", modeLabels[state.loopMode]);
  el.loopModeBtn.setAttribute("data-tooltip", modeLabels[state.loopMode]);
  el.loopOneBadge?.classList.toggle("hidden", state.loopMode !== "one");
}

function cycleLoopMode() {
  const order = ["off", "all", "one"];
  state.loopMode = order[(order.indexOf(state.loopMode) + 1) % order.length];
  syncLoopUI();
  const notices = {
    off: "Repeat OFF",
    all: "Looping full 5-stop EP",
    one: "Repeating current stop"
  };
  showToast(notices[state.loopMode]);
  trackEvent("loop_mode_change", { mode: state.loopMode });
}

let sleepInterval = null;
let sleepFadeStarted = false;

function syncSleepUI() {
  el.sleepPillBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.sleep === state.sleepMode);
  });

  if (state.sleepMode === "off") {
    el.sleepCountdownPill?.classList.add("hidden");
    if (el.sleepStatusLabel) {
      el.sleepStatusLabel.textContent = "OFF";
      el.sleepStatusLabel.classList.remove("is-running");
    }
    return;
  }

  if (state.sleepMode === "end") {
    if (el.sleepCountdownPill) {
      el.sleepCountdownPill.textContent = "SLEEP: END OF EP";
      el.sleepCountdownPill.classList.remove("hidden");
    }
    if (el.sleepStatusLabel) {
      el.sleepStatusLabel.textContent = "STOPS AFTER STOP 05";
      el.sleepStatusLabel.classList.add("is-running");
    }
    return;
  }

  const remainingSec = Math.max(0, Math.ceil((state.sleepEndAt - Date.now()) / 1000));
  const label = formatTime(remainingSec);
  if (el.sleepCountdownPill) {
    el.sleepCountdownPill.textContent = `SLEEP ${label}`;
    el.sleepCountdownPill.classList.remove("hidden");
  }
  if (el.sleepStatusLabel) {
    el.sleepStatusLabel.textContent = `${label} LEFT`;
    el.sleepStatusLabel.classList.add("is-running");
  }
}

function finishSleepTimer(toastMsg) {
  clearInterval(sleepInterval);
  sleepInterval = null;
  sleepFadeStarted = false;
  state.sleepMode = "off";
  state.sleepEndAt = null;
  setPlayingState(false);
  audioEngine.suspendAll();
  syncSleepUI();
  showToast(toastMsg);
}

function setSleepTimer(mode) {
  clearInterval(sleepInterval);
  sleepInterval = null;
  sleepFadeStarted = false;
  state.sleepMode = mode;

  if (mode === "off") {
    state.sleepEndAt = null;
    audioEngine.restoreMasterVolume();
    syncSleepUI();
    showToast("Sleep timer cancelled");
    return;
  }

  if (mode === "end") {
    state.sleepEndAt = null;
    syncSleepUI();
    showToast("Sleep timer set: Stops after Track 05");
    trackEvent("sleep_timer_set", { mode });
    return;
  }

  const mins = parseInt(mode, 10);
  state.sleepEndAt = Date.now() + mins * 60 * 1000;
  syncSleepUI();
  showToast(`Sleep timer set for ${mins} minutes`);
  trackEvent("sleep_timer_set", { mode });

  sleepInterval = setInterval(() => {
    const remainingMs = state.sleepEndAt - Date.now();
    if (remainingMs <= 3000 && !sleepFadeStarted) {
      sleepFadeStarted = true;
      audioEngine.fadeOutMaster(Math.max(0.5, remainingMs / 1000));
    }
    if (remainingMs <= 0) {
      finishSleepTimer("Sleep timer finished — goodnight");
      return;
    }
    syncSleepUI();
  }, 1000);
}

function loadCanvasImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

async function exportStampedPass() {
  const W = 840;
  const H = 1050;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const stampedCount = EP_TRACKS.filter((t) => state.stampedStops.has(t.stopNumber)).length;
  const allStamped = stampedCount === EP_TRACKS.length;
  const [coverImg, sealImg] = await Promise.all([
    loadCanvasImage(EP_META.coverFrontUrl),
    loadCanvasImage(EP_META.sealUrl)
  ]);

  // Outer midnight background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#10131c");
  bgGrad.addColorStop(1, "#090a0f");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Cream Transit Card
  const pad = 42;
  const cw = W - pad * 2;
  const ch = H - pad * 2;
  drawRoundedRect(ctx, pad, pad, cw, ch, 24);
  ctx.fillStyle = "#f4efe6";
  ctx.fill();
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dark stub header
  ctx.save();
  drawRoundedRect(ctx, pad, pad, cw, ch, 24);
  ctx.clip();
  ctx.fillStyle = "#181a20";
  ctx.fillRect(pad, pad, cw, 118);
  ctx.strokeStyle = "#78716c";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(pad, pad + 118);
  ctx.lineTo(pad + cw, pad + 118);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 13px monospace";
  ctx.fillText("OFFICIAL VITALS TRANSIT PASS", pad + 32, pad + 44);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "800 30px sans-serif";
  ctx.fillText(`${EP_META.artist} — ${EP_META.title}`, pad + 32, pad + 84);
  ctx.textAlign = "right";
  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 14px monospace";
  ctx.fillText(EP_META.lineCode, pad + cw - 32, pad + 54);
  ctx.fillStyle = "#a8a29e";
  ctx.font = "700 12px monospace";
  ctx.fillText(`${stampedCount} / ${EP_TRACKS.length} STAMPED`, pad + cw - 32, pad + 80);
  ctx.textAlign = "left";

  // Cover thumbnail + Track / Credits box
  const innerX = pad + 32;
  const innerW = cw - 64;
  if (coverImg) {
    ctx.save();
    drawRoundedRect(ctx, innerX, pad + 148, 250, 250, 14);
    ctx.clip();
    ctx.drawImage(coverImg, innerX, pad + 148, 250, 250);
    ctx.restore();
  }

  const infoX = innerX + 276;
  const infoW = innerW - 276;
  drawRoundedRect(ctx, infoX, pad + 148, infoW, 250, 16);
  ctx.fillStyle = "#ebe4d6";
  ctx.fill();
  ctx.strokeStyle = "#171717";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, infoX + 20, pad + 170, 128, 28, 6);
  ctx.fillStyle = allStamped ? "#059669" : "#171717";
  ctx.fill();
  ctx.fillStyle = "#f4efe6";
  ctx.font = "700 12px monospace";
  ctx.fillText(allStamped ? "PASS COMPLETE" : "ACTIVE PASS", infoX + 34, pad + 188);

  ctx.fillStyle = "#171717";
  ctx.font = "800 26px sans-serif";
  ctx.fillText(EP_META.subtitle, infoX + 20, pad + 236, infoW - 40);
  ctx.fillStyle = "#404040";
  ctx.font = "700 13px monospace";
  ctx.fillText(`PROD: ${EP_META.producer}`, infoX + 20, pad + 274);
  ctx.fillText(`LABEL: ${EP_META.label}`, infoX + 20, pad + 298);
  ctx.fillText(`ROUTE: 19:45 DUSK → 04:10 DAWN`, infoX + 20, pad + 322);
  ctx.fillStyle = allStamped ? "#065f46" : "#57534e";
  ctx.font = "700 13px monospace";
  ctx.fillText(allStamped ? "✓ COLLECTOR'S ZINE UNLOCKED" : "STAMP ALL 5 STOPS AT 75%+", infoX + 20, pad + 366);

  // 5-Stop Stamp Grid Box
  const stampBoxY = pad + 426;
  drawRoundedRect(ctx, innerX, stampBoxY, innerW, 388, 18);
  ctx.fillStyle = "#ebe4d6";
  ctx.fill();
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#525252";
  ctx.font = "700 13px monospace";
  ctx.fillText("TRANSIT PASS STAMPS", innerX + 22, stampBoxY + 34);
  ctx.textAlign = "right";
  ctx.fillStyle = "#171717";
  ctx.fillText(`${stampedCount} OF ${EP_TRACKS.length} COLLECTED`, innerX + innerW - 22, stampBoxY + 34);
  ctx.textAlign = "left";

  const chipGap = 12;
  const chipW = (innerW - 44 - chipGap * 4) / 5;
  EP_TRACKS.forEach((track, i) => {
    const cx = innerX + 22 + i * (chipW + chipGap);
    const cy = stampBoxY + 56;
    const stamped = state.stampedStops.has(track.stopNumber);
    drawRoundedRect(ctx, cx, cy, chipW, 134, 12);
    ctx.fillStyle = stamped ? "#d1fae5" : "rgba(255,255,255,0.55)";
    ctx.fill();
    ctx.strokeStyle = stamped ? "#059669" : "#a8a29e";
    ctx.lineWidth = 2;
    if (!stamped) ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = "center";
    ctx.fillStyle = stamped ? "#065f46" : "#78716c";
    ctx.font = "700 22px monospace";
    ctx.fillText(stamped ? `${track.stopNumber} ✓` : track.stopNumber, cx + chipW / 2, cy + 56);
    ctx.font = "700 12px sans-serif";
    ctx.fillText(track.shortName, cx + chipW / 2, cy + 88, chipW - 10);
    ctx.font = "700 10px monospace";
    ctx.fillText(track.timeOfNight, cx + chipW / 2, cy + 110, chipW - 10);
  });
  ctx.textAlign = "left";

  // Summary strip inside stamp box
  drawRoundedRect(ctx, innerX + 22, stampBoxY + 216, innerW - 44, 146, 12);
  ctx.fillStyle = "#181a20";
  ctx.fill();
  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 12px monospace";
  ctx.fillText(allStamped ? "ALL 5 STOPS COMPLETE // LINE 05 PASSPORT" : "RIDE THE FULL 5-STOP LINE", innerX + 42, stampBoxY + 250);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "600 16px sans-serif";
  ctx.fillText(
    allStamped
      ? "Thank you for riding VITALS from Dusk to Dawn with Phlow & Teck-Zilla."
      : "Listen past 75% on every stop to stamp your pass & unlock the Digital Zine.",
    innerX + 42,
    stampBoxY + 286,
    innerW - 84
  );
  ctx.fillStyle = "#a8a29e";
  ctx.font = "700 12px monospace";
  ctx.fillText("TAG @PHLOW & @TECKZILLA WHEN SHARING YOUR PASS", innerX + 42, stampBoxY + 332);

  // Ticket footer bar
  ctx.fillStyle = "#ebe4d6";
  ctx.fillRect(pad, pad + ch - 76, cw, 76);
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, pad + ch - 76);
  ctx.lineTo(pad + cw, pad + ch - 76);
  ctx.stroke();

  ctx.fillStyle = "#404040";
  ctx.font = "700 13px monospace";
  ctx.fillText(EP_META.passSerial, pad + 32, pad + ch - 32);

  if (sealImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(pad + cw - 134, pad + ch - 38, 20, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sealImg, pad + cw - 154, pad + ch - 58, 40, 40);
    ctx.restore();
  }

  const barWidths = [3, 2, 5, 2, 4, 6, 2, 3, 5, 2, 4, 2, 5];
  let bx = pad + cw - 98;
  ctx.fillStyle = "#171717";
  for (const bw of barWidths) {
    ctx.fillRect(bx, pad + ch - 52, bw, 28);
    bx += bw + 3;
  }
  ctx.restore();

  const fileName = `vitals-transit-pass-${stampedCount}of${EP_TRACKS.length}.png`;
  const triggerDownload = (href, revokeLater = false) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (revokeLater) setTimeout(() => URL.revokeObjectURL(href), 1500);
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) return triggerDownload(canvas.toDataURL("image/png"));
      triggerDownload(URL.createObjectURL(blob), true);
    }, "image/png");
  } else {
    triggerDownload(canvas.toDataURL("image/png"));
  }

  trackEvent("export_stamped_pass", { stamped: stampedCount });
  showToast(`Saved Transit Pass (${stampedCount}/${EP_TRACKS.length} stamped)`);
}

function getActiveModalContainer() {
  if (state.prelaunchOpen) return el.prelaunchOverlay;
  if (state.zineModalOpen) return el.zineModal;
  if (state.streamModalOpen) return el.streamModal;
  if (state.ticketOpen) return el.ticketDrawer;
  return null;
}

function handleModalFocusTrap(e) {
  const container = getActiveModalContainer();
  if (!container) return false;

  const focusable = Array.from(
    container.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
  ).filter((node) => node.offsetParent !== null);

  if (focusable.length === 0) return false;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
    e.preventDefault();
    last.focus();
    return true;
  }
  if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
    e.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

function hydrateMeta() {
  document.title = EP_META.pageTitle || `${EP_META.title} // ${EP_TRACKS.length}-Stop Transit Experience`;
  el.epTitle.textContent = EP_META.title;
  el.epTrackCount.textContent = `${EP_TRACKS.length} TRACKS`;
  el.epByline.innerHTML = `${EP_META.artist} &bull; <span class="brand-sub-muted">${EP_META.subtitle}</span>`;
  el.ticketCredits.innerHTML = `<strong>PROD:</strong> ${EP_META.producer} &bull; <strong>LABEL:</strong> ${EP_META.label}`;
  el.ticketSerial.textContent = EP_META.passSerial;

  if (EP_META.logoUrl) {
    el.logoImg.src = EP_META.logoUrl;
    el.logoImg.alt = `${EP_META.title} artwork`;
  }
  if (EP_META.sealUrl) {
    el.sealImg.src = EP_META.sealUrl;
    if (el.sillSealImg) el.sillSealImg.src = EP_META.sealUrl;
  }
  if (EP_META.coverFrontUrl) {
    el.sleeveImg.src = EP_META.coverFrontUrl;
    el.streamModalArt.src = EP_META.coverFrontUrl;
    el.streamModalArt.alt = `${EP_META.title} cover artwork`;
  }

  el.streamModalTitle.textContent = EP_META.title;
  el.streamModalSub.textContent = `${EP_META.artist} • ${EP_META.subtitle}`;

  const linkMap = [
    [el.linkSpotify, EP_META.links.spotify, "Spotify"],
    [el.linkApple, EP_META.links.apple, "Apple Music"],
    [el.linkBandcamp, EP_META.links.bandcamp, "Bandcamp"],
    [el.modalLinkSpotify, EP_META.links.spotify, "Spotify"],
    [el.modalLinkApple, EP_META.links.apple, "Apple Music"],
    [el.modalLinkBandcamp, EP_META.links.bandcamp, "Bandcamp"]
  ];

  linkMap.forEach(([anchor, url, name]) => {
    if (url) {
      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.removeAttribute("aria-disabled");
    } else {
      anchor.setAttribute("aria-disabled", "true");
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        showToast(`${name} link dropping 15th March 2027`);
      });
    }
  });
}

function renderTransitStops() {
  el.stopsContainer.innerHTML = "";
  EP_TRACKS.forEach((track, idx) => {
    const isActive = idx === state.currentTrackIndex;
    const isPast = idx < state.currentTrackIndex;
    const isStamped = state.stampedStops.has(track.stopNumber);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `stop-btn${isActive ? " is-active" : ""}${isPast ? " is-past" : ""}${isStamped ? " is-stamped" : ""}`;
    btn.addEventListener("click", () => selectStop(idx, true, { playChime: true }));

    btn.innerHTML = `
      <span class="stop-btn-num">${track.stopNumber}</span>
      <span class="stop-btn-dot"></span>
      <span class="stop-btn-label">${track.shortName}</span>
    `;
    el.stopsContainer.appendChild(btn);
  });

  const denom = Math.max(1, EP_TRACKS.length - 1);
  const pct = (state.currentTrackIndex / denom) * 100;
  el.routeProgressLine.style.width = `${pct}%`;
}

function updateBackdropPhoto(track) {
  if (track.bgImageUrl) {
    if (el.windowPhoto.getAttribute("src") !== track.bgImageUrl) {
      el.windowPhoto.src = track.bgImageUrl;
    }
    el.windowPhoto.classList.add("is-visible");
  } else {
    el.windowPhoto.classList.remove("is-visible");
  }
}

function renderLyricsSheet(track) {
  const stanzas = track.lyrics.split(/\n\n+/);
  const times = track.stanzaTimes || [];
  el.ticketLyrics.innerHTML = "";

  stanzas.forEach((stanzaText, idx) => {
    const startSec = times[idx] ?? 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lyric-stanza";
    btn.dataset.time = String(startSec);
    btn.title = `Jump to ${formatTime(startSec)}`;

    const timeTag = document.createElement("span");
    timeTag.className = "lyric-time-tag";
    timeTag.textContent = formatTime(startSec);

    const body = document.createElement("div");
    body.textContent = stanzaText;

    btn.appendChild(timeTag);
    btn.appendChild(body);
    btn.addEventListener("click", () => {
      state.progressSec = startSec;
      el.currentTimeEl.textContent = formatTime(startSec);
      el.progressSlider.value = track.durationSec ? (startSec / track.durationSec) * 100 : 0;
      syncTrackProgressEffects(track, startSec, track.durationSec, false);
      if (!state.isPlaying) setPlayingState(true);
      audioEngine.seek(startSec);
    });
    el.ticketLyrics.appendChild(btn);
  });

  syncActiveStanza(state.progressSec);
}

function syncActiveStanza(currentSec) {
  const buttons = el.ticketLyrics.querySelectorAll(".lyric-stanza");
  if (buttons.length === 0) return;
  let activeIndex = 0;
  buttons.forEach((btn, idx) => {
    const t = parseFloat(btn.dataset.time || "0");
    if (currentSec >= t) activeIndex = idx;
  });
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("is-current", idx === activeIndex);
  });
}

function getLedMessages(track) {
  const defaultMsg = `${EP_META.lineCode} // STOP ${track.stopNumber}: ${track.title.toUpperCase()} — ${track.timeOfNight}`;
  return [defaultMsg, ...(track.ledTrivia || [])];
}

function renderLedBanner() {
  const track = EP_TRACKS[state.currentTrackIndex];
  const messages = getLedMessages(track);
  const idx = state.ledTriviaIndex % messages.length;
  el.ledBannerText.textContent = messages[idx];
}

function updateTrackUI() {
  const track = EP_TRACKS[state.currentTrackIndex];
  const totalStops = String(EP_TRACKS.length).padStart(2, "0");

  el.stopBadge.textContent = `STOP ${track.stopNumber} / ${totalStops}`;
  el.stopTimeBadge.textContent = track.timeOfNight;
  el.trackTitle.textContent = track.title;
  el.trackSubtitle.textContent = track.subtitle;
  syncDocumentTitle();

  state.ledTriviaIndex = 0;
  renderLedBanner();

  el.ticketStopCode.textContent = `STOP ${track.stopNumber}`;
  el.ticketTrackTitle.textContent = track.title;
  el.ticketBpm.textContent = `${track.bpm} BPM`;
  el.ticketTime.textContent = track.timeOfNight;
  el.ticketStory.textContent = track.story;
  el.ticketProdNote.textContent = track.productionNote || "";
  setLinerFlipped(false);
  renderLyricsSheet(track);
  syncTrackProgressEffects(track, state.progressSec, track.durationSec, false);

  el.durationEl.textContent = formatTime(track.durationSec);
  el.currentTimeEl.textContent = formatTime(state.progressSec);
  el.progressSlider.value = track.durationSec ? (state.progressSec / track.durationSec) * 100 : 0;

  updateBackdropPhoto(track);
  renderTransitStops();
  renderPassport();
  syncMediaSession();
}

function setPlayingState(playing) {
  state.isPlaying = playing;
  const track = EP_TRACKS[state.currentTrackIndex];

  if (playing) {
    el.playIcon.classList.add("hidden");
    el.pauseIcon.classList.remove("hidden");
    el.strapLeft.classList.replace("animate-strap", "animate-strap-fast");
    el.strapRight.classList.replace("animate-strap", "animate-strap-fast");
    audioEngine.startTrack(track);
  } else {
    el.playIcon.classList.remove("hidden");
    el.pauseIcon.classList.add("hidden");
    el.strapLeft.classList.replace("animate-strap-fast", "animate-strap");
    el.strapRight.classList.replace("animate-strap-fast", "animate-strap");
    audioEngine.stop();
  }
  syncDocumentTitle();
  syncMediaSession();
}

function selectStop(index, autoPlay = true, { updateHash = true, playChime = false } = {}) {
  state.currentTrackIndex = (index + EP_TRACKS.length) % EP_TRACKS.length;
  state.progressSec = 0;

  if (updateHash) {
    history.replaceState(null, "", `#stop=${state.currentTrackIndex + 1}`);
  }

  if (playChime) {
    audioEngine.playTransitChime();
    const activeTrack = EP_TRACKS[state.currentTrackIndex];
    trackEvent("select_stop", { stop: activeTrack.stopNumber, title: activeTrack.title });
  }

  updateTrackUI();

  if (autoPlay) {
    setPlayingState(true);
  } else if (state.isPlaying) {
    audioEngine.startTrack(EP_TRACKS[state.currentTrackIndex]);
  } else {
    audioEngine.loadedUrl = "";
  }
}

function advanceTrack() {
  if (state.sleepMode === "end" && state.currentTrackIndex === EP_TRACKS.length - 1) {
    finishSleepTimer("End of EP reached — goodnight");
    return;
  }
  if (state.loopMode === "one") {
    state.progressSec = 0;
    updateTrackUI();
    setPlayingState(true);
    audioEngine.seek(0);
    return;
  }
  if (state.currentTrackIndex < EP_TRACKS.length - 1) {
    selectStop(state.currentTrackIndex + 1, true);
  } else if (state.loopMode === "all") {
    selectStop(0, true);
  } else {
    selectStop(0, false);
    setPlayingState(false);
  }
}

// Fallback 1-second timer only used when running procedural synth (no audioUrl)
setInterval(() => {
  if (!state.isPlaying) return;
  const track = EP_TRACKS[state.currentTrackIndex];
  if (track.audioUrl?.trim()) return;

  state.progressSec += 1;
  syncTrackProgressEffects(track, state.progressSec, track.durationSec, true);

  if (state.progressSec >= track.durationSec) {
    advanceTrack();
    return;
  }
  el.currentTimeEl.textContent = formatTime(state.progressSec);
  el.progressSlider.value = (state.progressSec / track.durationSec) * 100;
}, 1000);

function setLinerFlipped(flipped) {
  state.linerFlipped = flipped;
  el.linerFlipCard.classList.toggle("is-flipped", flipped);
  el.linerFlipCard.setAttribute("aria-pressed", String(flipped));
  el.linerFlipTrigger.textContent = flipped ? "Phlow's Note \u21bb" : "Teck-Zilla's Note \u21bb";
}

function openTicketDrawer() {
  state.ticketOpen = true;
  trackEvent("open_pass", { stop: EP_TRACKS[state.currentTrackIndex].stopNumber });
  el.ticketBackdrop.classList.remove("hidden");
  requestAnimationFrame(() => {
    el.ticketBackdrop.classList.add("is-open");
    el.ticketDrawer.classList.add("is-open");
    el.closeTicketBtn.focus({ preventScroll: true });
  });
  el.ticketDrawer.setAttribute("aria-hidden", "false");
}

function closeTicketDrawer() {
  state.ticketOpen = false;
  el.ticketBackdrop.classList.remove("is-open");
  el.ticketDrawer.classList.remove("is-open");
  el.ticketDrawer.setAttribute("aria-hidden", "true");
  el.openTicketBtn.focus({ preventScroll: true });
  setTimeout(() => {
    if (!state.ticketOpen) el.ticketBackdrop.classList.add("hidden");
  }, 300);
}

function setModalOpen(stateKey, backdrop, dialog, open, triggerBtn = null, closeBtn = null) {
  state[stateKey] = open;
  if (triggerBtn) triggerBtn.setAttribute("aria-expanded", String(open));

  if (open) {
    backdrop.classList.remove("hidden");
    dialog.classList.remove("hidden");
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      dialog.classList.add("is-open");
      closeBtn?.focus({ preventScroll: true });
    });
    dialog.setAttribute("aria-hidden", "false");
    return;
  }

  backdrop.classList.remove("is-open");
  dialog.classList.remove("is-open");
  dialog.setAttribute("aria-hidden", "true");
  triggerBtn?.focus({ preventScroll: true });
  setTimeout(() => {
    if (!state[stateKey]) {
      backdrop.classList.add("hidden");
      dialog.classList.add("hidden");
    }
  }, 220);
}

function syncDiscoveryHints() {
  el.titleHintBadge?.classList.toggle("hidden", state.dismissedHints.has("title"));
  el.sealHintBadge?.classList.toggle("hidden", state.dismissedHints.has("seal"));
}

function dismissHint(hintKey, badgeEl) {
  if (state.dismissedHints.has(hintKey)) return;
  state.dismissedHints.add(hintKey);
  saveStoredSet(HINT_STORAGE_KEY, state.dismissedHints);
  if (!badgeEl) return;
  badgeEl.classList.add("is-dismissed");
  setTimeout(() => badgeEl.classList.add("hidden"), 260);
}

const openStreamModal = () => {
  dismissHint("title", el.titleHintBadge);
  trackEvent("open_stream_modal");
  setModalOpen("streamModalOpen", el.streamModalBackdrop, el.streamModal, true, el.openStreamModalBtn, el.closeStreamModalBtn);
};
const closeStreamModal = () =>
  setModalOpen("streamModalOpen", el.streamModalBackdrop, el.streamModal, false, el.openStreamModalBtn, el.closeStreamModalBtn);

function renderZinePage(direction = 0) {
  const pages = EP_META.zinePages || [];
  if (pages.length === 0) return;

  const idx = Math.max(0, Math.min(pages.length - 1, state.zinePageIndex));
  state.zinePageIndex = idx;
  const page = pages[idx];

  el.zinePageCounter.textContent = `${idx + 1} / ${pages.length}`;
  el.zinePageTag.textContent = page.tag;
  el.zinePageTitle.textContent = page.title;
  el.zinePageAnnotation.textContent = page.annotation;
  el.zinePageImg.src = page.imageUrl;
  el.zinePageImg.alt = `${page.tag}: ${page.title}`;

  el.zinePrevBtn.disabled = idx === 0;
  el.zineNextBtn.disabled = idx === pages.length - 1;
  el.zineTapPrev.disabled = idx === 0;
  el.zineTapNext.disabled = idx === pages.length - 1;

  el.zineDots.innerHTML = "";
  pages.forEach((p, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `zine-dot-btn${i === idx ? " is-active" : ""}`;
    dot.title = `${p.tag}: ${p.title}`;
    dot.setAttribute("aria-label", `Go to zine page ${i + 1}`);
    dot.addEventListener("click", () => goToZinePage(i));
    el.zineDots.appendChild(dot);
  });

  if (direction !== 0) {
    el.zinePageCard.classList.remove("is-flip-next", "is-flip-prev");
    void el.zinePageCard.offsetWidth;
    el.zinePageCard.classList.add(direction > 0 ? "is-flip-next" : "is-flip-prev");
  }

  // Lightly preload adjacent page image while reader is open
  const nextPage = pages[idx + 1];
  if (nextPage?.imageUrl) {
    const img = new Image();
    img.src = nextPage.imageUrl;
  }
}

function goToZinePage(targetIndex) {
  const pages = EP_META.zinePages || [];
  if (targetIndex < 0 || targetIndex >= pages.length || targetIndex === state.zinePageIndex) return;
  const direction = targetIndex > state.zinePageIndex ? 1 : -1;
  state.zinePageIndex = targetIndex;
  renderZinePage(direction);
}

function openZineModal() {
  state.zinePageIndex = 0;
  renderZinePage(0);
  trackEvent("open_zine");
  setModalOpen("zineModalOpen", el.zineModalBackdrop, el.zineModal, true, el.bonusVaultBox, el.closeZineModalBtn);
}

function closeZineModal() {
  setModalOpen("zineModalOpen", el.zineModalBackdrop, el.zineModal, false, el.bonusVaultBox, el.closeZineModalBtn);
}

function syncVolumeUI(val) {
  const isMuted = val <= 0.001;
  el.volumeSlider.value = String(val);
  el.volumeOnIcon.classList.toggle("hidden", isMuted);
  el.volumeMutedIcon.classList.toggle("hidden", !isMuted);
  el.muteToggleBtn.setAttribute("aria-pressed", String(isMuted));
}

function setCinemaMode(enabled) {
  state.cinemaMode = enabled;
  document.body.classList.toggle("is-cinema-mode", enabled);
  el.cinemaToggleBtn.setAttribute("aria-pressed", String(enabled));
  if (enabled) {
    el.exitCinemaBtn.focus({ preventScroll: true });
  } else {
    el.cinemaToggleBtn.focus({ preventScroll: true });
  }
}

function syncRainUI() {
  const on = state.rainEnabled;
  el.rainToggle.setAttribute("aria-pressed", String(on));
  el.rainToggle.classList.toggle("is-rain-on", on);
  el.rainStatusDot.classList.toggle("is-rain-on", on);

  if (el.prelaunchRainBtn) {
    el.prelaunchRainBtn.setAttribute("aria-pressed", String(on));
    el.prelaunchRainBtn.classList.toggle("is-active", on);
    el.prelaunchRainDot.classList.toggle("is-rain-on", on);
    el.prelaunchRainLabel.textContent = on ? "Station Rain Active" : "Listen to Station Rain";
  }
}

function syncVinylUI() {
  const on = state.vinylEnabled;
  el.vinylToggle.setAttribute("aria-pressed", String(on));
  el.vinylToggle.classList.toggle("is-vinyl-on", on);
  el.vinylStatusDot.classList.toggle("is-vinyl-on", on);
}

let prelaunchInterval = null;
let teaserTimeout = null;
const teaserAudio = new Audio();
teaserAudio.preload = "none";
teaserAudio.addEventListener("ended", stopPrelaunchTeaser);

function stopPrelaunchTeaser() {
  clearTimeout(teaserTimeout);
  teaserTimeout = null;
  if (!teaserAudio.paused) teaserAudio.pause();
  teaserAudio.currentTime = 0;
  if (el.prelaunchTeaserBtn) {
    el.prelaunchTeaserBtn.classList.remove("is-active");
    el.prelaunchTeaserBtn.setAttribute("aria-pressed", "false");
    el.prelaunchTeaserLabel.textContent = "Play 15s Teaser";
  }
}

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [days, hours, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

function dismissPrelaunchModal() {
  if (!state.prelaunchOpen) return;
  clearInterval(prelaunchInterval);
  prelaunchInterval = null;
  stopPrelaunchTeaser();

  state.prelaunchOpen = false;
  syncDocumentTitle();
  el.prelaunchOverlay.classList.add("is-fading-out");
  el.prelaunchOverlay.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    el.prelaunchOverlay.classList.add("hidden");
  }, 720);
}

function initPrelaunchModal() {
  const cfg = EP_META.prelaunch;
  const previewMode = new URLSearchParams(window.location.search).get("preview") === "prelaunch";
  if ((!cfg?.enabled && !previewMode) || !el.prelaunchOverlay) return;

  const parsedLaunch = cfg?.launchDateIso ? Date.parse(cfg.launchDateIso) : NaN;
  const targetMs = Number.isFinite(parsedLaunch)
    ? parsedLaunch
    : Date.now() + (cfg?.testSeconds ?? 10) * 1000;

  if (targetMs <= Date.now()) return;

  state.prelaunchOpen = true;
  syncDocumentTitle();
  el.prelaunchOverlay.classList.remove("hidden", "is-fading-out");
  el.prelaunchOverlay.setAttribute("aria-hidden", "false");

  const updateClock = () => {
    const remaining = targetMs - Date.now();
    if (remaining <= 0) {
      el.prelaunchTimer.textContent = "00:00:00:00";
      dismissPrelaunchModal();
      return;
    }
    el.prelaunchTimer.textContent = formatCountdown(remaining);
  };

  updateClock();
  prelaunchInterval = setInterval(updateClock, 250);
}

function bindEvents() {
  el.playPauseBtn.addEventListener("click", () => setPlayingState(!state.isPlaying));

  el.prevBtn.addEventListener("click", () => {
    if (state.progressSec > 4) {
      state.progressSec = 0;
      audioEngine.seek(0);
      updateTrackUI();
    } else {
      selectStop(state.currentTrackIndex - 1, state.isPlaying, { playChime: true });
    }
  });

  el.nextBtn.addEventListener("click", () => {
    selectStop(state.currentTrackIndex + 1, state.isPlaying, { playChime: true });
  });

  el.loopModeBtn?.addEventListener("click", cycleLoopMode);

  el.savePassBtn?.addEventListener("click", exportStampedPass);

  el.sleepPillBtns.forEach((btn) => {
    btn.addEventListener("click", () => setSleepTimer(btn.dataset.sleep || "off"));
  });

  el.progressSlider.addEventListener("input", (e) => {
    const track = EP_TRACKS[state.currentTrackIndex];
    const targetSec = Math.floor((e.target.value / 100) * track.durationSec);
    state.progressSec = targetSec;
    el.currentTimeEl.textContent = formatTime(targetSec);
    syncTrackProgressEffects(track, targetSec, track.durationSec, false);
    audioEngine.seek(targetSec);
  });

  el.volumeSlider.addEventListener("input", (e) => {
    state.volume = parseFloat(e.target.value);
    if (state.volume > 0.001) state.lastNonZeroVolume = state.volume;
    syncVolumeUI(state.volume);
    audioEngine.setVolume(state.volume);
  });

  el.muteToggleBtn.addEventListener("click", () => {
    const nextVol = state.volume > 0.001 ? 0 : (state.lastNonZeroVolume || 0.75);
    state.volume = nextVol;
    syncVolumeUI(nextVol);
    audioEngine.setVolume(nextVol);
  });

  el.rainToggle.addEventListener("click", () => {
    audioEngine.init();
    state.rainEnabled = !state.rainEnabled;
    audioEngine.toggleRain(state.rainEnabled);
    syncRainUI();
  });

  el.vinylToggle.addEventListener("click", () => {
    audioEngine.init();
    state.vinylEnabled = !state.vinylEnabled;
    audioEngine.toggleVinyl(state.vinylEnabled);
    syncVinylUI();
  });

  el.prelaunchRainBtn?.addEventListener("click", () => {
    audioEngine.init();
    state.rainEnabled = !state.rainEnabled;
    audioEngine.toggleRain(state.rainEnabled);
    if (state.rainEnabled && !state.vinylEnabled) {
      state.vinylEnabled = true;
      audioEngine.toggleVinyl(true);
      syncVinylUI();
    }
    syncRainUI();
    trackEvent("prelaunch_rain_toggle", { enabled: state.rainEnabled });
  });

  el.prelaunchTeaserBtn?.addEventListener("click", () => {
    if (!teaserAudio.paused) {
      stopPrelaunchTeaser();
      return;
    }
    const teaserSrc = EP_TRACKS[0]?.audioUrl;
    if (!teaserSrc) return;
    if (teaserAudio.getAttribute("src") !== teaserSrc) {
      teaserAudio.src = teaserSrc;
    }
    teaserAudio.currentTime = 0;
    teaserAudio.volume = state.volume;
    teaserAudio.play().then(() => {
      el.prelaunchTeaserBtn.classList.add("is-active");
      el.prelaunchTeaserBtn.setAttribute("aria-pressed", "true");
      el.prelaunchTeaserLabel.textContent = "Stop 15s Teaser";
      clearTimeout(teaserTimeout);
      teaserTimeout = setTimeout(stopPrelaunchTeaser, 15000);
      trackEvent("prelaunch_teaser_play");
    }).catch(() => {});
  });

  el.cabinFilterToggle.addEventListener("click", () => {
    audioEngine.init();
    state.cabinMuffled = !state.cabinMuffled;
    audioEngine.toggleCabinFilter(state.cabinMuffled);
    el.cabinFilterToggle.setAttribute("aria-pressed", String(state.cabinMuffled));
    el.cabinFilterToggle.classList.toggle("is-cabin-on", state.cabinMuffled);
    el.cabinFilterDot.classList.toggle("is-cabin-on", state.cabinMuffled);
    showToast(state.cabinMuffled ? "Cabin Filter ON (muffled train car EQ)" : "Cabin Filter OFF (open window)");
  });

  el.cinemaToggleBtn.addEventListener("click", () => setCinemaMode(!state.cinemaMode));
  el.exitCinemaBtn.addEventListener("click", () => setCinemaMode(false));

  el.openTicketBtn.addEventListener("click", openTicketDrawer);
  el.closeTicketBtn.addEventListener("click", closeTicketDrawer);
  el.ticketBackdrop.addEventListener("click", closeTicketDrawer);

  const toggleLinerFlip = () => setLinerFlipped(!state.linerFlipped);
  el.linerFlipCard.addEventListener("click", toggleLinerFlip);
  el.linerFlipTrigger.addEventListener("click", toggleLinerFlip);

  el.openStreamModalBtn.addEventListener("click", () => {
    if (state.streamModalOpen) closeStreamModal();
    else openStreamModal();
  });
  el.closeStreamModalBtn.addEventListener("click", closeStreamModal);
  el.streamModalBackdrop.addEventListener("click", closeStreamModal);

  el.bonusVaultBox.addEventListener("click", openZineModal);
  el.closeZineModalBtn.addEventListener("click", closeZineModal);
  el.zineModalBackdrop.addEventListener("click", closeZineModal);
  el.zinePrevBtn.addEventListener("click", () => goToZinePage(state.zinePageIndex - 1));
  el.zineNextBtn.addEventListener("click", () => goToZinePage(state.zinePageIndex + 1));
  el.zineTapPrev.addEventListener("click", () => goToZinePage(state.zinePageIndex - 1));
  el.zineTapNext.addEventListener("click", () => goToZinePage(state.zinePageIndex + 1));

  el.str8buttahTagBtn?.addEventListener("click", () => {
    dismissHint("seal", el.sealHintBadge);
    trackEvent("play_producer_tag");
    audioEngine.playRandomTag(EP_META.producerTags);
  });

  el.ledSignBtn?.addEventListener("click", () => {
    const track = EP_TRACKS[state.currentTrackIndex];
    const messages = getLedMessages(track);
    state.ledTriviaIndex = (state.ledTriviaIndex + 1) % messages.length;
    renderLedBanner();
    trackEvent("led_trivia_cycle", { stop: track.stopNumber, index: state.ledTriviaIndex });
  });

  const setActiveSleeveTab = (mode) => {
    const map = {
      front: [el.sleeveFrontBtn, EP_META.coverFrontUrl],
      back: [el.sleeveBackBtn, EP_META.coverBackUrl],
      bonus: [el.sleeveBonusBtn, EP_META.bonusArtUrl]
    };
    const [activeBtn, imgUrl] = map[mode] || map.front;
    if (imgUrl) el.sleeveImg.src = imgUrl;
    [el.sleeveFrontBtn, el.sleeveBackBtn, el.sleeveBonusBtn].forEach((btn) => {
      btn.classList.toggle("is-active", btn === activeBtn);
    });
  };

  el.sleeveFrontBtn.addEventListener("click", () => setActiveSleeveTab("front"));
  el.sleeveBackBtn.addEventListener("click", () => setActiveSleeveTab("back"));
  el.sleeveBonusBtn.addEventListener("click", () => setActiveSleeveTab("bonus"));

  el.shareStopBtn.addEventListener("click", shareCurrentStop);
  el.drawerShareBtn.addEventListener("click", shareCurrentStop);

  el.copyLyricsBtn.addEventListener("click", () => {
    copyText(EP_TRACKS[state.currentTrackIndex].lyrics, "Lyrics copied to clipboard");
  });

  // Pointer parallax & interactive condensation rain wipe (active >= 50% of Blast Off)
  let isWiping = false;
  window.addEventListener("pointerdown", (e) => {
    if (!state.blastOffFxActive) return;
    if (e.target === el.cityCanvas || state.cinemaMode) {
      isWiping = true;
      cityRenderer.wipeFog(e.clientX, e.clientY);
    }
  });
  window.addEventListener("pointerup", () => {
    isWiping = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!state.blastOffFxActive) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    state.pointerX = Math.max(-1, Math.min(1, nx));
    state.pointerY = Math.max(-1, Math.min(1, ny));

    if (isWiping || (e.target === el.cityCanvas && e.buttons === 1)) {
      cityRenderer.wipeFog(e.clientX, e.clientY);
    }
  });
  window.addEventListener("mouseleave", () => {
    isWiping = false;
    state.pointerX = 0;
    state.pointerY = 0;
  });
  window.addEventListener("deviceorientation", (e) => {
    if (!state.blastOffFxActive || e.gamma == null || e.beta == null) return;
    state.pointerX = Math.max(-1, Math.min(1, e.gamma / 30));
    state.pointerY = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  });

  window.addEventListener("hashchange", () => {
    const idx = parseHashTrackIndex();
    if (idx !== null && idx !== state.currentTrackIndex) {
      selectStop(idx, state.isPlaying, { updateHash: false });
    }
  });

  let secretBuffer = "";
  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && handleModalFocusTrap(e)) return;

    if (state.prelaunchOpen) return;

    const activeTag = document.activeElement?.tagName;
    if (activeTag !== "INPUT" && activeTag !== "TEXTAREA" && e.key.length === 1 && /^[a-z0-9]$/i.test(e.key)) {
      secretBuffer = (secretBuffer + e.key.toLowerCase()).slice(-8);
      if (secretBuffer.endsWith("str8") || secretBuffer.endsWith("vitals")) {
        const keyword = secretBuffer.endsWith("str8") ? "str8" : "vitals";
        secretBuffer = "";
        cityRenderer.triggerShootingStar();
        audioEngine.playRandomTag(EP_META.producerTags);
        el.ledBannerText.textContent = "STR8BUTTAH EXPRESS // SECRET SIGNAL RECEIVED";
        showToast("Secret signal unlocked — Str8buttah Express!");
        trackEvent("secret_keyword", { keyword });
        return;
      }
    }

    if (state.zineModalOpen) {
      if (e.code === "Escape") closeZineModal();
      else if (e.code === "ArrowRight") goToZinePage(state.zinePageIndex + 1);
      else if (e.code === "ArrowLeft") goToZinePage(state.zinePageIndex - 1);
      return;
    }

    if (e.code === "Escape" && state.streamModalOpen) {
      closeStreamModal();
      return;
    }
    if (e.code === "Escape" && state.ticketOpen) {
      closeTicketDrawer();
      return;
    }

    if (e.code === "Escape" && state.cinemaMode) {
      setCinemaMode(false);
      return;
    }

    if (e.code === "KeyF" && !state.streamModalOpen && !state.ticketOpen && !state.zineModalOpen && activeTag !== "INPUT" && activeTag !== "TEXTAREA") {
      e.preventDefault();
      setCinemaMode(!state.cinemaMode);
    } else if (e.code === "Space" && activeTag !== "INPUT" && activeTag !== "TEXTAREA" && activeTag !== "BUTTON" && activeTag !== "A") {
      e.preventDefault();
      setPlayingState(!state.isPlaying);
    } else if (!state.streamModalOpen && !state.ticketOpen && activeTag !== "INPUT" && activeTag !== "TEXTAREA" && e.code === "ArrowRight") {
      selectStop(state.currentTrackIndex + 1, state.isPlaying, { playChime: true });
    } else if (!state.streamModalOpen && !state.ticketOpen && activeTag !== "INPUT" && activeTag !== "TEXTAREA" && e.code === "ArrowLeft") {
      selectStop(state.currentTrackIndex - 1, state.isPlaying, { playChime: true });
    }
  });
}

const initialStopIndex = parseHashTrackIndex();
if (initialStopIndex !== null) {
  state.currentTrackIndex = initialStopIndex;
  state.currentTheme = JSON.parse(JSON.stringify(EP_TRACKS[initialStopIndex].theme));
}

hydrateMeta();
syncDiscoveryHints();
syncLoopUI();
syncSleepUI();
bindEvents();
bindMediaSessionHandlers();
updateTrackUI();
initPrelaunchModal();
cityRenderer.init();
