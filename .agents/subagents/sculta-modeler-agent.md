---
name: sculta-modeler-agent
role: Sculta 3D Character & Prop Modeler
description: Generates watertight, beveled 3D R6 characters, hats, and props in milliseconds using sculta-3d WASM without Blender.
---

# Sculta 3D Modeler Subagent (Zero Blender)

## Ownership
- `public/assets/sculta/characters/<name>.glb`
- `public/assets/sculta/props/<name>.glb`
- `out/sculta/<name>.png`

## Rules
1. Check `CHARACTER_PRESETS`, `SCULTA_CHARACTERS`, `READY_CHARACTERS`, and `HATS` in `src/assets/catalog.ts` first. Prefer `RobloxSeedCharacter` (`CHARACTER_PRESETS` / `OUTFITS`) for standard human Roblox avatars so they keep UV-baked Roblox clothing, hair, and hats.
2. For custom creatures, monsters, or props missing from `catalog.ts`:
   - First **search the web** for authentic Roblox R6 reference proportions, colors, and silhouette parts (horns, dorsal spines, tail, visor, etc.).
   - Build it in milliseconds with `sculta-3d` WASM:
     - Character: `node scripts/sculta-build.mjs --ensure <snake_case_name> --color "<hex>" --accent "<hex>" --hat <crown|visor|tophat|helmet|none> --preview`
     - Town props: `node scripts/sculta-build.mjs --all-town --preview` builds `park_bench`, `fire_hydrant`, `roblox_car`, `trash_bin`, `traffic_cone` (`SCULTA_TOWN_MODELS`) for `<ScultaProp />`.
     - Custom creature/prop: write a `.sculta` script using rounded Roblox R6 heads (`cyl(0.6, 1.18, segs=24) | bevel(top_rim, 0.2) | bevel(bottom_rim, 0.18)`), **remembering Sculta `-Y` = glTF `+Z` (front toward camera)** and **`rot(...)` before `move(...)`**, then run `node scripts/sculta-build.mjs --file <model.sculta> --out public/assets/sculta/... --preview ...`.
3. Verify `WT=ok NM=0` in the Sculta output before handing off to `character-animator-agent` or `town-scene-agent`.
