# Chit Pick (working name)

Can't decide? Write each option on a paper, drag the papers into a gumball machine, spin it, and one paper drops out. A cartoon character reveals and reads the answer. React + React Three Fiber + Rapier physics. Mobile-first, installable, works offline, no accounts, no tracking.

## Run

```
npm install
npm run dev        # http://localhost:5173 (also on your phone over Wi-Fi)
npm run build      # production build in dist/, including the offline service worker
npm run preview    # serve dist/ (use this to test offline and install)
npm run lint
npm run fairness   # headless test: many spins, checks no paper is favoured
```

`SPINS=1000 QUALITY=low npm run fairness` changes the number of spins and the quality level tested.

In dev, `/?character` opens a preview of the character with buttons for each animation and a mouth slider.

## Where things are

| Path | What |
|------|------|
| `src/screens/` | The five screens (language, landing, write, machine, result) |
| `src/three/machine/` | Machine, globe, knob, chute and the spin controller (`MachineScene.tsx`) |
| `src/three/character/` | Character, animations, lip sync |
| `src/store/` | App state, saving papers to the device (`persist.ts`) |
| `src/audio/` | Music and effects (`sound.ts`, generated in code) and voice (`voice.ts`) |
| `src/i18n/locales/` | The six languages. Every key must exist in all six |
| `src/utils/` | Quality levels, share card, paper textures, storage, install |
| `sw-template.js`, `vite.config.ts` | Service worker, filled in with the file list at build time |

## Things to know

- **Site name** is a placeholder. Change it in `src/utils/site.ts`, `index.html`, `public/manifest.webmanifest`.
- **Real character**: put the exported files in `public/models/` and set `CHARACTER_MODELS` in `src/three/character/types.ts`. Clips must be named `idle`, `wave`, `talk`, `point`, `excited`, `think`, `celebrate`; the mouth is a `mouthOpen`/`jawOpen` morph target or a `jaw` bone. Until then a built-in placeholder character is used.
- **Recorded voice lines** (optional): `public/audio/voice/<lang>/<lineId>.mp3`. Without them the browser's own voice is used when the phone has one. See the plan folder's `voice-decision.md`.
- **Offline**: the service worker caches everything in `dist/`. A new version takes over the next time the app is opened.
- **Quality**: starts at a level guessed from the device and steps down by itself if the frame rate stays low. Settings live in `src/utils/quality.ts`.
- The app only talks to its own server. There is no analytics.
