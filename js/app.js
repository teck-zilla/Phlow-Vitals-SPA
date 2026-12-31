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
  audioModeLabel: document.getElementById("audioModeLabel"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  playIcon: document.getElementById("playIcon"),
  pauseIcon: document.getElementById("pauseIcon"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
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
  passportStamps: document.getElementById("passportStamps"),
  passportHint: document.getElementById("passportHint"),
  bonusVaultBox: document.getElementById("bonusVaultBox"),
  bonusVaultNote: document.getElementById("bonusVaultNote"),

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
    } else {
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        showToast(`Add your ${name} URL in js/data.js`);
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
  if (state.currentTrackIndex < EP_TRACKS.length - 1) {
    selectStop(state.currentTrackIndex + 1, true);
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
  el.prelaunchOverlay.classList.add("is-fading-out");
  el.prelaunchOverlay.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    el.prelaunchOverlay.classList.add("hidden");
  }, 720);
}

function initPrelaunchModal() {
  const cfg = EP_META.prelaunch;
  if (!cfg?.enabled || !el.prelaunchOverlay) return;

  const parsedLaunch = cfg.launchDateIso ? Date.parse(cfg.launchDateIso) : NaN;
  const targetMs = Number.isFinite(parsedLaunch)
    ? parsedLaunch
    : Date.now() + (cfg.testSeconds ?? 10) * 1000;

  if (targetMs <= Date.now()) return;

  state.prelaunchOpen = true;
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
bindEvents();
updateTrackUI();
initPrelaunchModal();
cityRenderer.init();
