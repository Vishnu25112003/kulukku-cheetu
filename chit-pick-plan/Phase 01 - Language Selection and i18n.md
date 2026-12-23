# Phase 01 — Language Selection and i18n

**Goal:** Let the user pick a language on first visit and show all text in that language.
**Depends on:** [[Phase 00 - Project Setup]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Languages: English, Tamil, Hindi, Telugu, Malayalam, Kannada (Q3, Q14)
- User picks language on first visit (Q27)
- Character speaks and shows text bubble in the chosen language (Q2)

---

## 2. Tasks

1. **Language screen**
   - Shown only when no language is saved on the device.
   - Six large buttons, each language written in its own script (e.g. தமிழ், हिन्दी, తెలుగు, മലയാളം, ಕನ್ನಡ, English).
   - On tap: save language to the device and go to Landing.
2. **Change language later**
   - A small language button in settings so the user can switch after the first visit. (PROPOSED — needs approval; the confirmed flow only says "picks on first visit".)
3. **i18n setup**
   - One JSON file per language in `src/i18n/locales/`.
   - Keys grouped by screen: `landing.*`, `write.*`, `machine.*`, `result.*`, `share.*`, `settings.*`, `warnings.*`.
4. **Fonts**
   - Load fonts that support all five Indian scripts (e.g. Noto Sans family). Include them locally so they work offline (Phase 11).
5. **Character lines list**
   - Create a list of every fixed line the character says (intro, "This is your answer!", reactions, elimination final). This list feeds the voice work in Phase 08.
6. **Translation**
   - Write English first, then translate. Native speaker review for each language before launch.

---

## 3. Key String Groups

| Group | Examples |
|-------|----------|
| landing | intro lines, start button |
| write | add paper, type / write toggle, edit, delete, minimum 2 message |
| machine | drag hint, spin hint, shake permission prompt, crowded warning |
| result | "This is your answer!", spin again, remove and spin, start fresh, share |
| settings | music, sound effects, language |

---

## 4. Acceptance Criteria

- [ ] First visit shows language screen; second visit skips it
- [ ] All six scripts render correctly on Android and iPhone
- [ ] Switching language updates all UI text
- [ ] No hard-coded UI text left in components

---

## 5. Open Items

- Native speaker reviewers for each language
- Whether to allow changing language later (PROPOSED above)

---

## 6. Approval Gate

- [ ] Dev4 approves language screen design
- [ ] Dev4 decides on the "change language later" proposal
- [ ] Dev4 approves moving to [[Phase 02 - 3D Character Pipeline]]
