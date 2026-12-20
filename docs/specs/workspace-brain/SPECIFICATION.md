# Workspace Brain Specification

## Purpose

Define a reusable repository capability in `agentic-sdlc-kit` that generates, validates, and maintains a structured "workspace brain": engineering instructions, memory index, decision log, workflows, role profiles, capability audits, quality gates, references, and configuration.

## Scope

- Target repositories may already contain user-authored files; initialization must not overwrite them without approval.
- Stack-aware generation for at least `next-ts`, `rails`, and `node-service`.
- Memory delegates to `agent-memory-kit`; `MEMORY.md` is an index only.
- CI independently enforces required gates.
- Re-running initialization is idempotent.

## Core artifacts

- `AGENTS.md`
- `MEMORY.md`
- `DECISIONS.md`
- `WORKFLOWS.md`
- `workspace-brain.config.json`
- `agents/*.md`
- `audits/skills.json`
- `audits/mcp.json`
- `references/index.json`
- `.github/workflows/verify.yml`

## Managed regions

Generated content is wrapped in markers:

```text
<!-- workspace-brain:begin v1 -->
...generated content...
<!-- workspace-brain:end -->
```

Text outside markers is user-authored and preserved.

## Quality gates

Each gate maps to an executable command and is emitted into CI. Required gates block merges; advisory gates inform only.

## Acceptance

See `ACCEPTANCE_TESTS.md`.
