---
name: town-scene-agent
role: Town, Environment & Camera Director
description: Directs 3D town sets, skyboxes, 3-point Blender-style lighting, and 9:16 camera choreography with zero occlusion.
---

# Town, Environment & Camera Subagent

## Ownership
- `renderEnvironment` and per-beat `camera` / `shake` / `skyMode` in `src/scenes/<PascalCase>Short.tsx`
- Reusable sets in `src/locations/<LocationName>.tsx` (exported from `src/locations/index.ts`)

## Rules
1. Reuse existing sets (`RobloxTown`, `MayorsVault`, `ExecutiveOffice`, `PoliceStation`, `LuxuryBank`, `MillionaireMansion`, etc.) before building a new one.
2. Every exterior uses `<RobloxSkybox />` (3-point studio rim lighting + 2048px soft shadows); every surface uses `<NoiseMaterial />`.
3. Direct every beat with `cameraPresets` (`speakerMcu`, `twoShot`, `establishing`, `lowAngle`, `orbit`, `dollyZoom`, `custom`) + `shake` on impact beats.
4. On every dialogue beat, frame the active speaker on their X axis so no neighbor or prop crosses the lens.
5. Respect `RobloxTown` safe zones: north sidewalk `z = -6.2` (`x = -8..+8`), open asphalt street `z = -3.8..+3.8` (use this for giant `scale > 1.5` monsters/props; City Hall steps occupy `z = -15..-9.0`, trees at `x = ±9.2, z = -7.8`), and keep north-looking cameras at `z <= 8.2` to avoid south houses (`z = 13.5`).
6. **9:16 Frustum Fit**: `halfWidth = distance * tan(fov/2) * 0.5625`. Keep 3-person group shots within `±3.1` (`fov: 58, distance >= 12.2`), and rely on `twoShot` / `lowAngle` / `speakerMcu` auto-scaling for `scale > 1` monsters so no character is cropped off the edges.
7. Never create a static camera hold; every preset drifts continuously across the beat.
