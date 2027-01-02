/**
 * LofiAudioEngine
 * Plays real MP3/audio tracks via HTML5 Audio (with metadata preloading & event sync)
 * while layering procedural Web Audio rain & vinyl crackle textures,
 * and falls back to the procedural Rhodes/boom-bap synth if a track has no audioUrl.
 */
export class LofiAudioEngine {
  constructor({ state, onProgress, onDuration, onEnded, onModeChange, onTagPlayChange }) {
    this.state = state;
    this.onProgress = onProgress;
    this.onDuration = onDuration;
    this.onEnded = onEnded;
    this.onModeChange = onModeChange;
    this.onTagPlayChange = onTagPlayChange;

    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.lofiFilter = null;
    this.analyser = null;
    this.freqBins = null;
    this.mediaSource = null;
    this.rainGain = null;
    this.vinylGain = null;

    this.htmlAudio = new Audio();
    this.htmlAudio.preload = "metadata";
    this.loadedUrl = "";

    this.tagAudio = new Audio();
    this.tagAudio.preload = "none";

    this.preloadAudio = new Audio();
    this.preloadAudio.preload = "auto";
    this.preloadedUrl = "";

    this.stepInterval = null;
    this.pulseInterval = null;
    this.stepIndex = 0;
    this.isInitialized = false;

    this.#bindHtmlAudioEvents();
  }

  #bindHtmlAudioEvents() {
    this.htmlAudio.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0) {
        this.onDuration?.(this.htmlAudio.duration);
      }
    });

    this.htmlAudio.addEventListener("timeupdate", () => {
      if (!this.loadedUrl) return;
      this.onProgress?.(this.htmlAudio.currentTime, this.htmlAudio.duration);
    });

    this.htmlAudio.addEventListener("ended", () => {
      if (!this.loadedUrl) return;
      this.onEnded?.();
    });

    this.tagAudio.addEventListener("play", () => {
      this.#setTagDuck(true);
      this.onTagPlayChange?.(true);
    });
    this.tagAudio.addEventListener("pause", () => {
      this.#setTagDuck(false);
      this.onTagPlayChange?.(false);
    });
    this.tagAudio.addEventListener("ended", () => {
      this.#setTagDuck(false);
      this.onTagPlayChange?.(false);
    });
  }

  #setTagDuck(ducked) {
    if (!this.mediaSource) {
      this.htmlAudio.volume = ducked ? this.state.volume * 0.28 : this.state.volume;
    }
    if (!this.isInitialized || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(ducked ? 0.24 : 0.9, now, ducked ? 0.05 : 0.14);
  }

  init() {
    if (this.isInitialized) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.state.volume;
    this.masterGain.connect(this.ctx.destination);

    this.lofiFilter = this.ctx.createBiquadFilter();
    this.lofiFilter.type = "lowpass";
    this.lofiFilter.frequency.value = this.state.cabinMuffled ? 750 : 18000;
    this.lofiFilter.Q.value = this.state.cabinMuffled ? 1.1 : 0.7;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.72;
    this.freqBins = new Uint8Array(this.analyser.frequencyBinCount);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.9;
    this.musicGain.connect(this.lofiFilter);
    this.lofiFilter.connect(this.analyser);
    this.analyser.connect(this.masterGain);

    try {
      this.mediaSource = this.ctx.createMediaElementSource(this.htmlAudio);
      this.mediaSource.connect(this.musicGain);
      this.htmlAudio.volume = 1;
    } catch {
      this.mediaSource = null;
      this.htmlAudio.volume = this.state.volume;
    }

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = this.state.rainEnabled ? 0.28 : 0.0;
    this.rainGain.connect(this.masterGain);
    this.#startRainGenerator();

    this.vinylGain = this.ctx.createGain();
    this.vinylGain.gain.value = this.state.vinylEnabled ? 0.18 : 0.0;
    this.vinylGain.connect(this.masterGain);
    this.#startVinylGenerator();

    this.tagAudio.volume = this.state.volume;
    this.isInitialized = true;
  }

  #startRainGenerator() {
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 1100;
    bandpass.Q.value = 0.6;

    noise.connect(bandpass);
    bandpass.connect(this.rainGain);
    noise.start();
  }

  #startVinylGenerator() {
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      let sample = (Math.random() * 2 - 1) * 0.015;
      if (Math.random() < 0.0018) {
        sample += (Math.random() * 2 - 1) * (0.25 + Math.random() * 0.45);
      }
      data[i] = sample;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 850;

    source.connect(highpass);
    highpass.connect(this.vinylGain);
    source.start();
  }

  setVolume(val) {
    if (!this.mediaSource) {
      this.htmlAudio.volume = !this.tagAudio.paused ? val * 0.28 : val;
    }
    this.tagAudio.volume = val;
    if (!this.isInitialized) return;
    if (val > 0 && this.ctx.state === "suspended") this.ctx.resume();
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.04);
  }

  fadeOutMaster(durationSec = 2.5) {
    if (!this.isInitialized) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
  }

  restoreMasterVolume() {
    if (!this.isInitialized) return;
    if (this.ctx.state === "suspended") this.ctx.resume();
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.state.volume, now, 0.08);
  }

  suspendAll() {
    this.stop();
    if (this.isInitialized && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    }
  }

  preloadTrack(audioUrl) {
    const clean = audioUrl?.trim();
    if (!clean || clean === this.loadedUrl || clean === this.preloadedUrl) return;
    this.preloadedUrl = clean;
    this.preloadAudio.src = clean;
    this.preloadAudio.load();
  }

  toggleCabinFilter(muffled) {
    if (!this.isInitialized) return;
    if (this.ctx.state === "suspended") this.ctx.resume();
    const t = this.ctx.currentTime;
    this.lofiFilter.frequency.setTargetAtTime(muffled ? 750 : 18000, t, 0.14);
    this.lofiFilter.Q.setTargetAtTime(muffled ? 1.1 : 0.7, t, 0.14);
  }

  getAudioLevel() {
    if (!this.isInitialized || !this.state.isPlaying || !this.analyser || !this.freqBins) return 0;
    this.analyser.getByteFrequencyData(this.freqBins);
    let sum = 0;
    const bins = Math.min(8, this.freqBins.length);
    for (let i = 0; i < bins; i++) sum += this.freqBins[i];
    return Math.min(1, sum / (bins * 210));
  }

  playTransitChime() {
    this.init();
    this.restoreMasterVolume();

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 659.25, delay: 0, dur: 0.36 },
      { freq: 493.88, delay: 0.15, dur: 0.5 }
    ];

    notes.forEach(({ freq, delay, dur }) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t0 = now + delay;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    });
  }

  playTrainWhoosh() {
    if (!this.isInitialized || !this.state.isPlaying) return;
    if (this.ctx.state === "suspended") return;

    const now = this.ctx.currentTime;
    const dur = 0.72;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(220, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playRandomTag(tagUrls) {
    if (!Array.isArray(tagUrls) || tagUrls.length === 0) return;
    this.restoreMasterVolume();
    const chosenUrl = tagUrls[Math.floor(Math.random() * tagUrls.length)];
    this.tagAudio.pause();
    this.tagAudio.src = chosenUrl;
    this.tagAudio.currentTime = 0;
    this.tagAudio.volume = this.state.volume;
    this.tagAudio.play().catch(() => {});
  }

  toggleRain(enabled) {
    if (!this.isInitialized) return;
    if (enabled) this.restoreMasterVolume();
    this.rainGain.gain.setTargetAtTime(enabled ? 0.28 : 0.0, this.ctx.currentTime, 0.25);
  }

  toggleVinyl(enabled) {
    if (!this.isInitialized) return;
    if (enabled) this.restoreMasterVolume();
    this.vinylGain.gain.setTargetAtTime(enabled ? 0.18 : 0.0, this.ctx.currentTime, 0.2);
  }

  seek(seconds) {
    if (this.loadedUrl && Number.isFinite(seconds)) {
      this.htmlAudio.currentTime = seconds;
    }
  }

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  playChord(midiNotes, durationSec) {
    const now = this.ctx.currentTime;
    midiNotes.forEach((note, idx) => {
      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const overtoneGain = this.ctx.createGain();

      const startTime = now + idx * 0.022;
      const freq = this.midiToFreq(note);
      const detune = (Math.random() - 0.5) * 7;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(freq * 2, startTime);

      overtoneGain.gain.setValueAtTime(0.06, startTime);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(0.075, startTime + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

      osc.connect(noteGain);
      subOsc.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(this.musicGain);

      osc.start(startTime);
      subOsc.start(startTime);
      osc.stop(startTime + durationSec + 0.05);
      subOsc.stop(startTime + durationSec + 0.05);
    });
  }

  playKick() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.3);

    this.state.beatPulse = 1.0;
  }

  playSnare() {
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1450;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(now);
  }

  playHat(accent = false) {
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.07 : 0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(now);
  }

  startTrack(track) {
    this.init();
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    this.restoreMasterVolume();
    this.stop();

    const audioUrl = track.audioUrl?.trim();
    if (audioUrl) {
      this.onModeChange?.(`Master Audio • ${track.bpm} BPM`);
      const isNewSrc = this.loadedUrl !== audioUrl;
      if (isNewSrc) {
        this.loadedUrl = audioUrl;
        this.htmlAudio.src = audioUrl;
        this.htmlAudio.currentTime = this.state.progressSec || 0;
      } else if (Math.abs(this.htmlAudio.currentTime - this.state.progressSec) > 1.2) {
        this.htmlAudio.currentTime = this.state.progressSec;
      }

      this.htmlAudio.play().catch(() => {});
      return;
    }

    // Fallback procedural synth engine if audioUrl is empty
    this.loadedUrl = "";
    this.onModeChange?.(`Synth Lofi Engine • ${track.bpm} BPM`);
    const sixteenthMs = (60 / track.bpm / 4) * 1000;
    const chordDurationSec = (60 / track.bpm) * 4;

    const tick = () => {
      if (!this.state.isPlaying) return;
      const step = this.stepIndex % 64;
      const barIndex = Math.floor(step / 16);
      const stepInBar = step % 16;

      if (stepInBar === 0) {
        this.playChord(track.chords[barIndex], chordDurationSec * 0.96);
      }
      if (stepInBar === 0 || stepInBar === 7 || stepInBar === 10) {
        this.playKick();
      }
      if (stepInBar === 4 || stepInBar === 12) {
        this.playSnare();
      }
      if (stepInBar % 2 === 0) {
        this.playHat(stepInBar % 4 === 0);
      }

      this.stepIndex++;
    };

    tick();
    this.stepInterval = setInterval(tick, sixteenthMs);
  }

  stop() {
    if (this.stepInterval) {
      clearInterval(this.stepInterval);
      this.stepInterval = null;
    }
    if (this.pulseInterval) {
      clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
    if (!this.htmlAudio.paused) {
      this.htmlAudio.pause();
    }
  }
}
