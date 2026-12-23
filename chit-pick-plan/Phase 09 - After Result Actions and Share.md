# Phase 09 — After Result Actions and Share

**Goal:** Give the user the confirmed next actions after a result, including sharing an image card.
**Depends on:** [[Phase 07 - Result Reveal]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Start fresh (Q11)
- Spin again with the same papers (Q11)
- Remove picked paper and spin again — elimination (Q11)
- Share result as an image card for WhatsApp / Instagram (Q11, Q13)
- Last paper in elimination is auto-announced as the final answer (Q34)
- Share card: character, result text, site name/link (Q32)
- Handwritten result: handwritten paper image on the card (Q33)

---

## 2. Actions

| Button | What happens |
|--------|--------------|
| Start fresh | Clear all papers; go back to paper writing |
| Spin again | Put the picked paper back in the globe; spin again |
| Remove & spin again | Remove the picked paper; spin with the rest |
| Share | Create image card and open the phone's share sheet |

---

## 3. Elimination Rules

1. After "Remove & spin again", the picked paper is removed.
2. If more than one paper remains → normal spin.
3. If exactly one paper remains → no spin; it is auto-announced as the final answer with the character's `celebrate` animation.

---

## 4. Share Card Tasks

1. Build the card on a canvas:
   - Character image (snapshot of the 3D character or a fixed pose render)
   - Result: typed text, or handwritten paper image
   - Site name + link (name TBD)
2. Card size suited to WhatsApp and Instagram stories (PROPOSED: portrait 1080 × 1920).
3. Share with the phone's native share sheet when supported; otherwise download the image.
4. Card text in the user's language.

---

## 5. Acceptance Criteria

- [ ] All four actions work
- [ ] Elimination ends with auto-announced final answer
- [ ] Share card looks good with typed and handwritten results
- [ ] Share works on Android and iPhone; download fallback works

---

## 6. Open Items

- Site name and link (needed on the card)
- Card size proposal

---

## 7. Approval Gate

- [ ] Dev4 approves share card design
- [ ] Dev4 approves moving to [[Phase 10 - Music and Sound Effects]]
