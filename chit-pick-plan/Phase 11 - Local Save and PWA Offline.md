# Phase 11 — Local Save and PWA Offline

**Goal:** Save the user's progress on the device and make the site installable and usable offline.
**Depends on:** [[Phase 04 - Paper Creation]], [[Phase 09 - After Result Actions and Share]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- No login, fully anonymous (Q10)
- Papers saved on the device if the site is closed midway (Q21)
- Installable PWA that works offline (Q30)
- No tracking (Q36)

---

## 2. Local Save Tasks

1. Save to the device (PROPOSED: IndexedDB, because handwriting images can be large):
   - Papers (text + handwriting images)
   - Which papers are in the globe
   - Language
   - Music / SFX settings
2. On reopen: restore papers and continue from the writing/machine screen.
3. "Start fresh" clears saved papers.
4. Nothing is sent to any server.

---

## 3. PWA Tasks

1. Web app manifest: name (TBD), icons, theme color, portrait orientation.
2. Service worker caching:
   - App code, fonts, 3D models (high + low), music, SFX
   - Voice files if the chosen setup uses pre-recorded lines (Phase 08)
3. Install prompt / "Add to Home Screen" hint (PROPOSED).
4. Update flow: when a new version is available, update on next open.

---

## 4. Offline Behavior

| Feature | Offline |
|---------|---------|
| Write papers, spin, reveal | Works |
| Music & SFX | Works (cached) |
| Character voice | Depends on Phase 08 decision |
| Share card | Card is created offline; sending needs internet |

---

## 5. Acceptance Criteria

- [ ] Closing and reopening keeps papers
- [ ] App installs on Android and iPhone home screens
- [ ] Full flow works in airplane mode (except voice, depending on setup)
- [ ] No network requests to tracking or analytics services

---

## 6. Approval Gate

- [ ] Dev4 approves storage approach
- [ ] Dev4 approves moving to [[Phase 12 - Performance and Adaptive Quality]]
