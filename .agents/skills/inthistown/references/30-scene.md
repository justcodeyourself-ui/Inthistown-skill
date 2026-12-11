# 30 — Scene Component, Camera & Shots

The scene file is where the video is actually directed. It is one React component holding
a shot table, a character transform table, and the R3F tree.

## Skeleton

```tsx
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import cuesData from '../data/<slug>-cues.json';
import {RobloxTown, type TownMood} from '../scene/RobloxTown';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import type {FaceId} from '../assets/catalog';
import type {PoseName} from '../animation/poses';

export const X_DURATION = cuesData.durationInFrames;
const CAPTIONS = cuesData.captions as CaptionCue[];
const BEATS = cuesData.beatTimings;

interface ShotCamera {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const CameraController: React.FC<ShotCamera> = ({pos, lookAt, fov}) => {
  const {camera, gl, scene} = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = fov;
    }
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [camera, gl, scene, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  return null;
};

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}
```

`CameraController` must be rendered as a child of `ThreeCanvas`. The `useLayoutEffect`
dependency array lists each coordinate separately, not the arrays — arrays are recreated
every render and would fire the effect every frame.

## Shot table

One `if/else if` chain ordered by frame, each branch computing a `cam`. Boundaries come
from cue `startFrame` values, not round numbers.

```tsx
const frame = useCurrentFrame();
let cam: ShotCamera = {pos: [0, 5.2, 7.6], lookAt: [0, 3.8, -10.5], fov: 48};

if (frame < 95) {
  // Hook: wide push-in on City Hall plaza
  const t = frame / 95;
  cam = {
    pos: [lerp(-1.4, 0.8, t), lerp(5.4, 4.8, t), lerp(7.8, 4.2, t)],
    lookAt: [0, lerp(4.6, 4.0, t), -10.2],
    fov: 48,
  };
} else if (frame < 159) {
  // Active speaker: mayor medium close-up on the steps
  const t = (frame - 95) / 64;
  cam = {
    pos: [lerp(1.2, 0.5, t), lerp(4.9, 5.0, t), lerp(-2.2, -3.2, t)],
    lookAt: [0, 4.3, -10.4],
    fov: 44,
  };
}
// ... one branch per shot
```

Rules for the table:
- Every branch normalizes its own `t` from its own start frame. Never a global `t`.
- Every branch moves at least one axis. A branch with `pos` and `lookAt` both constant is a
  static shot and breaks rule 2.
- The final branch is `else` with no `frame <` guard, so the last shot runs to the end of
  the composition. Compute its `t` against `X_DURATION`.
- Keep the shot count at 10-16 for a 40-55s Short.

### Reading the cut points

```powershell
node -e "const c=require('./src/data/<slug>-cues.json'); c.beatTimings.forEach(b=>console.log(String(b.startFrame).padStart(5), b.scene.padEnd(7), b.speaker.padEnd(10), b.text.slice(0,60)))"
```

That prints the exact frames to use as branch boundaries, in order. Build the table top to
bottom from that output. This is the fastest way to keep cuts on the voice.

## Framing math for 9:16

`1080x1920` = `0.5625` aspect. Horizontal FOV is narrow, so distance scales with subject
width, not height.

| Shot | Camera distance | `fov` | `lookAt.y` |
|---|---|---|---|
| Active-speaker MCU | 6.5-8.5 | 44-46 | 3.4-3.8 |
| Two characters talking | 11-16 | 46-50 | 3.0-3.6 |
| Action / running | 12-18 | 48-52 | 2.8-3.4 |
| Establishing wide | 16-24 | 50-54 | 3.5-4.5 |

`lookAt.y` targets head-and-upper-torso. Keeping the subject's head in the upper third
leaves the lower third clean for captions at `top: 68%`.

Model heights: standing characters are roughly 5.2 units tall, so a `lookAt.y` of ~3.4 with
distance ~7 frames the head and chest.

## Rules that break renders

**Never let a limb cross the lens.** A character at `z = 5.4` with the camera at `z = 3.4`
has arms behind the camera — fine. The reverse cuts a forearm across the whole frame. When
framing a close-up on character A, push all other characters behind the camera plane or
far off-axis.

**Put the camera on the speaker's own X axis.** The most common MCU failure is a camera
that is horizontally offset from the speaker while another body sits between the two. If
the officer stands at `x = 2.4` and the hero at `x = -1.5`, cutting to the officer from
`x = 2.0, z = 1.2` frames him with the hero's shoulder across the left third. Fix: move
`pos[0]` to within ~0.3 of the speaker's `x`, and set `lookAt[0]` to the same value. A
clean MCU is `<speaker.x, 4.0-4.2, speaker.z + 6..8>` looking at `<speaker.x, 3.5, speaker.z>`.

**Gate characters to the beats they belong in.** Every character rendered unconditionally
is in every shot. The police officer does not exist in the hook; the protagonist does not
exist in the opening wide. Wrap them:

```tsx
{frame >= cut.climax2 && <RobloxSeedCharacter ... />}
```

An ungated extra will walk into the hook wide shot and clip the lead. This is the single
easiest clip to cause and the easiest to prevent.

**Depth, not just X, separates bodies.** Two characters at the same `z` but different `x`
still overlap if the camera is angled across the plaza. When the finale needs three people
in one frame, put the authority figure at a raised `y` and further back `z`, and keep the
street actors on `z` within ~0.4 of each other.

**Watch the south houses.** In `RobloxTown`, houses sit at `z = +10.2 .. +16.8`. North-looking
street cameras must stay at `z <= 8.2` or the roof fills the frame.

**Street furniture blocks sightlines.** Lamps, trees, and signs along the sidewalk will
intersect a camera-to-subject line if you cut corners. Move the camera to the sidewalk
centerline, or use the set's documented clear corridor.

**Match the face to the line.** A `shocked` face screaming under a caption that says
"relaxed" is the most visible directing error and the stills will show it instantly. Drive
face and pose from the same `scene` bands as the shot table, and give the finale its own
branch (`isFinale ? 'laugh' : ...`).

**Verify a character's key exists.** `hair="Brown_Girl"` is not in `HAIRSTYLES` — it fails
at render with the opaque `undefined was passed to staticFile()`, not at typecheck, because
the value arrives through a string literal. Check `catalog.ts` before writing an id.

**Rotation `0` faces the camera.** The rigs are authored facing `-Z` toward a south camera.
`rotation={[0, 0, 0]}` is a head-on shot. `rotation={[0, Math.PI, 0]}` turns the character
away and you get a back of the head. Use small offsets (`0.2`-`0.4`) for a 3/4, and
`±Math.PI/2` only for actors walking along the sidewalk who should be seen in profile.

## Character transforms

Compute positions from the frame, not from state:

```tsx
const walkX = lerp(-7.5, -2.0, (frame - 370) / 93);
const runT = Math.max(0, Math.min(1, ((frame - 651) / 53) * 1.4));
const runX = lerp(6.6, 2.8, runT);
const runPose: PoseName = runT < 0.85 ? 'run' : 'point';
```

Then drive pose and face from frame bands so reactions land on the cut:

```tsx
const face: FaceId = frame < 924 ? 'laugh' : frame < 955 ? 'smug' : 'scared';
const pose: PoseName = frame < 924 ? 'wave' : frame < 955 ? 'talk' : 'shocked';
```

Verify spacing numerically before rendering. Minimum center-to-center distances:
`>= 2.6` standing, `>= 3.2` gesturing or moving. Prefer `>= 3.8` in wide shots — the
`OneDollarLawShort` scene keeps characters `>= 4.2` apart at every frame and never clips.

## The R3F tree

```tsx
return (
  <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
    <Audio src={staticFile('audio/<slug>.wav')} />

    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{fov: 46, near: 0.1, far: 280, position: [0, 5, 8]}}
    >
      <CameraController pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />
      {/* skybox, set, props, characters */}
    </ThreeCanvas>

    <ShortsHUD captions={CAPTIONS} />
  </AbsoluteFill>
);
```

`dpr={1}` keeps render time sane at 1080x1920. `ShortsHUD` sits outside the canvas — it is
a DOM overlay, which is why it can use real fonts and strokes.

## Registering the composition

`src/Root.tsx`:

```tsx
import {OneDollarLawShort, ONE_DOLLAR_LAW_DURATION} from './scenes/OneDollarLawShort';

<Composition
  id="OneDollarLawShort"
  component={OneDollarLawShort}
  durationInFrames={ONE_DOLLAR_LAW_DURATION}
  fps={30}
  width={1080}
  height={1920}
/>
```

`new-short.mjs` does this for you and inserts the entry before the showcase compositions.
