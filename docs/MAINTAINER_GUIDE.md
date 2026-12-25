# Maintainer Guide

## Required checks

```bash
pnpm run check:architecture
pnpm run check:tech-neutrality
pnpm run check:plugin-versions
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run test:tooling
pnpm run docs:check
```

## Repository boundaries

- `packages/contracts` imports nothing from sibling packages.
- `packages/core` is runtime-independent.
- `packages/cli` composes core with filesystem, subprocesses, and agent providers.
- Plugins remain standalone.

## Documentation rules

- `ARCHITECTURE.md` must name every workspace directory and default command.
- `WORKFLOWS.md` must describe every `WorkflowMode`.
- Do not leave milestone-era status lines or hard-coded CLI versions.

## Plugin versions

Keep plugin package versions aligned with the kit. Run `pnpm run check:plugin-versions`.

## Architecture invariants

Run `pnpm run check:architecture` before merging.
