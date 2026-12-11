# 40 — Characters, Outfits, Faces & Poses

Every character in a Short comes from `<RobloxSeedCharacter />`. It loads a rigged,
UV-baked GLB outfit, a hairstyle, a face texture, and an optional hat, then poses the rig
per frame.

## Component

```tsx
<RobloxSeedCharacter
  outfit="Mayor_Tuxedo"
  hair="Bacon_Brown"
  face="angry"
  hatPath={null}
  skinColor="#F5DEC9"
  pose="talk"
  position={[0, 0.2, -6]}
  rotation={[0, 0.2, 0]}
/>
```

| Prop | Type | Notes |
|---|---|---|
| `outfit` | `OutfitId` | Required. Keys of `OUTFITS` in `src/assets/catalog.ts` |
| `hair` | `HairId \| null` | `null` for bald/hat-only looks |
| `face` | `FaceId` | Keys of `FACE_EMOTIONS` |
| `hatPath` | `string \| null` | Path under `public/`, e.g. `assets/accessories/hats/Police_Hat_14.glb` |
| `skinColor` | hex string | Any hex, or a `SKIN_TONES` entry |
| `pose` | `PoseName` | See pose table |
| `position` | `[x, y, z]` | World units. Ground plane is `y = 0`, so `y: 0.05` is standing on it |
| `rotation` | `[x, y, z]` | Radians. **`0` faces the camera.** `0.2-0.4` gives a 3/4; `Math.PI` shows the back of the head |

## Poses

From `src/animation/poses.ts` (`PoseName`):

| Pose | Use |
|---|---|
| `idle` | Default standing, subtle breathing |
| `walk` | Slow locomotion |
| `run` | Sprint, arms driving |
| `talk` | Speaking — mouth/arm gesture. Required for any line |
| `wave` | Greeting, celebration, gloating |
| `shocked` | Recoil, discovery, arrest |
| `point` | Accusation, directing attention |
| `sit` | Seated, requires a matching chair/bench prop |

`talk` is not optional on a speaking beat. `sit` without a prop reads as a floating body.

## Catalog

`src/assets/catalog.ts` is the typed registry. Read it before picking an outfit.

### Outfits (20)

`Mayor_Tuxedo`, `Businessman_Suit`, `Dark_Suit_Jacket`, `Office_RedTie`, `Police_Blue`,
`Police_Dark`, `Security_Guard`, `Doctor_LabCoat`, `Hospital_Patient`,
`Teacher_Suspenders`, `School_Blazer_Girl`, `School_Cardigan`, `Street_Hoodie_Green`,
`Casual_GreyHoodie`, `Casual_Bacon_Jacket`, `Waiter_Vest`, `Chef_Checkered`,
`Worker_HiVis`, `Mechanic_Coveralls`, `Pilot_Captain`.

### Hairstyles (6)

`Black_Messy_Anime`, `Brown_Floof`, `Cute_Girl`, `Blonde`, `Bacon_Brown`, `Blonde_Bob`.

Hair is normalized to `+Z`, so it orients with the head automatically. Long styles
(`Cute_Girl`, `Blonde_Bob`, `Black_Messy_Anime`) can occlude the face at a 3/4 back angle —
keep speaking characters at front or front-3/4.

### Faces (20 named emotions)

`happy`, `closedSmile`, `bigSmile`, `calmSmile`, `neutral`, `simple`, `smug`, `yeah`,
`angry`, `hmph`, `crying`, `scared`, `ohMy`, `woah`, `shocked`, `confused`, `tired`,
`disgusted`, `laugh`, `silly`.

Emotion-to-beat mapping that reads well at 9:16:

| Beat type | Face | Pose |
|---|---|---|
| Narrator establishing | `neutral` / `simple` | `idle` / `walk` |
| Villain declaring the law | `smug` / `angry` | `point` / `talk` |
| Citizen complying | `happy` / `closedSmile` | `walk` / `wave` |
| Protagonist noticing | `confused` / `ohMy` | `idle` / `shocked` |
| The arrest | `shocked` / `scared` | `shocked` |
| Comedic close | `laugh` / `bigSmile` | `wave` |

## Crowds without hand-authoring

```tsx
import {createCharacterFromSeed} from '../assets/catalog';

const crowd = [11, 22, 33, 44].map((seed, i) => {
  const cfg = createCharacterFromSeed(seed, {face: 'happy'});
  return (
    <RobloxSeedCharacter
      key={seed}
      {...cfg}
      pose="wave"
      position={[i * 2.4 - 3.6, 0.05, -14]}
      rotation={[0, 0.15, 0]}
    />
  );
});
```

`createCharacterFromSeed` is a Mulberry32 PRNG — deterministic, same seed same character
every render. Never use `Math.random()`; it breaks frame determinism and Remotion will
render different bodies on different workers.

Note the spacing: `2.4` units apart is below the `2.6` standing minimum. For the finale
crowd use `>= 2.8` and keep them on separate z rows if they need to be tighter visually.

## Hats

30 individual hats under `public/assets/accessories/hats/`. Filenames carry an index
suffix (`Police_Hat_14.glb`, `Cake_13.glb`, `Sombrero_08.glb`, `Dominus_Of_The_Galaxy_29.glb`).
Pass the full path under `public/`:

```tsx
hatPath="assets/accessories/hats/Police_Hat_14.glb"
```

Hats are parented to the head bone and auto-fit. A hat plus a tall hairstyle can clip the
hair — pick one or the other.

## Creation checklist

For each beat, decide explicitly:

1. Which bodies are on screen (protagonist, antagonist, bystander, crowd).
2. Their positions as numbers, spaced to the rule.
3. The face and pose per beat, switching on the cut.
4. The speaker's position and which camera branch frames them.
5. **Which frame range each body exists in.** Wrap every non-lead character in
   `{frame >= startFrame && ...}` so they cannot wander into a shot they do not belong in.

Write it as a table in a comment above the JSX when the Short has more than 4 characters —
it is the fastest way to catch a spacing violation before a 4-minute render.

## Validating a character spec

The id props are plain string literals, so a typo is invisible to TypeScript and fails at
render time with `undefined was passed to staticFile()`. Before a long render, confirm each
`outfit` / `hair` / `face` / `hatPath`:

```powershell
node -e "const t=require('fs').readFileSync('src/assets/catalog.ts','utf8'); ['Mayor_Tuxedo','Cute_Girl','happy'].forEach(k=>console.log(k, t.includes(k+':')||t.includes('\"'+k+'\"')?'?check':'MISSING'))"
```

Faster in practice: open `catalog.ts` and read the key list. The catalog is authoritative —
if a name is not in it, the name is wrong.
