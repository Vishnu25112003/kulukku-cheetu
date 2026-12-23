# Phase 04 — Paper Creation

**Goal:** Let the user create one paper per option by typing or handwriting, and edit or delete papers before spinning.
**Depends on:** [[Phase 00 - Project Setup]], [[Phase 01 - Language Selection and i18n]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Typing or handwriting, user chooses (Q4)
- Minimum 2 papers, no maximum (Q5)
- Edit and delete before spinning (Q28)
- Papers are folded, then dragged into the globe (Q24 — drag handled in Phase 05)

---

## 2. Paper Data Model

```
Paper {
  id: string
  type: 'text' | 'handwriting'
  text?: string          // for typed papers
  imageData?: string     // PNG for handwritten papers
  inGlobe: boolean       // false until dragged into the globe
  createdAt: number
}
```

---

## 3. Tasks

1. **Add paper button** — opens the paper editor.
2. **Paper editor**
   - Toggle: Type / Write.
   - **Type mode:** text input, supports all six scripts, character limit to fit the paper (PROPOSED limit — set during design).
   - **Write mode:** drawing canvas (finger or mouse), pen + eraser + clear. Save as PNG.
   - Buttons: Save, Cancel.
3. **Paper list / tray**
   - Shows all papers as small cards (text preview or handwriting thumbnail).
   - Each card: Edit, Delete.
4. **Fold animation**
   - After saving, the paper plays a fold animation and becomes a small folded paper ready to drag.
5. **Edit rules**
   - Papers can be edited or deleted before spinning.
   - If a paper is already in the globe, editing takes it out of the globe first. (PROPOSED — needs approval)
6. **Minimum check**
   - Spin is disabled until at least 2 papers are in the globe; show a friendly message.
7. **Character guidance**
   - Character points at the add button and says a short hint (lines from Phase 01 list).

---

## 4. Acceptance Criteria

- [ ] User can add typed and handwritten papers
- [ ] All six scripts type correctly
- [ ] Handwriting works smoothly with finger on phone
- [ ] Edit and delete work
- [ ] Spin blocked with fewer than 2 papers
- [ ] Folded papers appear ready to drag

---

## 5. Open Items

- Typed text length limit
- Paper styling (colors / textures)
- Editing a paper already in the globe (proposal above)

---

## 6. Approval Gate

- [ ] Dev4 approves editor UI
- [ ] Dev4 decides on open items
- [ ] Dev4 approves moving to [[Phase 05 - Gumball Machine and Drag In]]
