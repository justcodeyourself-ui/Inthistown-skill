# 60 — Verify, Render & Troubleshoot

Nothing ships on faith. Every Short gets a typecheck, stills, and a probed MP4.

## Step 1 — Typecheck

```powershell
npx.cmd tsc --noEmit
```

Zero errors. A type error in a scene usually means a bad `FaceId`/`PoseName` string or a
composition that is out of sync with its cues.

## Step 2 — Verify cues and timing

```powershell
node scripts/verify-short.mjs <slug>
```

Checks the story file, the cue sheet, the WAV, and the timing gates:

| Gate | Pass condition |
|---|---|
| Story exists | `stories/<slug>.json` parses |
| Slug matches | `story.slug === <slug>` |
| Beat count | 12-18 |
| Beat length | every beat 1.0-5.0s |
| Total duration | 30-60s |
| Cue frames | `durationInFrames` present and > 0 |
| Audio | `public/audio/<slug>.wav` exists and non-trivial |
| Scene wiring | `src/scenes/*Short.tsx` imports the cue file |
| Root wiring | `src/Root.tsx` registers the composition |

It prints a table and a PASS/FAIL. Fix failures before rendering — a 40s render that fails
the duration gate is 40s wasted.

## Step 3 — Stills

```powershell
node scripts/verify-short.mjs <slug> --stills
```

Renders 6 frames to `out/stills/<slug>/still-<frame>.png`, sampled from the cue cut points
so each still lands inside a different shot.

Manual equivalent for a specific frame:

```powershell
npx.cmd remotion still src/index.ts <CompositionId> out/stills/<slug>/still-<frame>.png --frame=<frame> --gl=angle
```

Always inspect the PNGs. Reading the file is the verification — not "the command exited 0".

### What to look for in every still

| Check | Fail looks like |
|---|---|
| No floating UI | A card, badge, name tag, meter, emoji over a head |
| Active speaker framed | Wide shot, or the camera on a silent listener, during a spoken beat |
| No clipping | A limb through another body, a roof in front of a street shot, hair over the face |
| Materials read | Flat color, blurry stretched texture, no bump |
| Sky present | Solid color behind exterior geometry |
| Captions | Crisp, black-stroked white, inside the safe band, not overlapping a face |
| Composition | Subject head in the upper third, lower third clean |

## Step 4 — Render

```powershell
npx.cmd remotion render src/index.ts <CompositionId> out/<slug>.mp4 --gl=angle --concurrency=4
```

`remotion.config.ts` already sets `h264`, `crf 19`, `yuv420p`, `angle`, and overwrite. Do
not pass conflicting codec flags.

Expected time: ~4-8 minutes for a 40s 9:16 3D Short on a mid-range machine with
`--concurrency=4`. The first frames are slow (Chrome + asset decode), then it settles.

## Step 5 — Probe the output

```powershell
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration `
  -select_streams a:0 -show_entries stream=codec_name `
  -of default=noprint_wrappers=1 out/<slug>.mp4
```

Pass conditions:

| Property | Required |
|---|---|
| Width x Height | `1080 x 1920` |
| Frame rate | `30/1` |
| Video codec | `h264` |
| Audio | one stream present, `aac` |
| Duration | 30-60s |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Black frames / frozen first shot | `delayRender` held but `gl.render` never called | Ensure `CameraController` and each async component call `gl.render(scene, camera)` inside `useLayoutEffect` |
| Render hangs at "Rendering frames" | Async asset never resolves, handle leaks | Check the console for `delayRender` warnings; a failed `.catch` must `continueRender` |
| Bodies missing / wrong outfits | GLB path wrong or catalog key typo | Path is relative to `public/`; key must exist in `catalog.ts` |
| Faces blank | Emotion PNG not loaded | Confirm the file exists at the path in `FACE_EMOTIONS` |
| Captions early or late | Cues stale relative to story | Regenerate TTS after every story edit |
| Sky is flat gray | No `<RobloxSkybox />` in an exterior, or two domes stacked | Add one and only one |
| Everything looks washed out | Two sky domes, or fog range too tight | `fog` args are `[color, 32, 92]` in the component; one sky only |
| Rooftop fills street shot | Camera at `z > 8.2` in `RobloxTown` looking north | Keep north-looking cameras at `z <= 8.2` |
| Forearm across the lens | Camera between characters | Push off-camera characters behind the camera plane |
| Characters intersect | Spacing below `2.6` / `3.2` | Space them out; re-check walk paths |
| Color banding in gradients | `yuv420p` at `crf 19` | Expected; lower `crf` to 16 for a cleaner sky |
| Render slower than 10 min | `dpr` > 1 or too many shadow-casting lights | `dpr={1}`, limit `castShadow` to key meshes |
| `npx` not found on Windows | PowerShell shim | Use `npx.cmd` |

## Re-rendering after a change

| Changed | Regenerate |
|---|---|
| Story text, beats, SFX, pitch | TTS, then verify, then render |
| Camera, positions, poses, props | Stills, then render |
| Sky mode, materials, location | Stills, then render |
| Caption styling in `ShortsHUD` | Render (no TTS) |

## Reporting

Give the user the output path and be explicit about what was verified, in their terms:
which frames were checked, what was probed, and any known weak shot by frame number. A
build that ran is a build that was probed, not a build that was started.
