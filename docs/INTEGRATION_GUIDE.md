# Integration Guide

## MCP wiring

The ecosystem uses MCP servers for deterministic code context:

- `rails`
- `ruby`
- `typescript`
- `rails-flow-explorer` (`rfe-mcp`)

Use the host-specific setup commands and then verify with:

```bash
kit mcp
kit codeintel list
kit codeintel doctor
```

## Host setup

```bash
kit host list
kit bootstrap --host <host>
kit host-capabilities
```

Supported host targets include Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Antigravity, and Aider. Host conformance levels vary by host.

## Code intelligence

```bash
kit codeintel setup
kit codeintel doctor
kit code <tool> [--args <json>]
```

`rails-flow-explorer` provides revision-scoped facts such as symbols, callers, impact, changed impact, source, and tests.

## Skill packs

```bash
kit packs
kit skills
kit lock
```

Packs are digest-pinned. Installed packs must match their lock entry or they are reported as modified and not loaded.

## Memory port

`MemoryPort` is the integration boundary for durable memory. `agent-memory-kit` is the single memory authority behind that port. When the marker or integration is unavailable, the kit degrades gracefully to no memory.

## Ecosystem status

```bash
kit ecosystem
kit status
```

These commands report linked components, availability, and limitations without starting governed runs.
