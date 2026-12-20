<!--
chat: Universal Engineering Orchestration Architecture
msg: 37 of 37
role: assistant
model: kimi-k3.1-pro
section: content
chars: 17924
-->

Place the **canonical architecture once in `agentic-sdlc-kit`**. Do not copy all 13 documents and prompts into every repository. Other repositories should contain only their local integration notes, implementation, tests, and pointers to the canonical documents.

The paths below are recommended defaults; adapt them to existing repository documentation and test conventions after inspection.

## 1. Canonical placement in `agentic-sdlc-kit`

```text
agentic-sdlc-kit/
├── AGENTS.md                         # Optional short agent instructions
├── CLAUDE.md                         # Optional Claude Code pointer
├── docs/
│   ├── architecture/
│   │   └── universal-engineering-orchestration/
│   │       ├── README.md
│   │       ├── ECOSYSTEM_PRODUCT_VISION.md
│   │       ├── UNIVERSAL_WORK_ORCHESTRATION.md
│   │       ├── WORK_INTENT_TAXONOMY.md
│   │       ├── CAPABILITY_DISCOVERY_AND_ROUTING.md
│   │       ├── UNIVERSAL_WORK_CONTRACTS.md
│   │       ├── ADAPTIVE_WORKFLOW_RECIPES.md
│   │       ├── DEVELOPER_CONTEXT_AND_REPOSITORY_CATALOG.md
│   │       ├── CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md
│   │       ├── GOVERNANCE_AND_AUTONOMY_MODEL.md
│   │       ├── COMPLETE_DEVELOPER_LIFECYCLE_COVERAGE.md
│   │       ├── ECOSYSTEM_MIGRATION_MAP.md
│   │       ├── IMPLEMENTATION_ROADMAP.md
│   │       └── ACCEPTANCE_AND_EVALUATION_PLAN.md
│   │
│   └── operations/
│       └── universal-engineering-orchestration/
│           ├── README.md
│           ├── CURRENT_STATUS.md
│           ├── prompts/
│           │   ├── README.md
│           │   ├── 00-bootstrap.md
│           │   ├── 01-next-work-package.md
│           │   ├── d0-repository-audit.md
│           │   ├── d0-consolidate-and-select-fixtures.md
│           │   ├── d1-contract-foundation.md
│           │   ├── d2-read-only-explanation.md
│           │   ├── d3-execution-adapter.md
│           │   ├── d3-defect-repair.md
│           │   ├── d3-recovery-and-rollback.md
│           │   ├── d4-single-scenario.md
│           │   ├── d4-supporting-integration.md
│           │   ├── d5-cross-repository.md
│           │   ├── d6-consolidation.md
│           │   ├── d7-lifecycle-expansion.md
│           │   ├── d8-regression-evaluation.md
│           │   ├── verify.md
│           │   ├── repair-failed-assertion.md
│           │   ├── resume.md
│           │   ├── gate-review.md
│           │   └── final-acceptance.md
│           │
│           ├── audits/
│           │   ├── README.md
│           │   ├── TEMPLATE.md
│           │   └── <repository>.md
│           ├── work-packages/
│           │   ├── README.md
│           │   ├── TEMPLATE.md
│           │   └── <WP_ID>.md
│           ├── gate-decisions/
│           │   └── <stage>-<decision-id>.md
│           ├── coverage/
│           │   └── <activity-id>.yaml
│           └── acceptance/
│               └── runs/
│                   └── <acceptance-run-id>.md
│
└── <existing-test-directory>/
    ├── acceptance/
    │   └── universal-engineering-orchestration/
    └── fixtures/
        └── universal-engineering-orchestration/
```

### Why separate these directories?

- `docs/architecture/...` contains the **target design**. It changes only when architectural decisions change.
- `docs/operations/...` contains **current programme evidence**: audits, work packages, gate decisions, coverage, and acceptance summaries.
- Test directories contain **executable verification**, not just reports.
- `CURRENT_STATUS.md` links to current evidence rather than independently declaring progress.

Do not continually rewrite the architecture documents with implementation task status.

### Acceptance artifacts

Commit only sanitized, reviewable acceptance summaries. Store large logs, complete test output, repository archives, and other bulky artifacts in the existing CI artifact or evidence store.

Never commit:

- Credentials or tokens.
- Secret-bearing command output.
- Production payloads.
- Unredacted private context.
- Disposable nested Git repositories.
- A developer’s real dirty worktree as a fixture.

If the documents are not yet architecturally approved, retain their **Proposed** status rather than treating them as current platform behavior.

## 2. What belongs in each existing repository

| Repository | Place locally | Do not duplicate locally |
|---|---|---|
| `agentic-sdlc-kit` | Canonical documents, prompt pack, central programme records, core contracts, orchestration implementation, central acceptance coordination | Provider-specific implementations belonging to other repositories |
| `nexum` | Execution-adapter notes, execution request/result implementation, checkpoints, sandbox tests, retry/recovery fixtures | The 13 architecture documents or an independent lifecycle model |
| `agentic-mods` | Host-adapter notes, progress/approval interaction implementation, disconnect/reconnect tests | Competing workflow/TDD authority or the full canonical architecture |
| `agent-memory-kit` | Memory-provider integration notes, retrieval/provenance/review implementation and tests | Policy, current verification authority, or the central programme documents |
| `ci-agent` | PR/CI integration notes, revision-bound findings implementation, stale-CI and remediation tests | Universal lifecycle or completion authority |
| `agentic-rails-pack` | Rails skill descriptors, granular loading metadata, routing fixtures and tests | Cross-pack governance architecture |
| `node-agent-skills` | Node/TypeScript descriptors, candidate-router adapter and fixtures | The complete capability-routing design duplicated as local policy |
| `react-agent-skills` | React/frontend descriptors and progressive-loading tests | Central programme records |
| `rails-flow-explorer` | Provider descriptor, analysis adapter, revision/coverage/limitation tests | Kit orchestration or lifecycle state |
| `engineering-workflows` | Discoverable verification-workflow descriptors and deterministic execution tests | Universal work planning |
| `npm-release-kit` | Release preparation/publication integration notes, artifact-binding and controlled-registry tests | Generic development lifecycle documents |
| `ollama-sdk`, `ollama-client` | Only the model-provider integration required by an approved work package | Speculative orchestration responsibilities |
| `agentic-runtime`, `claude-config`, `local-workbench` | Nothing beyond a local pointer until their D0 role is audited | Assumed runtime, host, or governance ownership |
| Application repositories used as fixtures | Normally no architecture documents; use pinned fixture manifests centrally | Programme documentation unrelated to the application |

For multi-repository work, create **one central work package** in the Kit. Local implementation PRs reference its ID rather than maintaining separate copies of its status.

## 3. Add one local integration pointer per participating repository

For example, in Nexum:

```text
nexum/
└── docs/
    └── integrations/
        └── universal-engineering-orchestration.md
```

Suggested contents:

```markdown
# Universal Engineering Orchestration Integration

**Status:** Unaudited  
**Proposed local role:** Execution provider; not yet confirmed as implemented

## Canonical documents

The canonical programme documentation is maintained in `agentic-sdlc-kit`.

When working in a multi-repository workspace, resolve the documentation directory
through the session's `UEO_DOCS_DIR` or the path supplied in the assignment.

After the canonical documents are merged, record the exact reviewed source here:

- Canonical repository: `agentic-sdlc-kit`
- Document set commit: `<kit-commit-sha>`
- Architecture path:
  `docs/architecture/universal-engineering-orchestration/README.md`
- Operations path:
  `docs/operations/universal-engineering-orchestration/README.md`

## Local integration scope

- Current execution entry points: To be audited.
- Current state writes: To be audited.
- Current completion paths: To be audited.
- Retry and recovery paths: To be audited.
- Public consumers: To be audited.
- Assigned work packages: None.
- Acceptance evidence: None.

## Local authority boundary

This repository may own runtime processes, execution attempts, sandbox state,
and runtime checkpoints.

It must not independently own universal work lifecycle, policy approval,
evidence acceptance, or governed work completion.

## Required reading for local work

Read only the documents required by the assigned work package:

- Execution integration:
  `CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md`
- Action controls:
  `GOVERNANCE_AND_AUTONOMY_MODEL.md`
- Execution contracts:
  `UNIVERSAL_WORK_CONTRACTS.md`
- Verification:
  `ACCEPTANCE_AND_EVALUATION_PLAN.md`

## Evidence

Local implementation PRs must identify:

- Central work-package ID.
- Source and resulting revisions.
- Tests executed and not executed.
- Existing developer work preserved.
- Recovery and rollback behavior.
- Unsupported integration scope.
```

Use equivalent local documents elsewhere, changing the proposed role only after audit.

Do not commit machine-specific paths such as `/Users/name/work/...`.

## 4. Wire coding-agent instructions without duplicating policy

Root instruction files should be short and conditional. They should not cause every unrelated repository task to load the entire programme.

### In `agentic-sdlc-kit/AGENTS.md`

Add a section such as:

```markdown
## Universal Engineering Orchestration work

These rules apply when a task references Universal Engineering Orchestration,
UEO, roadmap stages D0–D8, work packages WP-*, or acceptance scenarios AE-*.

1. Read
   `docs/architecture/universal-engineering-orchestration/README.md`.
2. Work on exactly one assigned work package or one confirmed containment issue.
3. Determine the current roadmap stage from current acceptance evidence, not
   from document completion or implementation presence.
4. Inspect current source, tests, consumers, public interfaces, stored state,
   active PRs where relevant, and uncommitted changes before modifying code.
5. Treat the architecture documents as proposed target behavior. Current source
   and reproducible tests establish current behavior.
6. Preserve unrelated and uncertain developer changes. Do not reset, clean,
   overwrite, stash, or rebase them for convenience.
7. Use test-first development for platform behavior and run the positive,
   negative, degraded, recovery, and rollback checks required by the work package.
8. Do not treat execution success as governed completion or missing verification
   as passing evidence.
9. Do not merge, publish, deploy, access production credentials, or perform
   destructive Git operations unless the exact action is separately authorized.
10. Use the report format in the canonical README and record all unrun checks
    and unsupported scope.
```

For other repositories, use a shorter pointer:

```markdown
## Universal Engineering Orchestration work

For UEO assignments, first read
`docs/integrations/universal-engineering-orchestration.md`.

Resolve and follow the canonical README identified there. Work only on the
assigned central work package. If the canonical documents or current acceptance
records are inaccessible, stop and report the access limitation rather than
inferring the architecture.

Preserve existing developer work and keep this repository within its audited
authority boundary.
```

### Claude Code

Where `CLAUDE.md` is used, add a short pointer rather than copying the full instructions:

```markdown
## Universal Engineering Orchestration

For UEO tasks, follow the UEO section of `AGENTS.md` and read the canonical
README identified there. Execute only the assigned work package and its
acceptance scenarios.
```

### OpenCode, Agy, and other hosts

- Use `AGENTS.md` where the host supports it.
- Otherwise, place the same short pointer in the host’s configured workspace-instruction file.
- If custom instructions are not automatically loaded, explicitly include the canonical README and selected prompt in the session context.
- Do not create separate Claude/OpenCode/Agy copies of every prompt unless the host requires generated wrappers.

Prompts should be **explicitly invoked**, not automatically executed when a repository opens.

## 5. Make the documents accessible in multi-repository sessions

The recommended workspace is:

```text
<WORKSPACE>/
├── agentic-sdlc-kit/       # Canonical documents and central records
├── nexum/                  # Target repository for the current work package
├── agentic-mods/
├── ci-agent/
└── ...
```

At session start, supply:

```text
UEO_DOCS_DIR=<WORKSPACE>/agentic-sdlc-kit/docs/architecture/universal-engineering-orchestration
UEO_OPS_DIR=<WORKSPACE>/agentic-sdlc-kit/docs/operations/universal-engineering-orchestration
TARGET_REPO=<WORKSPACE>/<repository>
WORK_PACKAGE=<WP_ID>
```

These are session inputs, not necessarily environment variables that every tool must support.

If a tool can access only one repository:

1. Provide read access to a sibling Kit checkout if the host supports it.
2. Otherwise, attach the canonical README and only the documents required by the work package.
3. Use a pinned canonical URL after the documents are merged, if the host has authorized repository/web access.
4. If none of these is possible, stop and report missing context.

Avoid adding a Git submodule or vendored document copy to every repository solely for prompts. If a generated snapshot becomes unavoidable, mark it read-only and record its source Kit commit; never edit it independently.

## 6. Place executable fixtures and evidence correctly

Use the existing test layout in each repository.

### Central orchestration fixtures

Place manifests and harness code under the Kit’s test tree:

```text
<existing-test-directory>/
└── fixtures/
    └── universal-engineering-orchestration/
        ├── ae01-explanation/
        │   └── fixture.yaml
        ├── ae02-defect-repair/
        │   └── fixture.yaml
        └── ae07-cross-repository/
            └── fixture.yaml
```

A fixture manifest should reference pinned source revisions and describe safe setup, not contain production resources.

### Provider-local tests

Keep provider behavior tests with their owning repositories:

- Nexum: crash, checkpoint, retry, sandbox, and execution-result tests.
- Agentic Mods: disconnect, reconnect, correction, cancellation, and approval presentation.
- Memory Kit: provenance, review state, conflict, unavailability, and learning-proposal tests.
- CI Agent: stale CI, changed PR head, unavailable CI, and remediation-separation tests.
- Skill packs: descriptor validation and granular-loading tests.
- Rails Flow Explorer: revision binding and analysis-limitation tests.
- Release Kit: preparation versus publication and artifact/target-binding tests using controlled fixtures.

Central acceptance runs reference these provider-local test results rather than copying all their tests into the Kit.

## 7. Recommended PR and rollout order

### PR 1 — Documentation only, in `agentic-sdlc-kit`

Include:

- The canonical README.
- All 13 architecture documents.
- The operations README and templates.
- The prompt pack.
- A link from the repository’s existing documentation index.
- Optional short agent-instruction pointers.
- Documentation link and formatting checks.

Do not include implementation code or declare any scenario supported.

### PR 2 — D0 audit records

After executing the audits, add:

- Source-linked repository audit records.
- Authority and execution-path matrices.
- Active-PR dependency notes.
- Confirmed/rejected audit leads.
- Selected fixture manifests.
- Initial D1/D2 work packages.
- Any separately owned critical containment issues.

`CURRENT_STATUS.md` should link to these records and state whether D0 passed, remains open, or has blockers.

### PR 3 onward — One work package at a time

Each implementation PR should contain or reference:

```text
Work-package ID
Target roadmap gate
Revised source SHA
Architecture documents and sections consulted
Actual changes
Positive verification
Negative and degraded verification
Existing-work preservation evidence
Recovery and rollback evidence where applicable
Checks not run
Unsupported scope
Gate recommendation
```

For cross-repository changes, keep separate repository PRs and link them to the same central work package and acceptance run.

## 8. Placement acceptance checklist

Before considering the documentation placement complete, verify:

- All 13 documents exist once in the canonical Kit directory.
- The README’s relative links work.
- The prompt pack has an index and variables are clearly marked.
- The operations directory separates audits, work packages, gates, coverage, and acceptance records.
- No full logs, secrets, or production data were committed.
- No other repository contains an independently editable copy of the architecture.
- Every participating repository has, at most, a short local integration pointer.
- Agent instruction files are concise and conditional on UEO work.
- No prompt automatically triggers broad implementation.
- Test fixtures use disposable state and pinned revisions.
- Current support status is backed by acceptance-run links.
- Machine-specific absolute paths are not committed.
- The documentation PR makes no implementation or support claims.

## Immediate next action

Start with the **documentation-only PR in `agentic-sdlc-kit`**, followed by the D0 audit records. Do not open implementation PRs across Nexum, Agentic Mods, Memory Kit, CI Agent, and the skill packs simultaneously.

Once the documents are merged, each coding-agent session needs only four inputs:

```text
Canonical documentation location
Target repository
Central work-package ID
Acceptance scenario or gate
```

That gives every host the same operating instructions while keeping implementation and evidence in the repositories that actually own them.
