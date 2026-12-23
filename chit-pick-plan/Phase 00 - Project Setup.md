# Phase 00 — Project Setup

**Goal:** Create the base project so all later phases build on a clean, consistent structure.
**Depends on:** —
**Back to:** [[00 - Project Overview]]

---

## 1. Scope

**In scope**
- React + React Three Fiber project (confirmed Q17)
- Folder structure, state store, routing between screens
- Mobile-first base layout (Q12)
- Code quality tooling

**Out of scope**
- Any real 3D model, papers, or machine (later phases)

---

## 2. Proposed Libraries (PROPOSED — needs Dev4 approval)

| Need | Proposed | Why |
|------|----------|-----|
| Build tool | Vite | Fast dev server, simple PWA plugin later |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` | Confirmed stack + helpers (GLTF loading, animations) |
| Physics | `@react-three/rapier` | Needed for real-physics drop (Q25) |
| State | `zustand` | Small, works well with R3F |
| i18n | `i18next` + `react-i18next` | 6 languages (Q14) |
| Language | TypeScript or JavaScript | **Dev4 to choose** |

---

## 3. Tasks

1. Create project with Vite + React.
2. Install the approved libraries.
3. Set up folder structure (below).
4. Create a global store with these slices:
   - `language` — selected language code
   - `papers` — list of papers `{ id, type: 'text' | 'handwriting', text?, imageData?, createdAt }`
   - `phase` — current screen: `language | landing | write | machine | result`
   - `settings` — music on/off, SFX on/off
   - `quality` — `high | medium | low` (used in Phase 12)
5. Create a simple screen switcher based on `phase` (single-page app, no login).
6. Base mobile-first CSS: full-height viewport, safe-area padding, touch-friendly sizes.
7. Add ESLint + Prettier.
8. Create a placeholder `<Canvas>` scene with a test cube to confirm 3D works on a real phone.

---

## 4. Folder Structure (PROPOSED)

```
src/
  app/            App.jsx, screen switcher
  store/          zustand store + slices
  screens/        LanguageScreen, LandingScreen, WriteScreen, MachineScreen, ResultScreen
  three/
    character/    character model, animations, lip sync
    machine/      gumball machine, globe, knob, hole
    papers/       3D paper objects, fold/unfold
    physics/      rapier setup, drop detection
  ui/             text bubble, buttons, toggles, dialogs
  i18n/           locales/en.json, ta.json, hi.json, te.json, ml.json, kn.json
  audio/          music, sfx, voice manager
  utils/          storage, share card, device detection
public/
  models/         character.glb, machine.glb
  audio/          music, sfx, voice lines
```

---

## 5. Acceptance Criteria

- [ ] Project runs locally and on a real phone over local network
- [ ] Test cube renders in the R3F canvas on a mobile browser
- [ ] Store works: switching `phase` changes the screen
- [ ] Lint passes

---

## 6. Approval Gate

- [ ] Dev4 approves library choices (Section 2)
- [ ] Dev4 chooses TypeScript or JavaScript
- [ ] Dev4 approves folder structure
- [ ] Dev4 approves moving to [[Phase 01 - Language Selection and i18n]]
