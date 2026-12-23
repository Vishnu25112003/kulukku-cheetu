# Phase 05 — Gumball Machine and Drag In

**Goal:** Build the 3D gumball machine and let the user drag each folded paper into the globe.
**Depends on:** [[Phase 04 - Paper Creation]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Gumball machine only (Q6b), original design
- User drags each folded paper into the globe (Q24)
- Globe grows as papers are added + soft warning after a set number, more still allowed (Q31)

---

## 2. Machine Parts

| Part | Purpose |
|------|---------|
| Glass globe | Holds the papers; transparent |
| Base / body | Holds the knob and hole |
| Knob | Spun by the user (Phase 06) |
| Hole / chute | Where one paper drops out |
| Tray | Where the dropped paper lands |

---

## 3. Tasks

1. **Model the machine**
   - Model in Blender or build from simple shapes in code. Original colors and style.
   - Export `.glb` (high + low quality versions for Phase 12).
2. **Physics colliders**
   - Globe: inner collider so papers stay inside.
   - Hole: a narrow opening at the bottom of the globe.
   - Tray: catches the dropped paper.
3. **Folded paper 3D object**
   - Small folded paper mesh with a physics body.
   - Each paper is unique in the store (linked by `id`).
4. **Drag into globe**
   - Folded papers sit in a tray/area near the machine.
   - User drags a paper with a finger; drop it over the globe opening → paper falls into the globe with physics.
   - Dropped outside → paper returns to its place.
5. **Globe grows**
   - Globe size scales up step by step as paper count rises, so papers have room.
   - Camera zooms out smoothly to keep the whole machine on screen.
6. **Soft warning**
   - After a set number of papers, show a friendly warning (e.g. "That's a lot of papers! The spin may be slower."). User can still add more.
   - Exact number decided during testing.
7. **Character guidance**
   - Character points to the globe and says a drag hint.

---

## 4. Acceptance Criteria

- [ ] Machine renders well on phone screens
- [ ] Drag works smoothly with one finger
- [ ] Papers fall into the globe and settle naturally
- [ ] Globe grows and camera adjusts with more papers
- [ ] Soft warning appears after the set number

---

## 5. Open Items

- Soft warning paper count (testing)
- Machine color/style

---

## 6. Approval Gate

- [ ] Dev4 approves machine design
- [ ] Dev4 approves drag interaction
- [ ] Dev4 approves moving to [[Phase 06 - Spin and Physics Drop]]
