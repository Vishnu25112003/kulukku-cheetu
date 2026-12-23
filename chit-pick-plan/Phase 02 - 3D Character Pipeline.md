# Phase 02 — 3D Character Pipeline

**Goal:** Produce a web-ready, animated cartoon 3D character that can be loaded in React Three Fiber.
**Depends on:** [[Phase 00 - Project Setup]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Cartoon-style figure (Q1), AI-generated (Q18)
- Full body animations (Q19)
- Simple lip sync driven by voice loudness (Q20)
- Suitable for all ages (Q35)
- Must be an original design (no copyrighted characters)

---

## 2. Pipeline Steps

1. **Design brief**
   - Write a short description: body shape, colors, outfit, personality, friendly for all ages.
   - Keep it humanoid-ish (two arms, two legs, clear head) so auto-rigging works.
2. **Generate model**
   - Use an AI 3D generator. Generate several options and pick one.
   - Ask for a T-pose or A-pose if the tool supports it (rigging works better).
3. **Clean up (Blender)**
   - Fix broken geometry, reduce polygon count for mobile.
   - Separate the mouth / jaw area so it can move for lip sync.
4. **Rigging**
   - Auto-rig with a tool such as Mixamo or the generator's own rigging feature.
   - Check that the jaw or mouth can be moved — either a jaw bone or a "mouth open" shape key.
5. **Animations needed**

| Animation | Used in |
|-----------|---------|
| Idle (breathing, small sway) | All screens |
| Wave / greet | Landing |
| Talking gestures | Landing, result |
| Point at machine / papers | Write, machine screens |
| Excited reaction | Result reveal |
| Thinking / waiting | While spinning |
| Celebrate | Final answer in elimination mode |

6. **Export**
   - Export as `.glb` with animations included.
   - Compress (Draco / meshopt) and resize textures for mobile.
   - Make two versions: high and low quality (used in Phase 12).
7. **Load in app**
   - Load with drei `useGLTF` + `useAnimations`.
   - Build a small character controller: `play('wave')`, `play('idle')`, `setMouthOpen(0..1)`.

---

## 3. Performance Targets (PROPOSED)

| Item | High | Low |
|------|------|-----|
| Triangles | ≤ 30k | ≤ 10k |
| Texture size | 1024px | 512px |
| File size | ≤ 3 MB | ≤ 1 MB |

---

## 4. Acceptance Criteria

- [ ] Character loads on a real phone in a reasonable time
- [ ] All animations in the table play and blend smoothly
- [ ] Mouth can be opened/closed from code (value 0 to 1)
- [ ] High and low quality versions both exported

---

## 5. Risks

- AI-generated meshes may have messy geometry → budget time for Blender cleanup.
- Auto-rigging may fail on very stylized shapes → keep proportions simple.
- Check the AI tool's license allows commercial/public use.

---

## 6. Approval Gate

- [ ] Dev4 approves character design
- [ ] Dev4 approves performance targets
- [ ] Dev4 approves moving to [[Phase 03 - Landing and Intro]]
