# Command Reference

All 59 commands registered by the default dispatcher.

## Setup and onboarding

| Command | Summary |
|---|---|
| `kit version` | Print the kit version. |
| `kit doctor` | Check the kit toolchain and configuration health. |
| `kit quick-check` | Run the matching per-edit quick check for a file (advisory, never gating). |
| `kit stop-gate` | Stop-hook quality gate: verify the tree when the agent stops, feed failures back. |
| `kit state-root` | Print where this project keeps machinery state, and which setting chose that place. |
| `kit tdd-gate` | Read-only TDD gate strictness and governed-run status for hosts. |
| `kit inspect` | Inspect a repository and report detected stacks, frameworks, and conventions (read-only). |
| `kit init` | Initialize the Agentic SDLC Kit profile (.ai-kit/project.yml) for a repository. |
| `kit mod-profile` | Apply an agentic-mods preset in Claude Code. |
| `kit config` | Write the agentic-mods gate configuration. |
| `kit bootstrap` | Bootstrap a repository for the Agentic SDLC Kit. |
| `kit onboard` | Report declared standards (--dry-run) or add proposed rules and a baseline. |
| `kit host` | No summary available. |
| `kit start` | First run: initialize the profile and install the agent procedure into one host. |
| `kit host-capabilities` | Show host capability differences. |
| `kit status` | Show repository, ecosystem, and gate status. |

## Work intake and routing

| Command | Summary |
|---|---|
| `kit work` | Route any engineering request: work kind, recipe, verification, skills (advice). |
| `kit validate-spec` | Validate a feature specification against schema, quality, and risk invariants. |
| `kit elicit` | Elicit requirements for a feature: structured blocking questions, saved per answer. |
| `kit validate-plan` | Validate an implementation plan against schema, DAG acyclicity, and task references. |
| `kit accept-changes` | Human-only: accept a deliberate change to a feature\ |
| `kit verify` | Execute deterministic verification commands (tests, lint, typecheck, build). |
| `kit context` | Show project context for the given files, or the session-start brief (--session). |
| `kit audit` | Kit maintainers: print an audit prompt, summarise audit reports, or size the instruction files. |
| `kit import` | Import a Spec Kit spec, an OpenSpec change, or a tasks.md (spec or plan) as kit artifacts. |

## Feature and fix lifecycle

| Command | Summary |
|---|---|
| `kit feature` | No summary available. |
| `kit new` | Scaffold a new application with baseline architecture ADR, profile, and initial spec (M8). |
| `kit fix` | Fix a defect through the evidence-gated engine: failing regression test first (Red/Green/Refactor). |
| `kit review` | Run evidence-gated code review: start, collect, analyze, resolve, verify, status. |
| `kit next` | Show the next action for the active feature run (host-driven agent protocol, ADR-0021). |
| `kit refactor` | Show the refactoring workflow guidance (not yet a host slash command). |
| `kit optimize` | Show the performance optimization workflow (not yet a host slash command). |
| `kit journal` | Read or verify the hash-chained execution journal for a feature run (ADR-0021). |

## Knowledge, learning, and memory

| Command | Summary |
|---|---|
| `kit rules` | List, explain, resolve, evaluate, and baseline engineering rules (ADR-0023). |
| `kit learning` | Record outcomes, propose memory candidates, migrate legacy memory, and graduate rules on bench evidence (ADR-0025, ADR-0030). |
| `kit lesson` | Protected lesson lifecycle: record proposed lessons, and human-only activate/encode/reject (ADR-0038). |
| `kit tune` | Guarded self-tuning: journal-derived scorecards + proposals; human-only apply/reject/keep/revert (ADR-0039). |
| `kit improve` | Continuous improvement: project findings, and opt-in sanitized feedback about the kit (ADR-0028) |
| `kit bench` | Run the agent regression benchmark suite, or show a saved report (roadmap Phase 5). |
| `kit routing` | Record model-routing observations and show the measured table (roadmap Phase 7). |
| `kit knowledge` | Export and import graduated memory as local bundles, per namespace (ADR-0027). |
| `kit memory` | Query hierarchical episodic, semantic, and procedural engineering memories (M29). |
| `kit evolve` | Run continuous learning distillation, hypothesis generation, and Evolution Lab benchmarks (M31-M33). |

## Packs, skills, quality, and code

| Command | Summary |
|---|---|
| `kit install` | Install and configure kit environment, instructions, and stack packs (M15). |
| `kit uninstall` | Remove files and plugin links that kit install created and you have not edited. |
| `kit packs` | Install, remove and verify digest-pinned project packs under .ai-kit/packs. |
| `kit lock` | Sign and verify the project pack lock. |
| `kit verdict-key` | Show the completion-verdict signing key; human-only rotate creates or replaces it. |
| `kit codeintel` | Connect a repository to the code-intelligence provider a stack pack contributes (kit codeintel setup | doctor | list). |
| `kit skills` | Inspect and install external agent skills packs (language packs + cross-cutting personas). |
| `kit code` | Query code intelligence as one JSON object: kit code <tool> [--args <json>]. |
| `kit attach` | Attach kit working paths to a repo without tracking them (local|global). |
| `kit security` | Check repository security posture. |

## Host, MCP, ecosystem, and views

| Command | Summary |
|---|---|
| `kit mcp` | No summary available. |
| `kit ecosystem` | Show how this kit is linked to memory, repository intelligence and the Claude mod. |
| `kit dashboard` | Read-only dashboard snapshot of repository, feature-run and review state. |
| `kit cockpit` | Interactive terminal view of repository, feature-run and review state. |
| `kit catalog` | Discover repository catalog: components, stacks, relationships, capabilities. |

## Help

| Command | Summary |
|---|---|
| `kit help` | Show this help. |
