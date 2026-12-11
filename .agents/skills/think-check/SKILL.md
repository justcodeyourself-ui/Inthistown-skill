---
name: think-check
description: >-
  Pre-build and pre-render verification checklist for InThisTown 3D Roblox
  animations. Designed so both lightweight and flagship models catch spacing,
  camera occlusion, missing 3D assets, pose/face mismatches, and TypeScript errors
  before rendering.
---

# Think-Check â€” Pre-Build & Pre-Render Gate

Run this checklist mentally and via commands before declaring any scene ready to render.

## 1. Context & Task Sync
- [ ] `context.md` read; conventions and known gotchas respected.
- [ ] `todo.md` updated with current task status (`in_progress` -> `done`).

## 2. Story & Audio Gate
- [ ] Story opens with `In this town` or `In this world`.
- [ ] Every beat is 0.5s - 5.0s; total duration 30s - 72s.
- [ ] Zero Unicode emojis in `stories/<slug>.json`, props, or textures.
- [ ] `public/audio/<slug>.wav` and `src/data/<slug>-cues.json` regenerated after any text edit.

## 3. Cast & Missing 3D Asset Gate
- [ ] Every character in `CAST` resolves to a valid `CHARACTER_PRESETS`, `SCULTA_CHARACTERS`, or `OUTFITS` + `HAIRSTYLES` + `HATS` key in `src/assets/catalog.ts`.
- [ ] Every lead has an approved textured close-up, visible facial features and fitted accessories. Inspect the ground shadow beneath each foot. Use the bundled stage as the visual baseline.
- [ ] New DirectedShort scenes use checkBlocking. Confirm every actor is registered. Review scenery, captions and hand contact at the widest gesture as well as at the cut.
- [ ] Every `face` key exists in `FACE_EMOTIONS` (57 faces) and every `pose` key exists in `PoseName` (42 animations).

## 4. Spatial & Camera Gate (No Clipping, No Back-of-Head)
- [ ] Characters in the same beat satisfy scale-aware spacing: `distXZ >= 1.5 * (scaleA + scaleB)` (`>= 3.0` for normal `scale=1` characters) and **`>= 2.1 * (scaleA + scaleB)`** (`>= 6.93` against a `scale=2.3` giant monster) across the entire `pos -> moveTo` path so swinging arms never clip.
- [ ] Giant characters (`scale > 1.5`) are placed in open zones (e.g. `RobloxTown` street `z = -3.8..+3.8`), never inside City Hall (`z = -15..-9.0`) or trees (`Â±9.2, -7.8`).
- [ ] Extras only appear in the beats they belong to (gated via `BEATS[beatId].actors`).
- [ ] **9:16 Frustum Fit**: `1080x1920` has `aspect = 0.5625` (`halfWidth = distance * tan(fov/2) * 0.5625`). For 3-person group shots, keep outer actors within `Â±3.1` with `fov: 58, distance >= 12.2`. For `twoShot` / `lowAngle` / `speakerMcu` with `scale > 1` monsters, let `DirectedShort` auto-scale distance & `lookAt.y` (or set `fov: 58â€“62`).
- [ ] No static holds: every shot uses a `cameraPresets` helper or `from` -> `to` interpolation.
- [ ] Face and pose match the line's emotion (never `laugh` under a scary line, never `idle` during action).

## 5. Technical Gate
- [ ] `npx.cmd tsc --noEmit` exits `0`.
- [ ] `node scripts/verify-short.mjs <slug>` passes all automated gates.
