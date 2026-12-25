# Troubleshooting

## rfe-mcp is not on PATH

Run:

```bash
kit codeintel doctor
```

Then follow the install guide for `rails-flow-explorer`.

## Code intelligence setup fails outside a repository

Run `kit codeintel setup` inside a repository, or pass `--pack` where supported.

## Docs currency failure

```bash
pnpm run docs:check
```

Ensure `ARCHITECTURE.md` names every workspace directory and every default `kit` command.

## Host detection is wrong

Pass the host explicitly:

```bash
kit bootstrap --host <host>
```

## Tests, lint, or typecheck fail

```bash
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm run test
```

## Mod-profile pack scan failure

Mod-profile JSON files must not live under `packages/cli/packs`, because that directory is scanned as skill packs. Keep them under `packages/cli/mod-profiles`.

## Stale repository identity

Re-run context discovery or `kit inspect`. The kit binds component identity to revision evidence and rejects stale relationships.
