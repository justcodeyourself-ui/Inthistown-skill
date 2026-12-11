---
name: inthistown-render
description: >-
  Verification, still inspection, MP4 rendering (with sequence-mux fallback),
  and ffprobe quality gate for InThisTown 3D Roblox Shorts.
---

# InThisTown Render & Verification Workflow

Execute these steps in order after `think-check` passes.

## 1. Automated Gate Check
```powershell
npx.cmd tsc --noEmit
node scripts/verify-short.mjs <slug>
```
Fix any failed gate before rendering frames.

## 2. Render & Inspect Key Verification Stills
Render 4-6 representative frames (hook, world, stakes, climax, twist, finale):
```powershell
node scripts/verify-short.mjs <slug> --stills
```
Or render specific frames directly:
```powershell
npx.cmd remotion still src/index.ts <CompositionId> out/stills/<slug>/still-90.png --frame=90 --gl=angle
```
Inspect every PNG:
- Speaker is framed clearly in upper/middle third; captions readable at bottom.
- Zero body/limb clipping, zero camera-inside-wall/roof, zero floating UI/emoji.
- Face expression and pose match the active caption.

## 3. Render Final MP4 (1080x1920 @ 30fps)
Primary command:
```powershell
npx.cmd remotion render src/index.ts <CompositionId> out/<slug>.mp4 --gl=angle
```
If Chromium/Remotion hits `write EOF` on long 60-72s scenes, use the sequence + mux fallback:
```powershell
npx.cmd remotion render src/index.ts <CompositionId> out/frames-<slug> --sequence --gl=angle
node scripts/mux-frames.mjs <slug>
```

## 4. FFprobe Verification
Confirm `1080x1920`, `30fps`, `h264`, and audio stream present:
```powershell
.\tools\ffmpeg-bin\ffprobe.exe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate -show_entries format=duration -of default=noprint_wrappers=1 out/<slug>.mp4
```

## 5. Close Out Task Memory
- Mark the task `[x]` in `todo.md`.
- Append any durable lesson or gotcha to `context.md`.
