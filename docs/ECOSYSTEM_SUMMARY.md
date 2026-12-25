# Agentic SDLC Ecosystem — Summary

> Generated 2026-12-25. Snapshot of the ecosystem repositories and the work completed to date.

## Repositories

| Repository | Role |
| --- | --- |
| `agentic-sdlc-kit` | Control plane: contracts, core workflow engine, CLI (`kit`), host adapters, conformance runners, plugins |
| `agentic-mods` | Claude Code plugin marketplace: safety policies, vendored plugins, hooks |
| `agent-memory-kit` | Durable shared memory behind the `MemoryPort` boundary (SQLite + FTS5, hybrid retrieval, MCP server) |
| `agentic-rails-pack` | Rails technology pack: 107 skills, 454 patterns, 642 eval cases, 127 system tests |
| `operator-persona-skills` | Portable advisory personas consumed by the kit |
| `agentic-runtime` | Execution runtime (Nexum): missions, workers, worktrees, checkpoints, recovery |
| `agentic-query` | Read-only architecture / repo intelligence |
| `agentic-chat` | Chat interface |
| `agentic-sdlc-ecosystem` | Universal engineering orchestration docs, Workspace Brain, skill pilot |

## Universal Engineering Orchestration (ADR-0053/0056)

The ecosystem implements a runtime-independent SDLC system with evidence-gated completion:

- **Work model**: `WorkRequest` → `WorkRoute` → `WorkContext` → `WorkPlan` → `WorkOutcome`, with `EvidenceEnvelope` and completion verdicts.
- **Autonomy policy**: A0–A4 ceiling, risk bands, capability enforcement (fail-closed for untrusted/unsigned capabilities).
- **Host portability**: install targets for Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Antigravity, Aider; conformance levels 0–4.
- **Memory**: `MemoryPort` contract; agent-memory-kit is the single memory authority behind the port (ADR-ECO-009).

## Completed work (highlights)

### Capability enforcement (PR #483)
- Pure predicates `enforceCapability` / `enforceCapabilities` in `packages/core/src/work/capability-enforcement.ts`.
- Wired into `discoverCapabilities`; untrusted/unsigned capabilities refused with evidence/limitation.

### Host conformance runners (real hosts, scripted models)
- **Claude Code** — level 3 (commands, skills, MCP, guard hooks).
- **OpenCode** — level 3 (commands, MCP, guard plugin).
- **Codex** — level 0 (runtime instruction delivery).
- **Gemini CLI** — levels 0 and 2 (PR #506).
- **Antigravity (agy)** — levels 1 and 2 (PR #510): skill catalog/read via `read_file`, kit MCP via lazy `call_mcp_tool`.
- **Aider** — level 0 (PR #511): `CONVENTIONS.md` block reaches request messages.
- **Cursor** — configuration-only (level 0); Connect/protobuf replay infeasible.

### Memory integration
- `MemoryPort` contract and discovery wired through `buildContextFromRoute` / `routeAndBuildContext` / `orchestrateRequest`.
- `createMemoryPort` adapter uses agent-memory-kit when `.amk-project.json` marker present; degrades to null.
- MEM-019 closed in agent-memory-kit (PR #24/#25).
- Full recall wiring blocked on package publication and `SEC-001` security clearance.

### Quality gates
- Tech-neutrality ratchet, architecture checks, `pnpm run verify`, host-conformance CI jobs.
- Capability descriptors for 470 skill-pack + ecosystem packs.

## Open / blocked

- Cursor real-host conformance (protocol complexity).
- Memory integration recall wiring (blocked on publication + security clearance).
- Bootstrap/memory PR #497 (tech-neutrality + GitGuardian follow-ups).

## Key references

- `docs/architecture/HOST_CONFORMANCE.md` — host status table.
- `docs/adr/ADR-ECO-009-agent-memory-ownership.md` — memory ownership.
- `docs/architecture/universal-engineering-orchestration/CODE_BASELINE.md` — migration matrix.
