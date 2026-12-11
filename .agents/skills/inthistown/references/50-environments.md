# 50 — Skyboxes, Materials & Locations

No Short ships with a flat colored box or a flat solid sky. That is the single most obvious
"AI render" tell and the quickest way to lose a viewer.

## Skyboxes

`src/components/RobloxSkybox.tsx` — a 360 panoramic cloud dome plus a full lighting rig.

```tsx
<RobloxSkybox mode="day" driftSpeed={0.012} />
```

| `mode` | Texture | Rig |
|---|---|---|
| `day` | `skybox-day.png` — sunlit clouds | Bright ambient, warm sun |
| `night` | `skybox-night.png` — stars, full moon | Cool dim ambient, moonlit key |
| `sunset` | `skybox-sunset.png` — golden hour | Warm low sun, amber fog |
| `alert` | night texture | Night rig + alternating red/blue point lights, flashing every 4 frames |

Use `alert` for sirens, arrests, and law enforcement beats. It flashes automatically;
do not add your own red/blue lights on top.

The dome translates with the camera (it is a background sphere, so it does not parallax).
`driftSpeed` rotates it slowly; `0` freezes it.

**Inside a location:** if the set is enclosed, skip `<RobloxSkybox />` and light it with
explicit lights plus a fog. `MayorsVault` and `HauntedHouseInterior` do exactly that.

**Never** put a `<RobloxSkybox />` inside `RobloxTown` or any location that already renders
one — two domes fight and wash out the fog.

## NoiseMaterial

`src/materials/robloxMaterials.tsx` — procedural tileable PBR-ish surfaces with bump.

```tsx
<NoiseMaterial
  kind="wood"
  color="#8c5a32"
  repeat={[2, 1]}
  bumpScale={0.09}
  roughness={0.82}
/>
```

| `kind` | Reads as | Typical `repeat` |
|---|---|---|
| `grass` | Ground cover, lawn | `[8, 8]` on a 40-unit plane |
| `asphalt` | Road, sidewalk | `[6, 20]` |
| `concrete` | Plaza, steps, walls | `[3, 3]` |
| `brick` | Facade | `[2, 4]` |
| `stucco` | Painted plaster, cake icing | `[2, 1]` |
| `wood` | Tables, planks, crates | `[2, 1]` |
| `roof` | Shingles | `[3, 2]` |
| `foliage` | Bushes, hedges | `[2, 2]` |
| `bark` | Tree trunks | `[1, 3]` |
| `metal` | Vault, poles, gold bars | `[1, 1]` |
| `studs` | Classic Roblox exposed studs | `[4, 4]` |

`repeat` must scale with the mesh, not be a constant. A `40 x 40` ground plane at
`repeat={[2, 2]}` looks like a blurry carpet; a `1.0 x 1.0` box at `repeat={[8, 8]}` looks
like static. Aim for roughly one texture tile per 2-4 world units.

`bumpScale` `0.08-0.16` for rough surfaces, `0.04-0.06` for smooth/material-clean ones.

Anything that is a described surface gets a `NoiseMaterial`. Reserve plain
`meshStandardMaterial` for deliberate glow, emissive, glass, or UI-free text plates.

## Reusable locations

Import from `src/locations` (barrel re-export), not the file path.

```tsx
import {RobloxTown, MayorsVault} from '../locations';
```

| Location | Kind | Props | Safe zones |
|---|---|---|---|
| `RobloxTown` | Exterior town, City Hall, sidewalk, houses | `mood`, `billboardTitle`, `billboardSubtitle`, `showLawBillboard`, `hideSigns` | Camera north-looking must stay `z <= 8.2` (south houses at `z +10.2..+16.8`). Sidewalk centerline is clear |
| `MayorsVault` | Underground gold vault | `alertLights` | Interior, camera-driven. Gold pyramid occupies `z -4..-6`; keep characters in front of it |
| `SecretSleepBunker` | Hidden bunker | `alertLights` | Interior |
| `SecretAuraFarm` | Field / farm reveal | — | Exterior-ish |
| `IndoorLoungeCorner` | Small furnished room | `alertLights` | Interior, tight — wide shots will clip walls |
| `AbandonedStreet` | Empty night street | see file | Exterior |
| `HauntedHouseInterior` | Horror interior | see file | Interior |

`TownMood`: `day` | `night` | `warning` | `alert` | `golden`. It maps to a sky mode
internally (`golden` -> sunset, `alert` -> night + flashing). `warning` currently falls
through to the `day` sky with its own building treatment — check `RobloxTown` before
relying on it for a distinct look.

`showLawBillboard` renders "LAW #1: SMILE!" by default. For a new law, override
`billboardTitle` and `billboardSubtitle`. For a clean shot with no signage, pass
`hideSigns`.

## Making a new location

Put it in `src/locations/<LocationName>.tsx`, export it from the barrel, and make it
stocked enough to cover four or five shots from different angles.

```tsx
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export interface CourtroomProps {
  alertLights?: boolean;
}

export const Courtroom: React.FC<CourtroomProps> = ({alertLights = false}) => {
  return (
    <group>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 14, 8]} intensity={1.1} castShadow />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 20]} />
        <NoiseMaterial kind="wood" color="#7a5232" repeat={[7, 5]} bumpScale={0.12} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 4, -8]} receiveShadow>
        <boxGeometry args={[26, 8, 0.4]} />
        <NoiseMaterial kind="concrete" color="#d6cfc2" repeat={[7, 2]} bumpScale={0.08} />
      </mesh>

      {/* Bench, chairs, props... */}
    </group>
  );
};
```

Location design rules:

- **Ground plane at `y = 0`.** Characters placed at `y: 0.05` stand on it.
- **Camera volumes, not just geometry.** For each shot you plan, ask what is between the
  camera and the subject, and delete or move it.
- **Light explicitly.** Enclosed sets need `ambientLight` + a key + a fill. Add
  `pointLight` for practicals (lamps, screens, glow) with a `distance`.
- **Alert variant.** Accept `alertLights` and flash red/blue for 4-frame parity, matching
  the `RobloxTown` alert treatment.
- **Prop, don't label.** A "rule" is shown through a physical object in the world — a
  sealed vault door, a gold pyramid, a stack of paperwork, a cake on a stand. Never a
  floating card or a text sprite floating in 3D beyond the set's built-in billboards.

## Reuse before building

A new Short almost never needs a new set. Ship with `RobloxTown` for exteriors and one
existing interior unless the story genuinely reveals a new place at the twist. New sets
are stock for every future Short, so build them well when you do build them.
