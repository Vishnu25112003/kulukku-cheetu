# Character Design Brief (Phase 02, PROPOSED — needs Dev4 approval)

## Design
- **Style:** cartoon, rounded, soft shapes. Friendly for all ages. Original design, no resemblance to existing characters.
- **Body:** humanoid, two arms, two legs, clearly separate head. Chunky, simple proportions (large head, short limbs) so auto-rigging works.
- **Colors:** warm coral body (#ff6b4a), blue trousers, light skin tone, matches the app's cream and coral theme.
- **Face:** big simple eyes, small nose, **mouth as a separate, clearly visible area** so it can open and close for lip sync.
- **Personality:** cheerful, a bit playful host. Never scary or sarcastic.
- **Pose:** T-pose or A-pose, neutral face, mouth closed.

## Generator prompt (starting point)
> Cute original cartoon character, humanoid, big round head, simple rounded body, coral shirt, blue trousers, friendly smiling face with a clearly defined mouth, full body, T-pose, clean topology, game-ready, no accessories on the hands.

## Steps that need external tools (Dev4 or a Blender user)
1. Generate several options with an AI 3D tool, pick one. Check its license allows public/commercial use.
2. Blender cleanup: fix geometry, decimate to targets, make a `mouthOpen` shape key or `Jaw` bone.
3. Rig (Mixamo or the generator's rigger) and add these clips, named exactly: `idle`, `wave`, `talk`, `point`, `excited`, `think`, `celebrate`.
4. Export two `.glb` files (Draco/meshopt compressed): `public/models/character-high.glb` and `character-low.glb`.
5. In `app/src/three/character/types.ts` set `CHARACTER_MODELS = { high: '/models/character-high.glb', low: '/models/character-low.glb' }`.

The loader finds clips by name (exact or contains) and falls back to `idle`. The mouth is driven by a morph target named like `mouthOpen`/`jawOpen`, or a bone with `jaw` in its name.

## Performance targets (PROPOSED)
| Item | High | Low |
|------|------|-----|
| Triangles | ≤ 30k | ≤ 10k |
| Texture size | 1024px | 512px |
| File size | ≤ 3 MB | ≤ 1 MB |
