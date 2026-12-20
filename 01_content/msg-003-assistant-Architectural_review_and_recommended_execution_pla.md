<!--
chat: Universal Engineering Orchestration Architecture
msg: 3 of 37
role: assistant
model: kimi-k3.1-pro
section: content
chars: 9667
-->

## Architectural review and recommended execution plan

The direction is sound: **one intent-driven engineering environment, one governance authority, and many discoverable capabilities**. The main risk is now scope—not vision. Trying to introduce 18 top-level contracts, 14 workflow families, a catalog, and 13 design documents before proving one execution path would create another large control plane without demonstrating interoperability.

I would preserve the target architecture but narrow the first implementation considerably.

One important limitation: **I have not inspected the referenced repositories or pull requests in this session**. Claims about current workflow modes, completion paths, PR status, and repository ownership should therefore be treated as inputs to verify, not established audit findings. Producing the requested repository-grounded deliverables requires repository checkouts or read access.

### 1. Refine the architecture before implementing it

#### Intent inference must not become an authorization mechanism

Intent classification should propose a plan; it should never determine permissions or completion by itself.

The resolution pipeline should be:

```text
Observe request and repository state
        ↓
Infer one or more candidate intents, with rationale
        ↓
Deterministically filter capabilities by:
stack · inputs · permissions · trust · compatibility · availability
        ↓
Rank and select the minimum sufficient capability set
        ↓
Select a recipe and verification profile
        ↓
Evaluate policy for each proposed action
        ↓
Execute, collect evidence, and replan when necessary
        ↓
Derive the outcome from verified claims
```

Low-confidence intent inference should not block safe read-only work. The environment can proceed with stated assumptions. It should request clarification when ambiguity would materially change scope, risk, or irreversible actions.

#### Keep `WorkContext` as a snapshot, not a mutable state dump

Avoid making `WorkContext` the place where every component writes arbitrary state. Use:

- Immutable context snapshots with IDs and revisions.
- Explicit references to repository, memory, artifact, and capability state.
- A separate mutable work projection owned by the Kit.
- Execution state owned by Nexum.
- Events for audit and coordination, not as a second lifecycle database.

This prevents context snapshots, runtime checkpoints, memory, and lifecycle state from becoming competing authorities.

#### Make completion claim-based

A workflow should not complete merely because its final task returned successfully. Completion should be derived from explicit claims and their evidence.

```ts
type VerificationState =
  | "passed"
  | "failed"
  | "not_run"
  | "inconclusive"
  | "not_applicable";

interface ClaimAssessment {
  claim: string;
  state: VerificationState;
  evidenceIds: string[];
  limitations: string[];
}
```

For example:

- “The regression test fails before the fix” → verified or unverified.
- “The regression test passes after the fix” → verified or unverified.
- “Public API compatibility is preserved” → verified, partially verified, or unverified.
- “The POC is production-ready” → not applicable unless separately established.

`not_run` must never silently become `passed`, and `not_applicable` requires a reason.

#### Bind approvals to exact actions

A3/A4 authorization should apply to individual actions, not broadly to an entire session. An approval should bind to:

- The requested operation.
- Repository and revision or working-tree fingerprint.
- Relevant diff or action payload hash.
- Requested external target.
- Expiration and policy version.

If the action materially changes, approval must be reevaluated. Meanwhile, unrelated read-only or reversible work can continue.

#### Model cross-repository outcomes explicitly

There is no atomic “completed” state across independently changing repositories without additional transactional machinery. Each repository needs its own outcome, plus an aggregate outcome.

If the Rails API change succeeds but the React consumer is unverified, the work is **partially completed**, not completed with a warning.

### 2. Reduce the initial contract surface

The full conceptual model is useful, but the first implementation only needs eight top-level contracts:

1. `WorkRequest`
2. `WorkContextSnapshot`
3. `WorkPlan`
4. `CapabilityDescriptor`
5. `ExecutionRequest`
6. `ExecutionResult`
7. `EvidenceEnvelope`
8. `WorkOutcome`

`WorkIntent`, `WorkTask`, `ApprovalRequirement`, `VerificationProfile`, and `WorkProgress` can initially be nested types. `WorkEvent` can be added with the first cross-process integration.

Also separate:

- **Static capability descriptor:** identity, compatibility, inputs, outputs, trust, permissions.
- **Runtime capability status:** reachable, authenticated, healthy, last checked.
- **Resolution decision:** selected or rejected, rationale, alternatives, and policy result.

An installed but unhealthy capability must not be treated as available.

Existing `app`, `feature`, `fix`, `refactor`, and `review` entry points should initially remain intact behind a compatibility adapter that maps them to recipes. That provides a migration path without immediately replacing the existing engine.

### 3. Prove the architecture in dependency order

#### Phase 0 — Evidence-backed repository audit

Before proposing repository-specific migrations, record:

| Field | Required evidence |
|---|---|
| Repository and commit SHA | Exact inspected revision |
| Actual responsibility | Derived from code and tests |
| State owned | Lifecycle, execution, memory, UI, or other |
| Completion paths | Including recovery and single-agent paths |
| Public contracts | APIs, CLI, schemas, events, MCP surfaces |
| Evidence produced | Format, provenance, and revision binding |
| Existing dependencies | Direct and cross-repository |
| Verification performed | Commands, results, and limitations |
| Proposed change | Owner, migration, and acceptance criteria |

Inspect active PRs separately; do not describe unmerged changes as current default-branch behavior.

#### Phase 1 — Read-only vertical slice

Implement only:

- Request intake.
- Repository snapshotting.
- A minimal capability registry.
- Deterministic capability filtering.
- One `explain/explore` recipe.
- Evidence-backed reporting.
- A compatibility facade over the existing Kit entry point.

This proves that an explanation request can proceed without a specification, TDD cycle, code changes, or unnecessary approval.

#### Phase 2 — First governed write path

Add the bug-fix scenario, including:

- Dirty-worktree detection and preservation.
- Explicit before/after revisions or fingerprints.
- Reproduction and regression verification.
- Sandbox or scoped execution.
- Honest handling of unavailable tests.
- Recovery from interruption.
- Kit-owned outcome evaluation.

This is the first meaningful test of whether the new orchestration layer adds value rather than merely renaming the existing workflow engine.

#### Phase 3 — Remaining scenarios

Add architecture improvement, POC, existing feature workflow, and PR review. Then make one scenario cross-repository and cross-skill-pack. Only after these paths work should the broader taxonomy and automatic catalog discovery be generalized.

### 4. Acceptance scenarios should include failure behavior

| Scenario | Minimum acceptance condition |
|---|---|
| Explain existing code | No source modifications; claims cite source evidence; unavailable optional analysis degrades gracefully |
| Fix a defect | Existing changes preserved; regression evidence is revision-bound; missing tests produce limitations, not passes |
| Improve implementation | Baseline established where feasible; bounded diff; compatibility and unverified claims reported separately |
| Create a POC | Can complete at experimental maturity without implying production readiness |
| Implement a feature | Existing public workflow remains compatible; suitable verification still enforced |
| Review a PR | Findings bind to the reviewed revision; CI findings enter the shared evidence model |
| Cross-repository change | One failed or unverified component produces an aggregate partial outcome |
| Consequential action | Approval is required and bound to the exact action; changing the action invalidates approval |
| Recovery | Resume uses recorded state without repeating completed side effects or discarding developer work |

Run these against real repositories with reproducible commands. Documentation alone should not count as integration verification.

### 5. Recommended deliverable order

Rather than writing all 13 documents aspirationally, produce them in this order:

1. Repository audit and evidence appendix.
2. `ECOSYSTEM_MIGRATION_MAP.md`
3. `CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md`
4. `UNIVERSAL_WORK_CONTRACTS.md`
5. `UNIVERSAL_WORK_ORCHESTRATION.md`
6. `CAPABILITY_DISCOVERY_AND_ROUTING.md`
7. `GOVERNANCE_AND_AUTONOMY_MODEL.md`
8. Vertical-slice implementation and executable acceptance tests.
9. Remaining taxonomy, recipe, catalog, roadmap, and evaluation documents informed by the results.

The immediate architectural objective should therefore be:

> **Prove one read-only request and one governed write request end to end, with explicit authority boundaries, preserved developer work, graceful degradation, and evidence-derived outcomes—before scaling to the complete developer lifecycle.**

That keeps the ambitious product vision intact while preventing the orchestration platform itself from becoming the next source of unnecessary ceremony.
