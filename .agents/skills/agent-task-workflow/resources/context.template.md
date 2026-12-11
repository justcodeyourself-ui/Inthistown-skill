# Project Context

Read this before anything else. Update it — don't silently overwrite it —
whenever you learn something durable. This file is what lets project
knowledge survive across sessions and across different models and tools;
keep it current or the rest of this system has nothing to stand on.

## Snapshot

- **Project:** <name — what it is, in one line>
- **Purpose:** <who it's for, what problem it solves>
- **Stack:** <languages, frameworks, key infra>
- **Entry points:** <where execution starts / how to run it locally>

## Architecture

<How the pieces fit together. Keep this at the level a new contributor — or
a new model picking this up cold — needs to orient, not a full design doc.
Link out to deeper docs instead of duplicating them.>

## Conventions

- <Naming, formatting, testing, branching, or review conventions that
  aren't already enforced by a linter/formatter config.>

## Decision log

Append-only. One line per entry: what was decided, and the one-line reason
— not the whole discussion.

- `YYYY-MM-DD` — <decision> — <why>

## Gotchas

- <Anything a reasonable agent would otherwise get wrong: a non-obvious
  dependency, a footgun, a "looks dead but isn't" file, a "don't touch X
  without Y" note.>

## Glossary

- **<term>** — <what it means in this project specifically>

## Skill provenance

Skills pulled in via the discovery protocol in `SKILL.md`, so the choice
stays auditable later:

- `YYYY-MM-DD` — <skill name> — source: <repo/path or URL> — used for: <why>
