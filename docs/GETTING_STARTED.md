# Getting Started

## Prerequisites

- Node.js 22 or newer
- pnpm 12 or newer
- Git
- Optional: MCP-capable host (Claude Code, Codex, Cursor, OpenCode, Gemini CLI, Aider, Antigravity)

## Clone and build the kit

```bash
git clone https://github.com/shubhamtaywade82/agentic-sdlc-kit.git
cd agentic-sdlc-kit
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run test
```

## Initialize a repository

```bash
kit inspect
kit init
kit start
kit doctor
kit status
```

## First useful commands

```bash
kit work route
kit host list
kit host-capabilities
kit codeintel list
```

## Verify your setup

```bash
kit doctor
kit verify
kit --version
```

## Where to go next

- [Repository Map](REPOSITORY_MAP.md)
- [Integration Guide](INTEGRATION_GUIDE.md)
- [Workflows](WORKFLOWS.md)
- [Command Reference](COMMAND_REFERENCE.md)
