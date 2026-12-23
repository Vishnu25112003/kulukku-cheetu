# Phase 08 — Voice and Lip Sync

**Goal:** Test free voice options, decide the voice setup, and connect simple lip sync.
**Depends on:** [[Phase 02 - 3D Character Pipeline]], [[Phase 03 - Landing and Intro]], [[Phase 07 - Result Reveal]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Voice + text bubble (Q2)
- Six languages (Q14)
- Free voice options only (Q15 — exact setup decided after testing)
- Simple lip sync: mouth moves with voice loudness (Q20)
- Site works offline as a PWA (Q30)

---

## 2. Two Kinds of Speech

| Kind | Example | Text known in advance? |
|------|---------|------------------------|
| Fixed lines | Intro, hints, "This is your answer!" | Yes |
| Dynamic lines | Reading a typed result | No (user text) |

---

## 3. Options to Test

| Option | Fixed lines | Dynamic lines | Lip sync (loudness) | Offline |
|--------|-------------|---------------|---------------------|---------|
| A. Browser voice (Web Speech API) | Yes | Yes | **No** — browser voice audio can't be measured; mouth uses a generic talking loop | Depends on phone |
| B. Pre-recorded fixed lines (generated once with a free Indian-language TTS model, e.g. AI4Bharat Indic Parler TTS) | Yes | No | Yes | Yes (cached) |
| C. Self-hosted free TTS server (same models) | Yes | Yes | Yes | **No** — needs internet |

---

## 4. Testing Tasks

1. Test browser voice on several Android phones and iPhones for all six languages. Record which voices exist.
2. Generate sample fixed lines with a free Indian-language TTS model; check quality per language.
3. If considering Option C: test speed and hosting needs of a self-hosted model.
4. Fill in the results table below.
5. **Dev4 decides the final voice setup.**

### Test Results

| Device / Browser | en | ta | hi | te | ml | kn |
|------------------|----|----|----|----|----|----|
| _TBD_ | | | | | | |

---

## 5. Lip Sync Tasks

1. For audio files: play through Web Audio; measure loudness every frame; map it to the mouth-open value (0–1) from Phase 02.
2. Smooth the value so the mouth doesn't jitter.
3. For browser voice (if used): play a generic talking mouth loop while speaking, stop when speech ends.

---

## 6. Voice Manager (code module)

- `speak(lineId | text, language)` → picks the right source based on the final decision.
- Always shows the text bubble, even if voice fails.
- Respects the user's sound settings (Phase 10).

---

## 7. Acceptance Criteria

- [ ] Test results table completed
- [ ] Dev4 has chosen a voice setup
- [ ] Character speaks in all six languages (or falls back to text bubble)
- [ ] Mouth moves with voice
- [ ] Offline behavior matches the chosen setup

---

## 8. Approval Gate

- [ ] **Dev4 decides the voice setup (Q15)**
- [ ] Dev4 approves voice quality per language
- [ ] Dev4 approves moving to [[Phase 09 - After Result Actions and Share]]
