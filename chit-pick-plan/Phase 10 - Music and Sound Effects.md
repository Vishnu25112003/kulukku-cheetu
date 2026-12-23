# Phase 10 — Music and Sound Effects

**Goal:** Add background music and sound effects, with user on/off toggles.
**Depends on:** [[Phase 06 - Spin and Physics Drop]], [[Phase 07 - Result Reveal]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Background music + sound effects for spin, drop, unfold (Q22)
- User can toggle music/sounds on or off (Q22)

---

## 2. Sound List

| Sound | Trigger |
|-------|---------|
| Background music | Loops on all screens |
| Paper fold | Paper saved (Phase 04) |
| Paper drop-in | Paper enters globe (Phase 05) |
| Knob turn / spin | Spinning (Phase 06) |
| Paper drop | Paper exits hole (Phase 06) |
| Unfold | Result reveal (Phase 07) |
| Celebrate | Final answer in elimination (Phase 09) |
| UI tap | Buttons (PROPOSED) |

---

## 3. Tasks

1. Source free-to-use music and SFX (check licenses; keep a license record).
2. Audio manager: separate volume and toggle for music and SFX.
3. Lower music volume while the character is speaking.
4. Save toggle settings on the device (Phase 11).
5. Respect mobile rules: sounds start only after the first user tap.
6. Keep files small (compressed audio) for fast loading and offline cache.

---

## 4. Acceptance Criteria

- [ ] All sounds in the list play at the right time
- [ ] Music and SFX toggles work and are remembered
- [ ] Music ducks under the character's voice
- [ ] License record complete

---

## 5. Approval Gate

- [ ] Dev4 approves music and SFX choices
- [ ] Dev4 approves moving to [[Phase 11 - Local Save and PWA Offline]]
