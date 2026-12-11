# Cast, light and block a shot

Run these commands from the Remotion project root after copying the skill folder. The portable stage requires React, Three, React Three Fiber, Remotion and the matching @remotion/three package. The tested project uses the versions in its existing lockfile.

```powershell
node .agents/skills/inthistown/scripts/install-stage.mjs .
npx remotion still src/inthistown-stage/preview.tsx PlatformTwoShot out/cast.png --frame=29 --gl=angle
```

The portable cast consists of two original GLBs. The courier wears a cap and satchel. The mechanic wears goggles and a tool pouch. Both have embedded textures, separate neck, shoulder and hip pivots, and soles at y=0. Keep the imported materials and rest transforms. Inspect the face at the closest camera distance in the script. The station includes a patterned terrazzo receiver, warm key, cool rim, practical lamps and a 2048px shadow map. Move the directional light **and its target** with the set when staging beyond the original shadow volume.

## Use the project's Roblox Studio exports

Prefer a UV-clothed rig from OUTFITS, dimensional hair from HAIRSTYLES and an expression from FACE_EMOTIONS for talking leads. The optional StudioCast entry uses the project's actual clothing, hair and face assets. Its source files live under the host's public/assets. The portable cast works independently.

```powershell
node .agents/skills/inthistown/scripts/studio-cast.mjs .
npx remotion still src/inthistown-stage/studio-preview.tsx StudioCast out/studio.png --frame=30 --gl=angle
```

The inventory lists prebuilt exports with embedded images, resolved meshes and zero reported mesh fallbacks. Use it to shortlist models. A texture can be a face decal alone. Check the shirt, trousers, face orientation and feet in a front and three-quarter still before casting. Use the host's animated outfit rig for a speaking role. Keep source attribution with third-party assets and check redistribution terms before bundling them.

## Connect new DirectedShort stories

From the matching roblox-remotion root, apply the included integration once after installing the stage:

```powershell
git apply --check .agents/skills/inthistown/assets/directed-blocking.patch
git apply .agents/skills/inthistown/assets/directed-blocking.patch
```

If the engine already exposes checkBlocking and the scaffold emits it, skip the patch. For a divergent engine, apply the same three changes manually: tag each visible cast wrapper with its actor ID and userData={{shotActor:true}}, mount ShotCheck inside ThreeCanvas when checkBlocking is set, and emit checkBlocking on newly scaffolded DirectedShort scenes. Enable it explicitly on older stories during review.

For custom shots, import StationActor, Platform or ShotCheck individually. Place each distinct actor under one marked wrapper. The bundled actors already have one. ShotCheck projects the visible rigid meshes' bounds with the live camera and fails a render when two marked silhouettes' rectangles intersect. The boxes are conservative around outstretched limbs. Change the blocking or cut to a single. For wide shots enable fullBody; set captionBand to the actual reserved fraction from the bottom. For close-ups, use fullBody={false} and inspect eyes, gestures and caption placement visually. Use visual checks for skinned deformations, scenery in front of actors, and intentional contact.

Render the opening, maximum gesture, closest approach and last frame of every new camera setup. Play moving shots at phone size. Keep a clear patch of receiving ground at the feet and preserve readable separation between face, hair and background. Replace any placeholder that fails at final crop before delivery.

