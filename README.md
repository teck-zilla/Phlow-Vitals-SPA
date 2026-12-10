# VITALS EP // 5-Stop Transit Experience

An interactive, lightweight single-page web application (SPA) built as a listening experience for **PHLOW — *VITALS*** (produced by **Teck-Zilla** / **Str8buttah Productions**).

Listeners ride a late-night transit line across five stops—one for each track on the EP—framed inside a train window overlooking an animated parallax cityscape, blended EP artwork, ambient rain/vinyl soundscapes, and a slide-over transit pass containing front/back cover art, liner notes, and full lyrics.

---

## Purpose & Key Features

- **5-Stop Route Experience:** Each track (`Artery`, `Baseline`, `Blast Off`, `Read Me`, `Ok Ok`) acts as a stop along `LINE 05`, shifting the sky palette, weather, train speed, LED cabin sign, and background artwork.
- **Hybrid Audio Engine:** Streams master MP3 tracks via HTML5 Audio (`preload="metadata"`), layers procedural Web Audio API **Rain** and **Vinyl Crackle** textures on top, and falls back to a built-in procedural Web Audio synth when a track has no `audioUrl`.
- **Slide-Over Transit Pass Drawer:** Displays switchable front/back EP artwork, Str8buttah Productions seal, track BPM/time metadata, behind-the-track liner notes, one-click lyric copying, and streaming links.
- **Keyboard Controls:** `Space` (Play/Pause), `ArrowLeft` / `ArrowRight` (Previous/Next stop), `Esc` (Close drawer).
- **Zero-Build Static Architecture:** Runs directly on any static host with no bundler, framework runtime, or `node_modules`.

---

## Tech Stack

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| **Markup** | Semantic HTML5 | Single-page shell (`index.html`) with lazy-loaded drawer imagery |
| **Styling** | Vanilla CSS3 | Static stylesheet (`css/styles.css`) with custom properties, responsive breakpoints, and CSS keyframe animations (no Tailwind CDN runtime) |
| **Application Logic** | Vanilla JavaScript (ES Modules) | Native `<script type="module">` split across `data.js`, `audio.js`, `canvas.js`, and `app.js` |
| **Audio** | HTML5 `<audio>` + Web Audio API | `LofiAudioEngine` syncs scrubber/duration/auto-advance to audio events and synthesizes ambient rain, vinyl crackle, and fallback beats |
| **Visuals** | HTML5 2D `<canvas>` + CSS Blend | `CityCanvasRenderer` animates parallax skylines, stars, neon signs, streetlights, and rain; pauses `requestAnimationFrame` when the tab is hidden (`visibilitychange`) |
| **Typography** | Google Fonts | `Inter`, `Space Mono`, and `Syne` (`display=swap`) |

---

## Project Structure

### Deployable Web App

```text
.
├── index.html                    # Lean HTML shell (cabin frame, header, hero card, console, pass drawer)
├── css/
│   └── styles.css                # Layout, responsive rules, glassmorphism, drawer, and animations
├── js/
│   ├── data.js                   # EP_META (branding, artwork, links) & EP_TRACKS (tracks, lyrics, themes)
│   ├── audio.js                  # LofiAudioEngine (MP3 playback, Web Audio rain/vinyl, synth fallback)
│   ├── canvas.js                 # CityCanvasRenderer (parallax cityscape, weather, visibility throttling)
│   └── app.js                    # State controller, DOM hydration, transport controls, keyboard shortcuts
└── assets/
    ├── audio/
    │   ├── 01-artery.mp3         # Stop 01 — Artery (3:14)
    │   ├── 02-baseline.mp3       # Stop 02 — Baseline (1:40)
    │   ├── 03-blast-off.mp3      # Stop 03 — Blast Off (2:14)
    │   ├── 04-read-me.mp3        # Stop 04 — Read Me (4:24)
    │   └── 05-ok-ok.mp3          # Stop 05 — Ok Ok (2:58)
    └── images/
        ├── cover-front.jpg       # Front EP artwork (800px)
        ├── cover-back.jpg        # Back artwork & tracklist (800px)
        ├── vitals-alt.jpg        # Alternate backdrop artwork (1080px)
        ├── logo-str8buttah.jpg   # Str8buttah Productions logo (256px)
        └── seal-str8buttah.jpg   # Official Str8buttah seal (320px)
```

### Module Responsibilities

- **`js/data.js`**: Single source of truth for all editable content—`EP_META` (`pageTitle`, `title`, `artist`, `subtitle`, `producer`, `label`, `lineCode`, `passSerial`, artwork paths, streaming URLs) and `EP_TRACKS` (per-stop audio path, backdrop image, lyrics, story, BPM, and color/weather theme).
- **`js/audio.js`**: Manages audio initialization, volume, seeking, `loadedmetadata` / `timeupdate` / `ended` listeners, BPM-synced beat pulse, procedural rain/vinyl buffers, and synth fallback.
- **`js/canvas.js`**: Renders multi-layer parallax skylines, windows, neon signs, mist, catenary poles, and wind-slanted rain over optional stop artwork (`bgImageUrl`), smoothly interpolating theme palettes between stops.
- **`js/app.js`**: Hydrates metadata into the DOM, renders the interactive 5-stop route bar, coordinates playback state and drawer transitions, and handles clipboard copy and keyboard navigation.

### Source & Reference Files (Not Needed for Deployment)

The project root also contains original source files kept for reference (`nightline_ep_5_stop_lofi_transit_experience.html`, raw unresized `.jpg`/`.jpeg` artwork, original `.mp3` masters, `PHLOW_VITALS_Lyrics copy.docx`, `PHLOW TECK.pages`, and `next steps.txt`). These are not loaded by `index.html` and can be excluded when deploying.

---

## Customization

All text, artwork references, audio paths, lyrics, and streaming links can be updated in **`js/data.js`**:

1. **Streaming Links:** Fill in `EP_META.links.spotify`, `apple`, and `bandcamp` with live release URLs.
2. **Track Details & Lyrics:** Edit any object in `EP_TRACKS` to adjust `title`, `subtitle`, `featuredLyric`, `story`, `lyrics`, `audioUrl`, `bgImageUrl`, or `theme` colors.
3. **Media Assets:** Drop optimized images into `assets/images/` and compressed MP3/M4A files into `assets/audio/`, then reference their relative paths in `js/data.js`.

---

## Local Preview & Deployment

Because `index.html` loads JavaScript via `<script type="module">`, browsers block ES module imports over `file://`. Preview locally with any static HTTP server:

```bash
# Using Node.js
npx serve .

# Or Python
python -m http.server 8000
```

Then open `http://localhost:3000` (or `http://localhost:8000`) in your browser.

For production hosting (Netlify, Cloudflare Pages, Vercel, GitHub Pages, or any static web server), upload only:
- `index.html`
- `css/`
- `js/`
- `assets/`
