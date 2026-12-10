import { EP_META, EP_TRACKS } from "./data.js";
import { LofiAudioEngine } from "./audio.js";
import { CityCanvasRenderer } from "./canvas.js";

const state = {
  currentTrackIndex: 0,
  isPlaying: false,
  progressSec: 0,
  volume: 0.75,
  rainEnabled: false,
  vinylEnabled: true,
  ticketOpen: false,
  currentTheme: JSON.parse(JSON.stringify(EP_TRACKS[0].theme)),
  trainVelocity: 0,
  beatPulse: 0
};

// DOM References
const el = {
  windowPhoto: document.getElementById("windowPhoto"),
  cityCanvas: document.getElementById("cityCanvas"),
  visualizerOrb: document.getElementById("visualizerOrb"),
  logoImg: document.getElementById("logoImg"),
  epTitle: document.getElementById("epTitle"),
  epTrackCount: document.getElementById("epTrackCount"),
  epByline: document.getElementById("epByline"),
  ledBannerText: document.getElementById("ledBannerText"),
  strapLeft: document.getElementById("strapLeft"),
  strapRight: document.getElementById("strapRight"),

  stopBadge: document.getElementById("stopBadge"),
  stopTimeBadge: document.getElementById("stopTimeBadge"),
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
  volumeSlider: document.getElementById("volumeSlider"),

  rainToggle: document.getElementById("rainToggle"),
  rainStatusDot: document.getElementById("rainStatusDot"),
  vinylToggle: document.getElementById("vinylToggle"),
  vinylStatusDot: document.getElementById("vinylStatusDot"),

  openTicketBtn: document.getElementById("openTicketBtn"),
  closeTicketBtn: document.getElementById("closeTicketBtn"),
  ticketBackdrop: document.getElementById("ticketBackdrop"),
  ticketDrawer: document.getElementById("ticketDrawer"),
  ticketStopCode: document.getElementById("ticketStopCode"),
  ticketTrackTitle: document.getElementById("ticketTrackTitle"),
  ticketBpm: document.getElementById("ticketBpm"),
  ticketTime: document.getElementById("ticketTime"),
  ticketCredits: document.getElementById("ticketCredits"),
  ticketStory: document.getElementById("ticketStory"),
  ticketLyrics: document.getElementById("ticketLyrics"),
  ticketSerial: document.getElementById("ticketSerial"),
  copyLyricsBtn: document.getElementById("copyLyricsBtn"),

  sleeveImg: document.getElementById("sleeveImg"),
  sealImg: document.getElementById("sealImg"),
  sleeveFrontBtn: document.getElementById("sleeveFrontBtn"),
  sleeveBackBtn: document.getElementById("sleeveBackBtn"),

  linkSpotify: document.getElementById("linkSpotify"),
  linkApple: document.getElementById("linkApple"),
  linkBandcamp: document.getElementById("linkBandcamp"),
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

function formatTime(sec) {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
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
  },
  onEnded: () => advanceTrack(),
  onModeChange: (label) => {
    el.audioModeLabel.textContent = label;
  }
});

const cityRenderer = new CityCanvasRenderer({
  canvas: el.cityCanvas,
  orbEl: el.visualizerOrb,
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
    const sillSeal = document.getElementById("sillSealImg");
    if (sillSeal) sillSeal.src = EP_META.sealUrl;
  }
  if (EP_META.coverFrontUrl) {
    el.sleeveImg.src = EP_META.coverFrontUrl;
  }

  const linkMap = [
    [el.linkSpotify, EP_META.links.spotify, "Spotify"],
    [el.linkApple, EP_META.links.apple, "Apple Music"],
    [el.linkBandcamp, EP_META.links.bandcamp, "Bandcamp"]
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

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `stop-btn${isActive ? " is-active" : ""}${isPast ? " is-past" : ""}`;
    btn.addEventListener("click", () => selectStop(idx, true));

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

function updateTrackUI() {
  const track = EP_TRACKS[state.currentTrackIndex];
  const totalStops = String(EP_TRACKS.length).padStart(2, "0");

  el.stopBadge.textContent = `STOP ${track.stopNumber} / ${totalStops}`;
  el.stopTimeBadge.textContent = track.timeOfNight;
  el.trackTitle.textContent = track.title;
  el.trackSubtitle.textContent = track.subtitle;
  el.featuredLyric.textContent = track.featuredLyric;

  el.ledBannerText.textContent =
    `${EP_META.lineCode} // STOP ${track.stopNumber}: ${track.title.toUpperCase()} — ${track.timeOfNight}`;

  el.ticketStopCode.textContent = `STOP ${track.stopNumber}`;
  el.ticketTrackTitle.textContent = track.title;
  el.ticketBpm.textContent = `${track.bpm} BPM`;
  el.ticketTime.textContent = track.timeOfNight;
  el.ticketStory.textContent = `"${track.story}"`;
  el.ticketLyrics.textContent = track.lyrics;

  el.durationEl.textContent = formatTime(track.durationSec);
  el.currentTimeEl.textContent = formatTime(state.progressSec);
  el.progressSlider.value = track.durationSec ? (state.progressSec / track.durationSec) * 100 : 0;

  updateBackdropPhoto(track);
  renderTransitStops();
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

function selectStop(index, autoPlay = true) {
  state.currentTrackIndex = (index + EP_TRACKS.length) % EP_TRACKS.length;
  state.progressSec = 0;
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
  if (state.progressSec >= track.durationSec) {
    advanceTrack();
    return;
  }
  el.currentTimeEl.textContent = formatTime(state.progressSec);
  el.progressSlider.value = (state.progressSec / track.durationSec) * 100;
}, 1000);

function openTicketDrawer() {
  state.ticketOpen = true;
  el.ticketBackdrop.classList.remove("hidden");
  requestAnimationFrame(() => {
    el.ticketBackdrop.classList.add("is-open");
    el.ticketDrawer.classList.add("is-open");
  });
  el.ticketDrawer.setAttribute("aria-hidden", "false");
}

function closeTicketDrawer() {
  state.ticketOpen = false;
  el.ticketBackdrop.classList.remove("is-open");
  el.ticketDrawer.classList.remove("is-open");
  el.ticketDrawer.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    if (!state.ticketOpen) el.ticketBackdrop.classList.add("hidden");
  }, 300);
}

function bindEvents() {
  el.playPauseBtn.addEventListener("click", () => setPlayingState(!state.isPlaying));

  el.prevBtn.addEventListener("click", () => {
    if (state.progressSec > 4) {
      state.progressSec = 0;
      audioEngine.seek(0);
      updateTrackUI();
    } else {
      selectStop(state.currentTrackIndex - 1, state.isPlaying);
    }
  });

  el.nextBtn.addEventListener("click", () => {
    selectStop(state.currentTrackIndex + 1, state.isPlaying);
  });

  el.progressSlider.addEventListener("input", (e) => {
    const track = EP_TRACKS[state.currentTrackIndex];
    const targetSec = Math.floor((e.target.value / 100) * track.durationSec);
    state.progressSec = targetSec;
    el.currentTimeEl.textContent = formatTime(targetSec);
    audioEngine.seek(targetSec);
  });

  el.volumeSlider.addEventListener("input", (e) => {
    state.volume = parseFloat(e.target.value);
    audioEngine.setVolume(state.volume);
  });

  el.rainToggle.addEventListener("click", () => {
    audioEngine.init();
    state.rainEnabled = !state.rainEnabled;
    audioEngine.toggleRain(state.rainEnabled);
    el.rainToggle.setAttribute("aria-pressed", String(state.rainEnabled));
    el.rainToggle.classList.toggle("is-rain-on", state.rainEnabled);
    el.rainStatusDot.classList.toggle("is-rain-on", state.rainEnabled);
  });

  el.vinylToggle.addEventListener("click", () => {
    audioEngine.init();
    state.vinylEnabled = !state.vinylEnabled;
    audioEngine.toggleVinyl(state.vinylEnabled);
    el.vinylToggle.setAttribute("aria-pressed", String(state.vinylEnabled));
    el.vinylToggle.classList.toggle("is-vinyl-on", state.vinylEnabled);
    el.vinylStatusDot.classList.toggle("is-vinyl-on", state.vinylEnabled);
  });

  el.openTicketBtn.addEventListener("click", openTicketDrawer);
  el.closeTicketBtn.addEventListener("click", closeTicketDrawer);
  el.ticketBackdrop.addEventListener("click", closeTicketDrawer);

  el.sleeveFrontBtn.addEventListener("click", () => {
    el.sleeveImg.src = EP_META.coverFrontUrl;
    el.sleeveFrontBtn.classList.add("is-active");
    el.sleeveBackBtn.classList.remove("is-active");
  });

  el.sleeveBackBtn.addEventListener("click", () => {
    el.sleeveImg.src = EP_META.coverBackUrl;
    el.sleeveBackBtn.classList.add("is-active");
    el.sleeveFrontBtn.classList.remove("is-active");
  });

  el.copyLyricsBtn.addEventListener("click", async () => {
    const text = el.ticketLyrics.textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Lyrics copied to clipboard");
    } catch {
      const tempArea = document.createElement("textarea");
      tempArea.value = text;
      document.body.appendChild(tempArea);
      tempArea.select();
      try {
        document.execCommand("copy");
        showToast("Lyrics copied to clipboard");
      } catch {
        showToast("Unable to copy lyrics");
      }
      document.body.removeChild(tempArea);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      setPlayingState(!state.isPlaying);
    } else if (e.code === "ArrowRight") {
      selectStop(state.currentTrackIndex + 1, state.isPlaying);
    } else if (e.code === "ArrowLeft") {
      selectStop(state.currentTrackIndex - 1, state.isPlaying);
    } else if (e.code === "Escape" && state.ticketOpen) {
      closeTicketDrawer();
    }
  });
}

hydrateMeta();
bindEvents();
updateTrackUI();
cityRenderer.init();
