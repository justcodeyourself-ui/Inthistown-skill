# 20 — Voice, Cues & Timing

`scripts/generate-kokoro-tts.py` turns the story into one mixed WAV and one cue sheet.
Both are derived; never hand-edit the cue JSON.

## The command

```powershell
python scripts/generate-kokoro-tts.py --script stories/<slug>.json `
  --out-wav public/audio/<slug>.wav `
  --out-json src/data/<slug>-cues.json
```

Paths are mandatory in practice: the script's defaults write
`public/soundtrack.wav` and `public/kokoro-cues.json`, which are legacy scratch outputs.
Always pass both flags.

## Voice profile

| Parameter | Value | Where |
|---|---|---|
| Voice | `am_adam` | story `voice`, or `--voice` |
| Base speed | `1.02` | story `baseSpeed` |
| Pitch/speed factor | `1.35` | story `pitchSpeedFactor` |
| Sample rate | 24000 Hz mono | fixed in script |
| Output format | `PCM_16` WAV | fixed in script |
| Inter-beat pause | 75 ms | fixed |
| Lead-in | 160 ms | fixed |
| Tail | 800 ms | fixed |

`pitchSpeedFactor` is a resample factor, so it shifts pitch and speed together. `1.35`
means `+5.20` semitones and `1.35x` faster. Range `1.15-1.30` stays intelligible for
dialogue-heavy Shoots; `1.35` is the signature fast-helium read. Never exceed `1.40` —
consonants smear and captions drift from the audio.

`pitchBoost` on a beat multiplies on top: `"pitchBoost": 1.04` for a shout.

## Loudness

Each beat is peak-normalized to `0.86`. Voice, BGM, and SFX are summed, then soft-clipped
with `tanh(x * 0.95)`. Practical consequences:

- Do not add a second loud element on a beat that already has `siren_full` / `impact`.
- The voice sits on top by design; BGM is `0.03` amplitude per note, horror bed `0.075`.
- If the mix sounds quiet overall, raise `--pitch-factor` is **not** the fix. Adjust the
  per-beat `pitchBoost` or leave it; loudness is normalized downstream by the platform.

## Cue sheet schema

`src/data/<slug>-cues.json`

```json
{
  "fps": 30,
  "sampleRate": 24000,
  "durationInSeconds": 40.048,
  "durationInFrames": 1202,
  "voice": "am_adam",
  "baseSpeed": 1.02,
  "pitchSpeedFactor": 1.35,
  "beatTimings": [
    {
      "id": "hook_2",
      "scene": "hook",
      "speaker": "mayor",
      "text": "Anyone caught holding TWO dollars goes straight to jail!",
      "startFrame": 96,
      "endFrame": 157,
      "startSec": 3.186,
      "endSec": 5.247
    }
  ],
  "captions": [
    {"text": "Anyone caught", "startFrame": 96, "endFrame": 112, "highlight": false}
  ]
}
```

### How the scene consumes it

| Field | Use in scene |
|---|---|
| `durationInFrames` | `export const X_DURATION = cuesData.durationInFrames` |
| `beatTimings[].startFrame` | shot cut points, `speaker` decides camera target |
| `beatTimings[].scene` | mood switch (sky mode, alert lights) |
| `captions` | passed straight to `<ShortsHUD />` |
| `durationInSeconds` | sanity gate only |

Never hardcode a total frame count. If the story changes and audio regenerates, the
composition length follows automatically.

## Caption chunking

Done inside the script, not by you. Chunks are built from the beat text by gluing
articles to the following word (`in the`, `of my`) and keeping words whole. A chunk whose
letters are all-caps and at least 2 characters long gets `"highlight": true`, which renders
it yellow at 88px instead of white at 76px.

Consequences for writing:
- All-caps should mark a punch, not a shout-everything style. One chunk per punch line.
- A long single word (>14 chars) stays its own chunk and will read wide. Keep prop names
  short.

## Gates after generation

Run `node scripts/verify-short.mjs <slug>` — it enforces these. Reading them manually:

| Check | Target | Action if failed |
|---|---|---|
| `durationInSeconds` | 30-60 | Add or cut 1-2 beats |
| Any beat length | <= 5.0s | Split that line into two beats |
| Any beat length | >= 1.0s | Merge or lengthen; a 0.4s beat is unaudible |
| Total beats | 12-18 | Restructure |
| Caption count | 2-8 per beat | Reword the line |

## Regenerating

The script is deterministic per input text — same text, same WAV. Re-run after any story
edit; overwrite is fine. If a Short's audio is stale relative to the story, the shot cuts
drift out of sync with speech, which looks like the classic "captions early" bug. Always
regenerate before rendering a story you just edited.

## Windows notes

- Python deps: `numpy`, `soundfile`, `kokoro_onnx`, `scipy`.
- Model files must exist at `models/kokoro-v1.0.onnx` and `models/voices-v1.0.bin`
  (both committed, ~330MB total). Missing model = `onnxruntime` load error.
- First run of a session is slow (model load). The script prints the output summary.
