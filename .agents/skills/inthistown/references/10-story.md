# 10 — Story, Beats & SFX

The story file is the source of truth. Audio, cues, shot cuts, and scene length all derive
from it. Write it first, completely, before touching a scene.

## File shape

`stories/<slug>.json`

```json
{
  "title": "The One-Dollar Law",
  "slug": "one-dollar-law",
  "voice": "am_adam",
  "baseSpeed": 1.02,
  "pitchSpeedFactor": 1.35,
  "mood": "comedy",
  "beats": [
    {
      "id": "hook_1",
      "scene": "hook",
      "speaker": "narrator",
      "text": "In this town, the Mayor banned everyone from owning more than one single dollar.",
      "sfx": "gavel"
    }
  ]
}
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Human-facing, used in reports |
| `slug` | yes | Must equal the filename and every other path |
| `voice` | no | Defaults to `am_adam`. Leave it out unless a beat overrides |
| `baseSpeed` | no | Default `1.02` |
| `pitchSpeedFactor` | no | Default `1.35`. Lower (`1.20-1.28`) for horror/serious, never above `1.30` for dialogue clarity |
| `mood` | no | `comedy` (default) or `horror`. Drives the BGM bed |
| `beats[]` | yes | 12-18 entries |

### Beat fields

| Field | Required | Notes |
|---|---|---|
| `id` | yes | `<section>_<n>`, unique, e.g. `hook_1`, `climax_3` |
| `scene` | yes | `hook` \| `world` \| `stakes` \| `climax` \| `twist` \| `finale` — drives mood jumps and shot tables |
| `speaker` | yes | `narrator`, or a character name used by the scene (`mayor`, `police`, `leo`) |
| `text` | yes | The spoken line only. No stage directions, no emoji |
| `sfx` | no | One tag from the bank below |
| `pitchBoost` | no | Extra pitch multiplier for this beat, e.g. `1.04` for a shouted line |
| `voice` | no | Per-beat override, rarely needed |
| `baseSpeed` | no | Per-beat speed override |

## Structure (12-18 beats, 30-60s)

| Section | Beats | Time | Job |
|---|---|---|---|
| `hook` | 2-3 | 0-7s | Open with `In this town, ...` or `In this world, ...`. Name the absurd law and its penalty immediately |
| `world` | 2-4 | 7-17s | Concrete examples across town — bakery, hospital, school, street. New characters, physical props |
| `stakes` | 2-3 | 17-30s | Protagonist crisis. Real back-and-forth spoken lines |
| `climax` | 2-4 | 30-42s | Confrontation. Sirens, police, the moment the law bites |
| `twist` | 2-3 | 42-52s | Visual reversal — new location, hidden truth, the law backfiring on authority |
| `finale` | 1-2 | 52-60s | Punchy comedic or satisfying close on a wide shot |

Sweet spot: 40-55s total. Below 30s the story cannot land; above 60s retention dies.

## Writing rules

- **First line always starts** with `In this town,` or `In this world,`. That is the series
  hook and the audience recognition cue.
- **One idea per beat.** If a sentence has an "and" joining two shots, split it.
- Each beat becomes exactly one hard-cut shot. A beat whose audio exceeds 5.0s is a
  violation — split the line, not the shot.
- Keep beats 2.5-4.0s of speech. That is roughly 8-16 words at `1.02` speed with the
  helium shift.
- **Spoken lines for characters, not narration about them.** In `climax`/`twist`, give the
  antagonist a real line in quotes so the active-speaker rule has something to cut to.
- All-caps words (`FREEZE!`, `NO FROWNING IN MY TOWN!`) become yellow highlighted caption
  chunks automatically. Use two or three per Short, on the punch lines only.
- Name the protagonist early (`my best friend Leo`, `Max`) so the viewer tracks the POV.
- No emoji, ever. No markdown in `text`. Em dashes are fine; they become word breaks.

## SFX bank

Tags are synthesized procedurally by `generate-kokoro-tts.py`. Adding a new tag means
adding a branch to `synth_sfx()` — do not use a tag that is not in this list, it renders
as silence.

### Comedy / law-and-order

| Tag | Sound |
|---|---|
| `gavel` | Wooden knock, law established |
| `thud` | Body/object impact |
| `boom` | Low cinematic hit |
| `tick` | Small click, clock/notice |
| `pop` | Soft pop, reveal |
| `chime` | Bright two-tone, pleasant discovery |
| `scan` | Double beep, scanner/tech |
| `warn_beep` | Lower double beep, warning |
| `alarm` | Buzzing alarm |
| `alarm_mayor` | Same alarm, mayor variant |
| `siren_short` | 0.75s police whoop |
| `siren_full` | 1.45s police whoop |
| `cuffs` | Metallic jingle |
| `soft_drop` | Descending tone, deflation |
| `finale_swell` | Major chord swell |

### Horror / cinematic (`mood: "horror"`)

| Tag | Sound |
|---|---|
| `wind_low` | 2.6s filtered noise swell, cold air |
| `sting_low` | Detuned minor-second cluster |
| `creak` | Door hinge, drifting saw |
| `heartbeat` | Two-thump 54Hz |
| `impact` | Sub-drop plus transient crack |
| `power_down` | Cascading blackout tone |

Mixing rules: one SFX per beat maximum, placed at the beat's first sample. `siren_full` and
`impact` are load-bearing — do not stack them on the same beat, the tanh limiter squashes
the voice.

## SFX vs BGM

The BGM bed is generated from `mood` and segmented by the first `climax` and `finale`
beats, so those beats must exist. If a story has no `climax` scene, the bed stays in the
opening pattern for the whole Short — acceptable, but flat.

## Checklist before running TTS

- 12-18 beats, ids unique.
- Every `scene` value is one of the six.
- At least one `climax` beat and one `finale` beat.
- Every `sfx` tag is in the bank.
- No emoji anywhere in the file.
- Slug matches filename.
