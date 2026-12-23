# Character pipeline

Turns `WhiteWeddingDressGirl.fbx` (static T-pose, ~970k triangles) into the rigged, animated
`app/public/models/character-{high,low}.glb`. Tools: Chrome (via puppeteer-core) + three.js from
`app/node_modules`, and gltf-transform + meshoptimizer (`npm i puppeteer-core @gltf-transform/core
@gltf-transform/extensions @gltf-transform/functions meshoptimizer` in a work folder).

1. Serve files: `node serve.mjs 5199 /=<this folder> /three=<app>/node_modules/three /model=<folder with the .fbx and WhiteWeddingDressGirl.fbm/> /out=<out folder>`
   (in Git Bash set `MSYS_NO_PATHCONV=1` first).
2. `export.html` - loads the FBX, turns it to face +Z, scales to 2.1 units, writes `raw-1024.glb` / `raw-512.glb`
   (`node view.mjs export.html ...` or open it and call `build(1024)` / `build(512)`).
3. `node simp.mjs raw-1024.glb simp-high.glb 0.1 0.002` and `node simp.mjs raw-512.glb simp-low.glb 0.03 0.02`.
4. `rig.js` - skeleton (16 bones), skin weights by body region, `mouthOpen` morph, and the 7 clips
   (idle, talk, wave, point, excited, think, celebrate). Tune poses there; check with
   `rigpreview.html?t=0.25&view=upper` (renders every clip + mouth closed/open).
5. `rigexport.html` writes `rig-high.glb` / `rig-low.glb`; then `node pack.mjs rig-high.glb character-high.glb`
   (and low) and copy into `app/public/models/`.

## Current character (2026-12-23): Quaternius "Casual" host

The WhiteWeddingDressGirl model was replaced (its old GLBs are kept in `old-character/`).

- Source: Quaternius **Ultimate Modular Women** pack, `Individual Characters/glTF/Casual.gltf`,
  **CC0** (see `quaternius-women/License.txt`). Pack page: https://quaternius.com/packs/ultimatemodularwomen.html
  (Google Drive blocks anonymous downloads when busy; download it in a signed-in browser).
- Build: `blender -b --factory-startup -P build_host.py -- quaternius-women/Casual.gltf out-host --preview`
  then copy `out-host/character-*.glb` to `app/public/models/`.
- What the script does: welds the flat-shaded faces and smooth-shades them, subdivides body/legs/feet
  once for the high version (not the head, which keeps its nose and brows), adds a modelled mouth with a
  `mouthOpen` shape key on the Head bone, renames clips to idle/talk/wave/point/excited/think/celebrate,
  and scales her to 2.1 units. `--preview` writes a full-body render and mouth closed/open close-ups.
- The app layers hop/lean/turn/spin (`BODY_POSES` in CharacterModel.tsx) on top of the clips, so the
  shared clips still read as different moods.
