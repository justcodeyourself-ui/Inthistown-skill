# Agent Operating Protocol — Entry Point

Plain-Markdown `AGENTS.md` at the repo root — read automatically, every
turn, by most coding agents (OpenAI Codex, Cursor, Gemini CLI, GitHub
Copilot's coding agent, Windsurf, Aider, Zed, Devin, JetBrains Junie,
Google Antigravity) regardless of which model is behind them. Tools that
need their own filename instead (`CLAUDE.md`, `.clinerules`, `WARP.md`,
Cursor's native format) — see `ruler.md`.

This file holds invariants only and stays short on purpose. The actual
step-by-step workflow lives in the skill below, loaded only when a task
needs it.

## Always

1. Before any task, read `context.md` and `todo.md` at the project root. If
   either doesn't exist yet, create it from
   `.agents/skills/agent-task-workflow/resources/`.
2. Apply the **`agent-task-workflow`** skill
   (`.agents/skills/agent-task-workflow/SKILL.md`) as the default procedure
   for any non-trivial task. It holds the full orient → plan → execute →
   verify → review loop, plus how to discover and safely vet a skill from
   GitHub when nothing local covers the task. Don't re-derive that workflow
   here.
3. For 3D Roblox Shorts and animations (or when invoked with `/inthistouwnskill <prompt>` or `/inthistown <prompt>`), load:
   - **`.agents/skills/inthistouwnskill/SKILL.md`** (or `.agents/skills/inthistown/SKILL.md`) — fast Blender-quality pipeline (zero Blender required), `DirectedShort`, 42 poses, 57 faces, 22 presets, and `sculta-build.mjs` auto-creation.
   - **`.agents/skills/think-check/SKILL.md`** — pre-build/pre-render checklist.
   - **`.agents/skills/inthistown-render/SKILL.md`** — stills, MP4 render, and `ffprobe`.
   - **`.agents/subagents/`** — 5 specialized subagents (`story-voice-agent`, `sculta-modeler-agent`, `character-animator-agent`, `town-scene-agent`, `qa-render-agent`) for parallel character, town, 3D modeling, and render work.

## Tool-use conventions (apply on every turn)

- **Read** a file in full before editing it or asserting what it contains.
- **View / image read** — actually look at UI, renders, diagrams, and
  screenshots; don't infer them from source alone.
- **Grep / search** the codebase before writing new code or concluding
  something doesn't exist.
- **Write / edit** — prefer a targeted edit over rewriting a file that
  already exists.
- **Web search** for anything time-sensitive — versions, breaking changes,
  current events, prices, docs. Cite what you used.
- **`todo.md`** is the single source of truth for status — update it the
  moment something starts, finishes, or gets blocked.

## Precedence

A closer, more specific `AGENTS.md` wins over this one for work inside its
subtree. An explicit instruction from the person in chat wins over every
file here.
