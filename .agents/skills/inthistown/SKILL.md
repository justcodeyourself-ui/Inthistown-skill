---
name: inthistown
description: >-
  InThisTown 3D Roblox Animation Studio. Build, direct, animate, and render 9:16
  (1080x1920 @ 30fps, 30-72s) Roblox-style 3D storytelling Shorts and animations
  using DirectedShort, 42 procedural R6 poses, 57 faces, 22 cast presets, and
  Sculta (sculta-3d WASM) to auto-create any missing 3D characters or props.
---

# InThisTown — 3D Roblox Animation Studio

This is our studio pipeline for building full-quality 3D Roblox animations and Shorts.
Follow these steps in exact order so any model (fast/lightweight or flagship) produces
clean, deterministic, zero-clipping 3D animations on the first pass.

## Before You Start (Mandatory)
1. Read `context.md` and `todo.md` at the project root (`agent-task-workflow`).
2. Add or update your active task in `todo.md` (`In progress`).
3. Load `think-check` before writing scene code, and `inthistown-render` before rendering.
4. For multi-agent runs, split work across `.agents/subagents/`:
   `story-voice-agent` || `sculta-modeler-agent` -> `character-animator-agent` + `town-scene-agent` -> `qa-render-agent`.

## Read Order (Only Read What You Need)
| Need | File |
|---|---|
| Exact file paths | `references/00-paths.md` |
| Writing a story / beats / SFX | `references/10-story.md` |
| Kokoro TTS, cues, captions | `references/20-voice.md` |
| Scene, camera presets, shots | `references/30-scene.md` |
| Characters, 57 faces, 42 poses, Sculta | `references/40-characters.md` |
| Skyboxes, materials, locations | `references/50-environments.md` |
| Stills, render, mux, ffprobe | `references/60-verify-render.md` |

## Slugs Are the Contract
One lowercase kebab-case slug per animation (`one-dollar-law`):
- `stories/<slug>.json` — story + beats + SFX tags
- `public/audio/<slug>.wav` — Kokoro TTS (`am_adam`) + SFX + BGM mix
- `src/data/<slug>-cues.json` — word captions + `beatTimings`
- `src/scenes/<PascalCase>Short.tsx` — `<DirectedShort />` scene component
- `out/stills/<slug>/` — verification frames
- `out/<slug>.mp4` — final 1080x1920 @ 30fps MP4

## Missing 3D Character or Prop? Auto-Create It with Sculta
Never settle for a flat box or skip a needed character/prop:
1. First check `CHARACTER_PRESETS` (22 archetypes), `SCULTA_CHARACTERS` (`cyber_knight`, `blox_bot`, `king_mayor`), and `READY_CHARACTERS` (13 R6/R15 models) in `src/assets/catalog.ts`.
2. If the story needs a character or prop that does NOT exist yet, create it immediately in <50ms with Sculta:
   ```powershell
   node scripts/sculta-build.mjs --ensure <snake_case_name> --color "<hex_or_rgb>" --accent "<hex_or_rgb>" --hat <crown|visor|helmet|tophat|none> --preview
   ```
   Or write a `.sculta` script and compile it:
   ```powershell
   node scripts/sculta-build.mjs --file <model.sculta> --out public/assets/sculta/props/<name>.glb --preview out/sculta/<name>.png
   ```
3. Drop it straight into `DirectedShort` `CAST` with `{sculta: '<snake_case_name>', face: 'smug'}` or `<ScultaCharacter model="<snake_case_name>" pose="talk" />`.

## 6-Step Production Pipeline (In Order)
1. **Scaffold**:
   ```powershell
   node scripts/new-short.mjs <slug> --title "Your Title"
   ```
2. **Write Story (`stories/<slug>.json`)**:
   - 12-34 beats, opens with `In this town` or `In this world`.
   - Keep every beat <= 5.0s, total duration 30-72s, no emojis in text or props.
3. **Generate Voice & Cues**:
   ```powershell
   python scripts/generate-kokoro-tts.py --script stories/<slug>.json --out-wav public/audio/<slug>.wav --out-json src/data/<slug>-cues.json
   ```
4. **Direct the 3D Scene (`src/scenes/<PascalCase>Short.tsx`)**:
   - Use `<DirectedShort />` (single-pass `gl.render`, `defaultPoseSpeed={1.2}`, automatic smooth pose blending, automatic speaker framing, automatic actor gating).
   - Assign every beat in `BEATS` with `camera` (`speakerMcu`, `twoShot`, `establishing`, `lowAngle`, `orbit`, `dollyZoom`, `custom`), `actors` (`pos`, `moveTo`, `rot`, `pose`, `poseSpeed`, `face`, `faceOverlay`), and `shake` on impacts.
   - Match `pose` (42 animations) and `face` (57 expressions) to the exact emotion of the spoken line.
   - Keep characters >= 2.6 units apart standing, >= 3.2 gesturing/moving.
5. **Think-Check & Typecheck**:
   - Run the `think-check` skill checklist and `npx.cmd tsc --noEmit`.
6. **Verify & Render**:
   - Run the `inthistown-render` skill (`verify-short.mjs`, stills inspection, MP4 render + `ffprobe`, update `todo.md` and `context.md`).

## Non-Negotiable Quality Rules
- Captions only (`<ShortsHUD />`). No floating UI cards, badges, or Unicode emojis.
- Cut every 3-5 seconds with continuous camera drift (handled automatically by `cameraPresets`).
- Cut to the speaker on every dialogue beat.
- Rich surfaces (`<NoiseMaterial />`) and painted 360 skies (`<RobloxSkybox />`) on every exterior.
- Timing always derives from `cuesData.durationInFrames` and `cuesData.beatTimings`.
