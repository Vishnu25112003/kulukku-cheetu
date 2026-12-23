# Phase 14 - Realistic Visual Pass

Goal: replace the "default template" look (flat cream page, unlit primitive shapes, floating
character, emoji icons, Arial-fallback orange pills) with a believable scene: a real gumball
machine standing on a shop counter, lit like a photo, with a quiet UI made of paper chits.

## What was wrong (screenshots 2026-12-23)

- Cream `#fff4d6` + coral `#ff6b4a`: the most generic generated-page palette.
- `flat` canvases, one ambient + one directional light, `meshStandardMaterial` with plain colors:
  no reflections, no shadows, no tone mapping. The machine reads as clay blocks.
- The glass globe is a milky disc; papers are plain boxes.
- The character floats in empty space: no floor, no contact shadow, no rim light.
- Buttons don't inherit the font (they render in Arial), the settings bar uses emoji.

## Direction

Subject: drawing a folded chit (paper slip) out of a sweet-shop gumball machine. The audience is
Indian families and friends (6 Indian languages). Material world: lacquered red enamel, chrome,
glass, a wooden counter, cotton paper slips.

Tokens

| name | hex | role |
| --- | --- | --- |
| wall | `#17332d` | bottle-green painted shop wall (page and scene background) |
| wall-deep | `#0c1f1b` | vignette and bottom of the wall |
| enamel | `#b0122c` | machine body |
| marigold | `#f2b33d` | the one action color (primary buttons, focus) |
| paper | `#f5eee0` | chit cards, sheets, bubble |
| ink | `#211c16` | text on paper |

Type: **Baloo 2** family for headings and buttons. It has a matching cut for every app
language (Baloo 2 for Latin + Devanagari, Thambi 2 Tamil, Tammudu 2 Telugu, Chettan 2 Malayalam,
Tamma 2 Kannada), so the display voice is the same in all six languages. Body text stays Noto Sans.

Layout: every screen is a full-bleed 3D shot with the UI on top. Text sits on paper slips
(the bubble, the option list, the editor), actions sit in a bottom dock. Left aligned on paper,
centred actions.

Spend the boldness in one place: the realistic machine on the counter. The UI stays quiet.

Review against the brief: a dark green background + one bright accent is close to the
"dark page + single acid accent" default. It's kept because it is the actual shop wall the machine
stands against (lit, with a vignette and a counter), and the accent is marigold, which is tied to
the festive Indian setting rather than picked as a neon highlight.

## Work

1. **Blender machine (headless `blender -b -P`)** - `machine-pipeline/build_machine.py`:
   enamel body with bevels, chrome collar where the globe sits, chrome base ring and feet,
   coin-mechanism plate, chrome knob with grip ridges (separate node so code can turn it),
   chute mouth with flap, tray. Same dimensions as the current physics (BASE_Y 1.2, knob at
   (0, 0.78, 1.1), tray at z 1.1-1.6). Export `public/models/machine.glb` (Draco/meshopt not
   needed, small). Render a preview PNG in Blender to check it.
2. **Stage** - shared `three/stage/Stage.tsx`: ACES tone mapping (drop `flat`), studio
   environment built from drei `Lightformer`s (no HDRI download, works offline), warm key light
   with soft shadows, cool rim light, wooden counter top (wood texture generated in code), back wall
   with vignette, `ContactShadows` under the machine and the character.
3. **Glass and papers** - globe: `meshPhysicalMaterial` with clearcoat, IOR, env reflections and a
   thin chrome lid that follows the globe radius. Papers: rounded folded chits with a paper-fibre
   texture and roughness, crease line.
4. **UI** - Baloo 2 fonts, new tokens, buttons inherit font, marigold primary / paper secondary,
   SVG icon settings bar, paper-slip bubble with a tail, option list as paper chits, editor as a
   paper sheet, loading screen on the wall color. Visible focus rings, reduced motion respected.
5. **Character** - stand her on the counter with a contact shadow and the same lighting rig.
6. **Check** - lint, build, fairness test; screenshots at 390x844 and 1440x900 through the whole
   flow; compare with the before shots.

Out of scope: replacing the character model (needs a better source model or Mixamo).

## Done (2026-12-23)

- Machine built in Blender (`machine-pipeline/build_machine.py`) -> `public/models/machine.glb`, plus
  a baked wood texture -> `public/textures/counter-wood.jpg`. Knob is its own node and still turns.
- Shared lighting in `three/stage/Stage.tsx` (Lightformer studio environment, shadowed key light,
  rim light, wooden counter, contact shadows). Glass uses an additive reflection shell instead of
  transmission: on a transparent canvas the transmission pass clears to half-white and goes milky.
- Waiting papers float in front of the counter edge (z 2.3) and are projected back to the machine's
  plane for the drop test, so they sit where they did on screen before.
- UI: tokens, Baloo 2 family, paper-slip bubbles and cards, SVG settings icons, marigold buttons.
- Character replaced by Dev4's request with the CC0 Quaternius "Casual" host (see
  `character-pipeline/README.md`).

## Handmade paper + single drop (2026-12-23, Dev4 request)

- One handmade cotton-paper texture (`public/textures/handmade-paper.jpg`, generated by
  `scripts/handmade-paper.html`) is used by the 3D chits, the answer sheet and every UI paper slip.
- UI slips get torn (deckled) edges from the `#deckle` SVG filter in `index.html`, applied to a
  `::before` sheet layer so text stays sharp. The answer sheet's torn edge is drawn in
  `utils/paperTexture.ts` (transparent outside, `alphaTest` in RevealPaper); its back shows the ink faintly.
- Chits are two thin leaves folded at the top (visual only; physics box unchanged).
- Bug: a second paper could follow the first through the hole before the gate closed (15-55% of spins
  in simulation). `keepOthersInside` in MachineScene sends other papers in the opening back up the
  moment one is chosen; `npm run fairness` now also counts double drops and fails on any.
