# Phase 12 — Performance and Adaptive Quality

**Goal:** Keep the same flow on all phones by lowering 3D quality automatically on weaker devices.
**Depends on:** [[Phase 06 - Spin and Physics Drop]]
**Back to:** [[00 - Project Overview]]

---

## 1. Confirmed Requirements

- Low-end phones: lower 3D quality automatically, keep the same flow (Q26)
- Mobile-first (Q12)

---

## 2. Quality Levels (PROPOSED)

| Setting | High | Medium | Low |
|---------|------|--------|-----|
| Character model | High GLB | High GLB | Low GLB |
| Machine model | High | High | Low |
| Shadows | On | Simple | Off |
| Glass effect | Realistic | Simple | Basic transparent |
| Screen resolution | Full | 0.75× | 0.5× |
| Physics steps | Normal | Normal | Reduced |

---

## 3. Tasks

1. Detect device capability at start (GPU info, screen size, memory hints).
2. Watch frame rate during use; if it stays low, step down a quality level automatically.
3. Load the right model versions for the level.
4. Many papers: simplify paper colliders and visuals as count grows.
5. Loading screen with progress while models load.
6. Test on at least one low-end, one mid-range, and one high-end phone.

---

## 4. Acceptance Criteria

- [ ] Smooth experience on a mid-range phone at High/Medium
- [ ] Low-end phone completes the full flow without crashing
- [ ] Quality drop happens automatically, no user action needed

---

## 5. Approval Gate

- [ ] Dev4 approves quality levels
- [ ] Dev4 approves moving to [[Phase 13 - Testing Polish and Launch]]
