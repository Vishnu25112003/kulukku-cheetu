# Phase 06 — Spin and Physics Drop

**Goal:** Spin the machine by knob or phone shake, and let real physics decide which paper drops out.
**Depends on:** [[Phase 05 - Gumball Machine and Drag In]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Spin by turning the knob (drag/tap) (Q7)
- Shake phone to spin, with knob as fallback (Q7)
- Real physics decides — whichever paper reaches the hole drops (Q25)

---

## 2. Tasks

1. **Knob — drag**
   - User drags in a circle around the knob; the knob rotates with the finger.
   - Rotation speed → mixing force inside the globe.
2. **Knob — tap**
   - A tap gives one fixed turn of the knob.
3. **Shake to spin**
   - Use the phone's motion sensor (DeviceMotion).
   - **iPhone:** must ask permission after a user tap → show a "Enable shake" button.
   - **Android:** usually works without a prompt.
   - Needs HTTPS.
   - If not supported or denied → hide shake and show knob only.
   - Laptop/desktop → knob only.
4. **Mixing**
   - Knob turns apply forces inside the globe so papers tumble.
   - Add small random starting pushes so every spin is different and fair.
5. **Drop logic**
   - The hole opens during/after the spin.
   - The first paper that passes through the hole sensor is the result.
   - Close the hole right after so only one paper drops.
6. **Safety rules**
   - If no paper drops within a time limit → automatically spin a little more.
   - Block extra spins while a spin is in progress.
7. **Fairness check (testing)**
   - Run many automated spins and count results per paper to confirm no paper is favored.
8. **Character during spin**
   - Character plays `thinking` / `waiting` animation.

---

## 3. Acceptance Criteria

- [ ] Knob drag and tap both spin the machine
- [ ] Shake works on supported phones; knob shown as fallback
- [ ] Exactly one paper drops per spin
- [ ] Fairness test shows no paper favored
- [ ] No stuck state (auto re-spin works)

---

## 4. Risks

- Physics with many papers may lag on budget phones → handled in [[Phase 12 - Performance and Adaptive Quality]].
- Thin paper shapes can pass through colliders at high speed → use simpler collider shapes for papers.

---

## 5. Approval Gate

- [ ] Dev4 approves spin feel (knob + shake)
- [ ] Dev4 reviews fairness test result
- [ ] Dev4 approves moving to [[Phase 07 - Result Reveal]]
