# 00 — Paths & Directory Contract

Every Short is identified by a **slug**: lowercase kebab-case, e.g. `one-dollar-law`,
`everyone-except-me`. The slug produces every path below. Never invent a second name for
the same Short.

## The contract table

| Stage | Path | Committed | Produced by |
|---|---|---|---|
| Story | `stories/<slug>.json` | yes | you |
| Audio mix | `public/audio/<slug>.wav` | yes | `generate-kokoro-tts.py --out-wav` |
| Cue sheet | `src/data/<slug>-cues.json` | yes | `generate-kokoro-tts.py --out-json` |
| Scene | `src/scenes/<PascalCase>Short.tsx` | yes | `new-short.mjs`, then you |
| Composition | `src/Root.tsx` | yes | `new-short.mjs` |
| Set | `src/locations/<LocationName>.tsx` | yes | you (reusable) |
| Still frames | `out/stills/<slug>/still-<frame>.png` | no | `verify-short.mjs` |
| Final video | `out/<slug>.mp4` | no | `remotion render` |
| Render logs | `out/<slug>.log` | no | your redirect |

`out/` is gitignored. Anything under `public/` is served by Remotion at the URL without
the `public/` prefix — `public/audio/x.wav` is `staticFile('audio/x.wav')`.

## Naming rules

- Slug: kebab-case, ASCII, no spaces, describes the law/rule. Matches the story's `slug`.
- Scene component: PascalCase of the slug, suffix `Short`.
  `one-dollar-law` -> `OneDollarLawShort`. The exported duration constant is
  `ONE_DOLLAR_LAW_DURATION` (SCREAMING_SNAKE of the component, without `Short`).
- Composition id in `Root.tsx`: same as the component name, `OneDollarLawShort`.
- Location: PascalCase descriptive noun (`MayorsVault`, `SecretSleepBunker`). Not
  slug-scoped — locations are shared across Shorts.
- Stories may keep a `-v2` suffix for a rewrite of the same idea. That is a distinct
  slug with its own audio, cues, and scene.

## Fixed repo paths (never move these)

| What | Path |
|---|---|
| Kokoro model | `models/kokoro-v1.0.onnx` |
| Kokoro voices | `models/voices-v1.0.bin` |
| TTS script | `scripts/generate-kokoro-tts.py` |
| Scaffolder | `scripts/new-short.mjs` |
| Verify gate | `scripts/verify-short.mjs` |
| Skyboxes | `public/assets/skyboxes/skybox-{day,night,sunset}.png` |
| Outfits | `public/assets/outfits/Outfit_<Name>/Outfit_<Name>.glb` |
| Hairstyles | `public/assets/hairstyles/Hair_<Name>/Hair_<Name>.glb` |
| Emotions | `public/assets/faces/emotions/.../*.png` |
| Hats | `public/assets/accessories/hats/<Name>_<NN>.glb` |
| Catalog (TS) | `src/assets/catalog.ts` |
| Catalog (JSON index) | `public/assets/catalog-index.json` |
| Asset inventory doc | `public/assets/README.md` |

Asset paths in code are **relative to `public/`** and go through `staticFile()` inside
components, or are stored bare (`assets/outfits/...`) inside `catalog.ts`. Match whichever
the file you are editing already does.

## Scene file shape

```
src/scenes/<PascalCase>Short.tsx
  export const <SCREAMING_SNAKE>_DURATION = cuesData.durationInFrames
  const CAPTIONS: CaptionCue[] = cuesData.captions
  const CameraController            // writes camera + renders each layout pass
  <local prop components>           // 3D props specific to this Short
  export const <PascalCase>Short    // shot table + character transforms
```

Props used by more than one Short move to `src/components/`. Sets used by more than one
Short move to `src/locations/`. A Short with a one-off chair keeps the chair local.

## Checking a slug is wired

After scaffolding, all four must agree:

1. `stories/<slug>.json` has `"slug": "<slug>"`.
2. `public/audio/<slug>.wav` exists.
3. `src/data/<slug>-cues.json` exists and its `durationInFrames` matches the composition.
4. `src/Root.tsx` has a `<Composition id="<PascalCase>Short" ... />` entry.

`node scripts/verify-short.mjs <slug>` checks 1-3 and the timing gates. It does not
typecheck; run `npx.cmd tsc --noEmit` too.
