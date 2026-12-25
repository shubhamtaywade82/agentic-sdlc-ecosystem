# Agentic SDLC Ecosystem — Summary and Work Completed

Documentation hub: [ECOSYSTEM.md](ECOSYSTEM.md)

This document summarizes the agentic SDLC ecosystem and the implementation work completed across the workspace repositories. It is a high-level reference; repository-specific contracts and canonical runbooks live in each repository's own `AGENTS.md` / `CLAUDE.md` / `.ai-kit/`.

## Repository inventory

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

## 1. Ecosystem components

| Layer | Role | Key repositories |
|---|---|---|
| Workflow and evidence gates | Spec → design → build → verify loop; journal/state; verification commands; prevents self-reported completion | `engineering-foundation/agentic-sdlc-kit`, `agentic-mods`, `supercode-workflows` |
| Deterministic code context | Structured, revision-scoped Rails/TypeScript code intelligence for AI agents | `developer-integrations/rails-flow-explorer` (`rfe-mcp`), `rails`, `ruby`, `typescript` MCPs |
| Engineering judgment / skills | Reusable Ruby/Rails/Node/React engineering knowledge packs | `agent-skills/agentic-rails-pack`, `node-agent-skills`, `react-agent-skills`, `operator-persona-skills` |
| Static quality tooling | Style, types, security, dependency checks | RuboCop, YARD, TypeScript LSP, Brakeman, bundler-audit |
| Behavioral verification | Tests and CI gates | RSpec/Minitest, `bin/validate`, reusable Ruby CI, CI agents |
| Review / automation / release | AI review, CI autofix, release engineering | `ci-automation/ci-agent`, `zai-ci-bridge`, `npm-release-kit`, `engineering-workflows` |
| Memory / orchestration / governance | Agent coordination, context retention, stack governance | `agent-memory-kit`, `local-workbench`, `nexum`, `agentic-runtime`, `ruby-stack-governance` |
| MCP adapters / IDE tools | IDE and MCP integrations | `railsforge`, `nodeforge` |

Key principle: **deterministic tools produce facts, skills encode judgment, the kit enforces process and evidence.** rfe supplies reproducible context (graphs, impact, evidence, tests); skills decide what good looks like; the kit proves completion.

## 2. Work completed across repositories

### 2.1 rails-flow-explorer (RFE) — MCP server

- **MCP configuration:** Wired `rails`, `ruby`, `typescript`, and `rails-flow-explorer` MCPs across 10 AI tools (Claude Code, Codex, Cursor, opencode, Gemini CLI, Antigravity, Qwen, Cline, VS Code, Continue).
- **Ergonomics improvements (committed to `main`):**
  - Optional `query` on `rfe_get_symbol`, `rfe_find_path`, `rfe_impact_analysis`, `rfe_explain_edge`, `rfe_get_changed_impact` (defaults derived from symbol/file/edge).
  - Unified aliases: `symbolId` for `symbol`; `focus`/`focusNodeId` interchangeable.
  - Label resolution in `rfe_find_path`, `rfe_impact_analysis`, `rfe_explain_edge`, `rfe_get_source`, `rfe_get_symbol` via `findSymbolNode`.
  - `rfe_get_source` resolves file + line range from a symbol.
  - `rfe_explain_edge` resolves by endpoints and kind.
  - `refresh` support across feature graph, impact, changed impact, find path, explain edge, source, symbol, and search.
  - Stale-revision notes added to search, symbol, source, path, and edge responses.
  - Kind filtering in `rfe_search_feature`.
  - New `rfe_get_repository` tool for single-repo freshness/branch/revision details.
  - `rfe_find_path` retries alternate endpoint-derived queries when one graph lacks both symbols.
- **Verification:** typecheck clean, lint 0 errors, tests passing (38 passed, 5 skipped), installed binary updated.
- **Releases:** `rfe-mcp@0.5.0` and `rfe-mcp@0.6.0` published to npm; GitHub releases `v0.5.0` and `v0.6.0` with tarballs + SHA256SUMS.

### 2.2 agentic-rails-pack (Ruby/Rails skills pack)

- **PR merges:** #163 (object design rules), adversarial-fixtures branch, #168 (duplicate references/case count), #169 (TDD RED/GREEN example), #171 (Minitest reference), #173 (version-aware Minitest consumer evaluation), #175 (architecture profile), #180 (routing-eval timeout), #181 (architecture profile resolver verification), #183 (handbook validator hardening), #185–#188 (testing handbook executable examples, pattern coverage audit, CI gate, release readiness).
- **Issues closed:** #129 (compatibility frontmatter), #128 (skill size splits into references), #130 (Ractor/stdlib coverage), #94 (completeness roadmap with progress updates).
- **Deepened P1 coverage:** feature flags, property-based testing, data privacy, static typing, advanced PostgreSQL/multi-database, AI-native Rails, AST-based refactoring, OpenStruct/Struct/Data.define, BetterSpecs audit mapping.
- **Releases published:** v1.8.0, v1.9.0, v1.10.0, v1.11.0, v1.11.1, v1.12.0 — each with attached archive + SHA256SUMS and passing CI.
- **Documentation:** added per-release notes (v1.8.0–v1.12.0), updated install references, completed release notes coverage.

### 2.3 Workspace / ecosystem

- Replaced the duplicated `agentic-rails-pack` copy under `developer-integrations/` with the canonical `agent-skills/` location; updated top-level `README.md` and `AGENTS.md`.
- Verified the agentic SDLC ecosystem's layered architecture (kit → rfe → skills → MCPs → quality tools → CI/release).


### 2.4 agentic-sdlc-kit (workflow and evidence gates)

- **Bootstrap setup and ecosystem wiring:** added `kit bootstrap`, `kit config`, `kit mod-profile`, `kit status`, `kit security`, and `kit host-capabilities`; mod-profile data moved out of scanned pack directories.
- **Context discovery:** combined host-supplied memory port resolution with graceful fallback; repository identity and revision evidence now flow through contracts.
- **Universal work orchestration:** merged upstream `main` work packages (capability selection, component tasks/outcomes, recovery, cross-repo plans) and kept host-capability registration.
- **Conflict resolution and verification:** resolved merge conflicts, restored missing `RevisionEvidence` / `RepositoryIdentity` schemas, fixed docs command counts, and kept build, typecheck, lint, tests, and tooling green.
- **Status:** PR #541 open on `feat/bootstrap-setup-and-ecosystem-wiring`, merged with latest `main`.

### 2.5 engineering-workflows, npm-release-kit, supercode-workflows

- Added Universal Engineering Orchestration integration pointers.
- Configured local agent-skills metadata.
- CI/release workflow hardening continues on `main`.

## 3. Key outcomes

- **Deterministic context:** rfe provides structured, revision-scoped, evidence-backed Rails context (graphs, impact, callers, tests, source) with confidence labels and provenance.
- **Safe refactoring:** `rfe_get_changed_impact` and `rfe_impact_analysis` surface confirmed/unverified callers, data dependents, and related tests before edits.
- **CI green:** both repos have passing validation suites and release workflows.
- **Published artifacts:** npm `rfe-mcp@0.6.0` and GitHub releases with verified archives and checksums.

## 4. Remaining / tracked items

- Draft spike PRs in `rails-flow-explorer` (s0/*) are experimental and not authorised for production.
- Open TODO items in `agentic-rails-pack` are blocked on external dependencies (neutral model credentials, CI-agent attachment, scheduled tasks).
- No open issues or PRs remain in either primary repository.