---
name: inthistouwnskill
description: >-
  Slash-command entry point (/inthistouwnskill) for InThisTown 3D Roblox
  Animation Studio. Takes any story prompt and executes the fast, Blender-quality
  3D Roblox animation pipeline end-to-end with DirectedShort, 42 poses, 57 faces,
  textured character assets, directional shadows and camera-space overlap checks.
---

# /inthistouwnskill â€” Fast Blender-Quality 3D Roblox Animation

When the user invokes `/inthistouwnskill <prompt>` (or `/inthistown <prompt>`), treat everything
after the command as the story/animation prompt and execute this fast-track pipeline
immediately without asking unnecessary clarifying questions.

## Multi-Subagent Orchestration (Parallel & Staged)

For complex or full-production Shorts, delegate across the 5 specialized subagents in `.agents/subagents/`:
- **Stage 1 (Parallel)**: `story-voice-agent` (story + Kokoro TTS + cues) || `sculta-modeler-agent` (auto-build any missing 3D characters/props via `sculta-3d` WASM, zero Blender).
- **Stage 2 (Parallel / Co-directed)**: `character-animator-agent` (`CAST`, 42 poses, 57 faces, spacing) + `town-scene-agent` (3D town/interior sets, 3-point lighting, `cameraPresets`).
- **Stage 3 (Gate & Ship)**: `qa-render-agent` (`think-check`, `tsc --noEmit`, `verify-short.mjs --stills`, MP4 render/mux, `ffprobe`, `todo.md` + `context.md`).

## Fast-Track Execution (Zero-Fail Order)

1. **Sync Memory (`todo.md` + `context.md`)**
   - Read `context.md` and `todo.md`. Add the new Short slug to `todo.md` under `In progress`.

2. Install the bundled stage and apply the DirectedShort integration from [the asset-stage workflow](../inthistown/references/asset-stage.md).

   **Scaffold (`1 command`)**
   ```powershell
   node scripts/new-short.mjs <slug> --title "<Title>"
   ```

3. **Write Story (`stories/<slug>.json`) & Synthesize Voice (`1 command`)**
   - 12-34 beats, opens with `In this town` or `In this world`, every beat <= 5.0s, zero emojis.
   - Run Kokoro TTS:
     ```powershell
     python scripts/generate-kokoro-tts.py --script stories/<slug>.json --out-wav public/audio/<slug>.wav --out-json src/data/<slug>-cues.json
     ```

4. **Cast textured models and check the shot**
   - Follow [the asset-stage workflow](../inthistown/references/asset-stage.md) before scaffolding. Install the GLBs, connect the blocking check, and render the portable or Studio reference.
   - Use actual Studio outfits, face decals and fitted hair for speaking leads. Approve a front and three-quarter close-up. Use the bundled courier or mechanic where appropriate. Replace generic blocking models before delivery.

5. **Direct Blender-Quality 3D Scene (`src/scenes/<PascalCase>Short.tsx`)**
   - Use `<DirectedShort />` (already configured with **ACES Filmic tone mapping**, **3-point Blender studio rim lighting**, **2048px soft shadows**, **6-frame smooth pose blending**, **single-pass `gl.render()`**, and `defaultPoseSpeed={1.25}`).
   - Cast via `CHARACTER_PRESETS` (22 archetypes) or `{sculta: '<name>'}`.
   - Direct every beat in `BEATS` using:
     - **42 Animations (`PoseName`)**: `idle`, `walk`, `run`, `sprint`, `talk`, `wave`, `shocked`, `point`, `sit`, `panic`, `celebrate`, `sneak`, `angry`, `crossArms`, `facepalm`, `cry`, `salute`, `handsUp`, `collapse`, `shrug`, `clap`, `jump`, `fall`, `dance`, `spin`, `nod`, `shakeHead`, `think`, `laugh`, `sleep`, `tired`, `bow`, `flex`, `punch`, `kick`, `block`, `crouch`, `climb`, `swim`, `pray`, `cheer`, `stumble`.
     - **57 Faces (`FACE_EMOTIONS`)** + **9 Face Overlays (`FACE_OVERLAYS`)** matched to every line's emotion.
     - **7 Camera Presets**: `speakerMcu`, `twoShot`, `establishing`, `lowAngle`, `orbit`, `dollyZoom`, `custom` + `shake` on impact beats.
   - Keep characters >= 2.6 units apart standing, >= 3.2 gesturing/moving.

6. **Think-Check & Render (`think-check` + `inthistown-render`)**
   - Run `npx.cmd tsc --noEmit` and `node scripts/verify-short.mjs <slug> --stills`.
   - Inspect stills for framing, spacing, and captions.
   - Render MP4: `npx.cmd remotion render src/index.ts <CompositionId> out/<slug>.mp4 --gl=angle` (or `--sequence` + `node scripts/mux-frames.mjs <slug>` if needed).
   - Verify with `ffprobe` and mark `[x]` in `todo.md`.

For full reference tables, see `.agents/skills/inthistown/SKILL.md` and its `references/` directory.
