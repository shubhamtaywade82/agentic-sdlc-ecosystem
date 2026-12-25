# Repository Map

| Repository | Role | Owns |
|---|---|---|
| `agentic-sdlc-kit` | Control plane | Contracts, core workflow engine, CLI (`kit`), host adapters, plugins, conformance |
| `agentic-sdlc-ecosystem` | Documentation hub | UEO architecture, Workspace Brain, integration docs |
| `engineering-workflows` | Workflow definitions | Reusable workflow and prompt assets |
| `npm-release-kit` | Release engineering | npm release workflows and release tooling |
| `supercode-workflows` | Workflow assets | Additional workflow definitions |
| `rails-flow-explorer` | Code intelligence | Rails/TypeScript graph, impact, source, MCP server |
| `agentic-rails-pack` | Skills pack | Ruby/Rails engineering judgment and patterns |
| `agent-memory-kit` | Memory authority | Durable shared memory behind `MemoryPort` |
| `ci-automation/ci-agent` | CI automation | Review and CI failure diagnosis |
| `agentic-runtime` | Execution runtime | Missions, workers, worktrees, checkpoints, recovery |

## Ownership boundaries

- `agentic-sdlc-kit` owns contracts, core behavior, CLI commands, and verification gates.
- `agentic-sdlc-ecosystem` owns high-level documentation and architecture narratives.
- `rails-flow-explorer` owns deterministic code facts.
- `agentic-rails-pack` owns engineering judgment and skill content.
- `agent-memory-kit` owns durable memory behind the `MemoryPort` boundary.

## Cross-repo flow

```text
User request
  -> kit work route
  -> repository identity + code intelligence
  -> selected skills and capabilities
  -> WorkPlan / TDD lifecycle
  -> evidence envelope
  -> verification gate
  -> completion verdict
```
