# Todo

The single source of truth for what's in progress, pending, blocked, or
done. Update it the moment status changes, not in a batch at the end of a
session. A new session reads this file first and resumes from here instead
of re-planning from scratch.

Format: `- [ ] <concrete outcome> — needs: <tool/skill/file> — status`

## In progress

- [ ] <step> — needs: <…> — status: in_progress

## Pending

- [ ] <step> — needs: <…> — status: pending

## Blocked

- [ ] <step> — blocked on: <what's missing> — unblocks when: <condition>

## Done (recent)

- [x] <step> — <one-line result or link to the change>

<Trim "Done" periodically — keep enough for continuity, not the whole
project history; that belongs in `context.md`'s decision log.>
