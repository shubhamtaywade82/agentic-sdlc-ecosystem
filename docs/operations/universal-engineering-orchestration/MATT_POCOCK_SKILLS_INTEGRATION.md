# Matt Pocock Skills — Integration Notes

Source: https://github.com/mattpocock/skills (MIT). Docs: https://www.aihero.dev/skills

## Role

Engineering technique layer only. It does not replace agentic-sdlc-kit governance, specs, work-unit DAGs, authorization gates, or CI enforcement.

## Install (choose one)

Claude Code:
```bash
claude plugin install mattpocock-skills@claude-plugins-official
```

OpenCode / Cursor / others:
```bash
npx skills@latest add mattpocock/skills -a opencode
```

Recommended first bundle: setup-matt-pocock-skills, grill-with-docs, grilling, domain-modeling, tdd, codebase-design, code-review, diagnosing-bugs, pr, retro, writing-for-agents.

## Configure per repo

Run `/setup-matt-pocock-skills` (or `@setup-matt-pocock-skills` on OpenCode) once. Map docs to existing paths; do not duplicate kit-owned structures.

## Core workflow

1. /grill-with-docs
2. /to-spec
3. /to-tickets
4. /implement with /tdd
5. /code-review

## Safety

- Keep one visible skill source to avoid duplicate registration.
- Verify with `opencode debug skill` where applicable.
- Pin versions via skills-lock.json for reproducibility.
- Human review and CI remain authoritative.
