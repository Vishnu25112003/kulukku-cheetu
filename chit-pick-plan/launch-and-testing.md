# Testing, Open Items and Launch (Phase 13)

Status date: 2026-11-01. Everything below marked **done** was checked on this development machine (Windows 11, Edge, software WebGL). Items marked **needs you** or **needs real devices** could not be done here.

## Open items

| Item | Status |
|------|--------|
| Site name (Q23) | **Needs you.** Working name "Chit Pick". To change: `src/utils/site.ts`, `index.html`, `public/manifest.webmanifest` |
| Hosting (Q29) | **Needs you.** Any static HTTPS host works. `public/_headers` is ready for Cloudflare Pages / Netlify (free). Build command `npm run build`, output folder `dist` |
| Voice setup (Q15) | Decided and built, see `voice-decision.md`. **Needs real phones** to confirm which languages have voices |
| Soft-warning paper count | Done: **12** (`SOFT_WARNING_COUNT`). More papers still allowed. 60 papers tested |
| Paper styling | Done: six pastel colours cycling by paper, ruled-line texture on the answer paper |
| Accessibility extras | Done: larger-text toggle (A+), page language set for screen readers, decorative 3D hidden from screen readers, "Put all papers in" and "Spin" buttons as alternatives to dragging and knob turning, reduced-motion respected. Not done: full screen-reader pass on a real phone |
| Real character model | **Needs you** (or a Blender user). A placeholder character is used until then. See `character-brief.md` |
| Music/SFX | Done and original (generated in code), see `audio-licenses.md` |

## Test checklist

**Flow** (automated browser test, `e2e` run on 390x844 viewport)
- [x] Language → Landing → Write → Drag → Spin → Reveal → Actions
- [x] Typed paper and handwritten paper created through the real UI
- [x] Minimum 2 papers enforced on the Write screen; message shown; Save disabled until something is written
- [x] 60 papers: globe grows, camera re-frames, crowded warning shows, spin finishes (about 5 s here)
- [x] Edit and delete before spinning
- [x] Spin again, elimination down to the auto-announced final answer (`celebrate`), start fresh
- [x] Share card for typed result (1080x1920 PNG, download fallback). Handwritten result shares the same card path with the handwriting image
- [x] Typed text in Tamil renders on the answer paper and in the bubble; long text shrinks to fit
- [ ] Typed text checked by eye in all six scripts (only English and Tamil were looked at). **Needs you** (native speakers)

**Devices**
- [ ] Android Chrome low / mid / high. **Needs real devices**
- [ ] iPhone Safari shake-permission flow. The "Allow" button path is built; **needs a real iPhone**
- [x] Desktop-style browser (mouse, no touch): knob-only hint, no shake button

**Other**
- [x] Offline: after one visit the app starts and works with the network off (service worker caches 57 files, 4.2 MB)
- [x] Reopen keeps papers; Start fresh clears them
- [x] Sound toggles and larger-text setting remembered
- [x] Install: manifest, icons (any + maskable + Apple touch icon), Install button on Chrome, how-to hint on iPhone. **Needs real phones** to verify "Add to Home Screen"
- [x] No tracking: only requests to the app's own origin were seen
- [x] Fairness re-run on final code, 400 spins per paper count (2, 3, 5, 8) at high, medium and low quality: all FAIR. Low quality with 8 papers, 2500 spins: FAIR, no stuck spins (slowest cases still finish because stirring repeats every 3 s)
- [x] Adaptive quality: forced 22 fps made it step high → medium → low in 13 s and remember it on the device

## Bugs found and fixed while testing
- Write screen: the 3D canvas was 820 px tall, pushing the paper list and buttons off screen.
- Camera framed the empty shelf rows when many papers were already in the globe, making the machine tiny; and the globe top touched the screen edge for big globes.
- Character animation restarted on every re-render (unstable ref callbacks).
- Service worker version only hashed file names; now hashes contents too. Service worker needed `ignoreVary` to find cached assets offline.

## Known limits
- Character is a placeholder until a real model is exported.
- Voice depends on the phone having a voice for the language; otherwise the text bubble is shown alone.
- Translations were written without native-speaker review. Needed before launch.
- Share card character is a snapshot of the 3D character at the current quality level.
- The first load downloads about 4 MB (cached afterwards).

## Launch steps (all need you)
1. Decide the site name; update the three places above.
2. Pick a host with HTTPS (needed for the shake sensor and install). Cloudflare Pages or Netlify: connect the repo or upload `dist`. `_headers` handles caching.
3. Connect a domain.
4. Open it on a real Android phone and an iPhone: install, go offline, check voice per language, try the shake.
5. Get native-speaker review of all six languages (`src/i18n/locales/*.json`).
6. Share with a small group first.
