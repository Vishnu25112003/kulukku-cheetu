# Chit Pick Decision Site â€” Project Overview

> Working name: **TBD** (name decided later)
> Status: Built through Phase 13 (testing). Needs Dev4: site name, hosting, real character model, real-device and native-speaker checks. See [[launch-and-testing]].
> App code: ../app (see its README).
> Source of truth: Dev4's confirmed flow (Q1â€“Q36). Anything marked **PROPOSED** is a suggestion and needs Dev4's approval before it becomes part of the plan.

---

## 1. Concept

People struggle to choose between options. The user writes each option on a paper, folds it, drags it into a gumball-machine globe, spins the knob, and one paper drops out through the hole. A cartoon 3D character presents the result.

---

## 2. Confirmed Flow (Dev4)

1. **Language pick** â€” on first visit, the user picks a language.
2. **Landing** â€” the 3D character explains the site's purpose (voice + text bubble). Content must be attractive (final copy still to be written).
3. **Write papers** â€” one paper per option, by typing or handwriting (user chooses). Minimum 2, no maximum. Edit and delete allowed before spinning.
4. **Drop into globe** â€” the user drags each folded paper into the gumball machine globe.
5. **Spin** â€” the user turns the knob (drag/tap) or shakes the phone (knob is the fallback).
6. **Drop** â€” real physics decides which paper reaches the hole and drops out.
7. **Reveal** â€” the paper unfolds automatically; the character reacts and reads it.
   - Typed paper â†’ character reads the text aloud.
   - Handwritten paper â†’ paper is shown; character says a general line ("This is your answer!").
8. **Next actions** â€” start fresh / spin again with the same papers / remove picked paper and spin again (elimination) / share result as an image card.

---

## 3. Confirmed Decisions

| # | Topic | Decision |
|---|-------|----------|
| Q1 | Character type | Cartoon-style 3D figure |
| Q2 | Character speech | Voice + text bubble |
| Q3/Q14 | Languages | English, Tamil, Hindi, Telugu, Malayalam, Kannada |
| Q4 | Writing input | Typing and handwriting, user chooses |
| Q5 | Paper count | Min 2, no limit |
| Q6 | Container | Gumball machine only (original design, not copied from any cartoon) |
| Q7 | Spin method | Knob drag/tap + shake phone (knob fallback) |
| Q8 | Reveal | Paper unfolds automatically, character reacts and reads |
| Q9 | Handwritten result | Paper shown, character says a general line |
| Q10 | Accounts | No login, fully anonymous |
| Q11 | After result | Start fresh, spin again, elimination, share |
| Q12 | Devices | Mobile-first |
| Q13 | Share format | Image card (WhatsApp / Instagram) |
| Q16 | Money | Completely free |
| Q17 | Stack | React + React Three Fiber (Three.js) |
| Q18 | Character source | AI-generated 3D model |
| Q19 | Animation | Full body animations + lip sync |
| Q20 | Lip sync level | Simple (mouth moves with voice loudness) |
| Q21 | Save progress | Saved on device, no login |
| Q22 | Sound | Background music + SFX (spin, drop, unfold), user toggle |
| Q24 | Into globe | User drags each folded paper |
| Q25 | Randomness | Real physics decides |
| Q26 | Low-end phones | Auto-lower 3D quality, same flow |
| Q27 | Language choice | User picks on first visit |
| Q28 | Edit papers | Edit and delete before spinning |
| Q30 | Install | PWA, works offline |
| Q31 | Crowded globe | Globe grows + soft warning after a set number (more still allowed) |
| Q32 | Share card | Character, result text, site name/link |
| Q33 | Handwritten share | Handwritten paper image on the card |
| Q34 | Elimination end | Last paper auto-announced as final answer |
| Q35 | Audience | Everyone (all ages) |
| Q36 | Tracking | None |

---

## 4. Open Decisions (decide later)

| Item | When | Notes |
|------|------|-------|
| Voice setup (Q15) | [[Phase 08 - Voice and Lip Sync]] | Decide after testing. Constraints: simple lip sync needs real audio; offline mode needs cached audio or browser voice. |
| Site name (Q23) | Before [[Phase 03 - Landing and Intro]] content final | Needed for share card + PWA manifest |
| Hosting (Q29) | [[Phase 13 - Testing Polish and Launch]] | Must serve HTTPS (shake sensor + PWA need it) |
| Soft-warning paper count | [[Phase 05 - Gumball Machine and Drag In]] | Set during testing |
| Paper styling | [[Phase 04 - Paper Creation]] | Colors / textures |
| Music & SFX source | [[Phase 10 - Music and Sound Effects]] | Must be free-to-use licensed |
| Accessibility extras | [[Phase 13 - Testing Polish and Launch]] | Screen reader, text size |

---

## 5. Phase Index

| Phase | File | Depends on |
|-------|------|-----------|
| 00 | [[Phase 00 - Project Setup]] | â€” |
| 01 | [[Phase 01 - Language Selection and i18n]] | 00 |
| 02 | [[Phase 02 - 3D Character Pipeline]] | 00 |
| 03 | [[Phase 03 - Landing and Intro]] | 01, 02 |
| 04 | [[Phase 04 - Paper Creation]] | 00, 01 |
| 05 | [[Phase 05 - Gumball Machine and Drag In]] | 04 |
| 06 | [[Phase 06 - Spin and Physics Drop]] | 05 |
| 07 | [[Phase 07 - Result Reveal]] | 02, 06 |
| 08 | [[Phase 08 - Voice and Lip Sync]] | 02, 03, 07 |
| 09 | [[Phase 09 - After Result Actions and Share]] | 07 |
| 10 | [[Phase 10 - Music and Sound Effects]] | 06, 07 |
| 11 | [[Phase 11 - Local Save and PWA Offline]] | 04, 09 |
| 12 | [[Phase 12 - Performance and Adaptive Quality]] | 06 |
| 13 | [[Phase 13 - Testing Polish and Launch]] | All |

---

## 6. Approval Gate Rule

Every phase ends with an **Approval Gate**. The next phase starts only after Dev4 approves. Any PROPOSED item inside a phase must be approved, changed, or rejected by Dev4 before implementation.

