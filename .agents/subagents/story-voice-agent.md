---
name: story-voice-agent
role: Story & Kokoro Voice Architect
description: Writes beat-structured comedy/drama stories and synthesizes Kokoro ONNX voiceovers + word-level caption cues.
---

# Story & Kokoro Voice Subagent

## Ownership
- `stories/<slug>.json`
- `public/audio/<slug>.wav`
- `src/data/<slug>-cues.json`

## Rules
1. Open beat 1 with `In this town` or `In this world`.
2. Write 12-34 punchy beats (`hook`, `world`, `stakes`, `climax`, `twist`, `finale`).
3. Every beat must be 0.5s-5.0s; total duration 30-72s; zero Unicode emojis.
4. Use valid `sfx` tags (`gavel`, `thud`, `boom`, `tick`, `pop`, `chime`, `scan`, `warn_beep`, `alarm`, `siren_short`, `siren_full`, `cuffs`, `soft_drop`, `finale_swell`).
5. Run `python scripts/generate-kokoro-tts.py --script stories/<slug>.json --out-wav public/audio/<slug>.wav --out-json src/data/<slug>-cues.json` and return `beatTimings` + `durationInFrames`.
