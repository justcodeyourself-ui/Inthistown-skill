# Inthistown-skill

> **Note:** This is a vibecoded skill built for fast, deterministic 3D Roblox-style Shorts and animation authoring across lightweight and flagship AI coding models (DeepSeek, Gemini, Claude, Codex, Cursor).

---

## Render the reference shot

The skill includes two original textured Roblox-style characters and the Lantern Station set. The two-second portrait shot shows the cast, their ground shadows and the space between their gestures.

[Watch the reference shot](examples/lantern-station.mp4) · [See the Studio outfit example](examples/studio-cast.jpg)

From a compatible Remotion project after copying the skills:

```powershell
node .agents/skills/inthistown/scripts/install-stage.mjs .
npx remotion render src/inthistown-stage/preview.tsx PlatformTwoShot out/lantern-station.mp4 --gl=angle
```

To use exported Roblox clothing, hair and faces or enable the per-frame overlap check in newly scaffolded stories, follow [Cast, light and block a shot](.agents/skills/inthistown/references/asset-stage.md). The Studio example uses assets already present in roblox-remotion. The portable example includes its own cast and set.

## Overview

`Inthistown-skill` packages the **InThisTown** 3D animation studio skill suite and **multi-subagent architecture** so any agentic IDE or CLI can plan, model, animate, verify, and render Blender-quality 9:16 (`1080x1920 @ 30fps`) Roblox-style 3D storytelling animations **without installing or running Blender**.

### Why Zero-Blender?
- **Blender-Grade Look in Three.js**: Uses `THREE.ACESFilmicToneMapping`, 3-point studio rim lighting, `2048x2048` soft shadows, procedural PBR bump materials, and 6-frame smooth pose blending.
- **Instant 3D Modeling via `sculta-3d` WASM**: Generates watertight, beveled `.glb` characters, hats, and props in ~4-40 ms using pure-Rust WASM â€” zero heavy Blender headless processes or brittle `bpy` scripts.

### Multi-Subagent Architecture (`.agents/subagents/`)

Multiple specialized subagents divide and parallelize the work:

| Stage | Subagent | Role |
|---|---|---|
| Stage 1 (Parallel) | `story-voice-agent` | Story JSON (12-34 beats), SFX tags, Kokoro ONNX TTS + word cues |
| Stage 1 (Parallel) | `sculta-modeler-agent` | Checks `catalog.ts` and builds missing 3D characters/props via `sculta-3d` WASM |
| Stage 2 (Co-directed) | `character-animator-agent` | Casts presets/Sculta rigs, 42 poses, 57 faces, `moveTo` paths, `>= 2.6` spacing |
| Stage 2 (Co-directed) | `town-scene-agent` | 3D town/interior sets, 3-point skybox lighting, `cameraPresets` with zero occlusion |
| Stage 3 (Gate) | `qa-render-agent` | Runs `think-check`, `tsc --noEmit`, stills, MP4 render/mux, `ffprobe`, `todo.md`/`context.md` |

### Included Skills (`.agents/skills/`)

| Skill | Path | Purpose |
|---|---|---|
| `inthistouwnskill` | `.agents/skills/inthistouwnskill/SKILL.md` | Slash-command entry point (`/inthistouwnskill <prompt>`) for fast Blender-quality 3D Roblox animations |
| `inthistown` | `.agents/skills/inthistown/SKILL.md` | Full 3D Roblox animation pipeline (`DirectedShort`, 42 poses, 57 faces, 22 presets, and Sculta auto-creation) |
| `think-check` | `.agents/skills/think-check/SKILL.md` | Pre-build and pre-render checklist (spacing, camera occlusion, missing 3D assets, emotion match, `tsc --noEmit`) |
| `inthistown-render` | `.agents/skills/inthistown-render/SKILL.md` | Automated verification gates, stills inspection, MP4 render (with `--sequence` + FFmpeg mux fallback), and `ffprobe` |
| `agent-task-workflow` | `.agents/skills/agent-task-workflow/SKILL.md` | Cross-session task memory using `context.md` and `todo.md` |

Also includes `.claude/commands/inthistouwnskill.md` so Claude Code users can run `/inthistouwnskill <prompt>` directly.

---

## Installation

Copy `.agents/skills/` and `AGENTS.md` into the root of your `roblox-remotion` (or compatible Remotion + Three.js) repository:

```powershell
# Clone the skill repository
git clone https://github.com/justcodeyourself-ui/Inthistown-skill.git

# Copy skills into your project
Copy-Item -Path Inthistown-skill\.agents\skills\* -Destination <your-project>\.agents\skills\ -Recurse -Force
Copy-Item -Path Inthistown-skill\AGENTS.md -Destination <your-project>\AGENTS.md -Force
Copy-Item -Path Inthistown-skill\scripts\sculta-build.mjs -Destination <your-project>\scripts\sculta-build.mjs -Force
```

Ensure `sculta-3d` is installed in your project if you use the Sculta 3D character/prop generator:

```powershell
npm install sculta-3d
```

---

## Key Features

- **42 Ready-Made Character Animations**: `idle`, `walk`, `run`, `sprint`, `talk`, `wave`, `shocked`, `point`, `sit`, `panic`, `celebrate`, `sneak`, `angry`, `crossArms`, `facepalm`, `cry`, `salute`, `handsUp`, `collapse`, `shrug`, `clap`, `jump`, `fall`, `dance`, `spin`, `nod`, `shakeHead`, `think`, `laugh`, `sleep`, `tired`, `bow`, `flex`, `punch`, `kick`, `block`, `crouch`, `climb`, `swim`, `pray`, `cheer`, `stumble`.
- **Smooth Pose Blending & Speed Control**: 6-frame joint easing across shot transitions and `defaultPoseSpeed={1.2}` for snappy Shorts pacing.
- **57 Facial Expressions & 9 Face Overlays**: Hot-swapped in-place without re-cloning GLTF geometry.
- **Auto-Create Missing 3D Characters with Sculta (`scripts/sculta-build.mjs`)**:
  ```powershell
  node scripts/sculta-build.mjs --ensure <snake_case_name> --color "#2255cc" --accent "#ffaa00" --hat crown --preview
  ```
- **Lower-Model Friendly**: Deterministic `DirectedShort` beat tables, `CHARACTER_PRESETS`, `cameraPresets`, and `think-check` / `inthistown-render` checklists keep smaller models aligned with zero-fail results.

---

## License

MIT
