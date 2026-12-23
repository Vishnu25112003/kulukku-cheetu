# Phase 07 — Result Reveal

**Goal:** Show the dropped paper as the answer, with the character reacting and reading it.
**Depends on:** [[Phase 02 - 3D Character Pipeline]], [[Phase 06 - Spin and Physics Drop]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Result is displayed through the 3D character (Part 3)
- Paper unfolds automatically, character reacts and reads (Q8)
- Handwritten result: paper shown, character says a general line like "This is your answer!" (Q9)

---

## 2. Reveal Sequence

1. Paper lands in the tray.
2. Camera moves toward the paper and character.
3. Paper unfolds automatically (animation).
4. Character plays `excited reaction`.
5. Result shown:
   - **Typed:** text shown large on the unfolded paper + in the text bubble; character reads it aloud.
   - **Handwritten:** handwriting image shown large on the unfolded paper; character says "This is your answer!" (voice + bubble).
6. After-result buttons appear ([[Phase 09 - After Result Actions and Share]]).

---

## 3. Tasks

1. Unfold animation for the paper (reverse of the fold in Phase 04).
2. Render typed text and handwriting image on the unfolded paper.
3. Camera transition between machine view and result view.
4. Character reaction + speak call (voice connected in Phase 08; text bubble works first).
5. Long text handling: shrink font to fit the paper.

---

## 4. Acceptance Criteria

- [ ] Typed results are readable in all six scripts
- [ ] Handwritten results are shown clearly
- [ ] Character reacts every time
- [ ] Sequence feels smooth on a mid-range phone

---

## 5. Approval Gate

- [ ] Dev4 approves reveal sequence
- [ ] Dev4 approves moving to [[Phase 08 - Voice and Lip Sync]]
