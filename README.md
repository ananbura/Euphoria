# EUPHORIA — A Little Universe Made for Belle
Static, mobile-first, interactive 3D birthday experience. HTML + CSS + vanilla JS + Three.js.
No build step, no Node.js, no backend.

## Run locally
Any static server works (global scripts, no module/MIME issues):
```bash
python3 -m http.server 8357
```
Open http://localhost:8357

## Customize
- **Photos & captions:** `js/config.js` → `window.PHOTOS`. Put images in `assets/images/`,
  set `src: 'assets/images/name.jpg'`. Empty `src` shows a dreamy placeholder.
- **Letter text:** `index.html` → `#letter-overlay` → `.letter-content`.
- **Finale message:** `index.html` → `#scene-finale`.
- **Audio:** `js/config.js` → `window.CONFIG.audioUrl = 'assets/audio/song.mp3'`.
  Starts only on user gesture; toggle top-right. Missing/broken audio is ignored gracefully.

## Deploy (GitHub Pages)
Push the folder → Settings → Pages → deploy from branch root → live.

## Structure
- `index.html` — markup + script load order (order matters)
- `css/` — `style.css` (base), `scenes.css` (per-scene)
- `js/config.js` — palette, timing, photos, audio
- `js/objects/` — butterfly, particles, petalField, flower, photoFrame, envelope
- `js/systems/audioManager.js` — autoplay-safe audio
- `js/main.js` — renderer, single shared scene, camera paths, transitions, controls, loop

## Notes
- Uses Three.js global build via CDN to avoid ES-module MIME issues on mobile servers.
- Single shared `THREE.Scene` with camera paths = one continuous journey.
- Device-capped particles/pixel ratio; `prefers-reduced-motion` honored; WebGL-safe