# Architecture Overview

The ecosystem implements a runtime-independent SDLC system with evidence-gated completion.

## Layers

1. Deterministic tools produce facts.
2. Skills encode engineering judgment.
3. The kit enforces process and evidence.

## Core model

```text
WorkRequest -> WorkRoute -> WorkContext -> WorkPlan -> WorkOutcome
```

Supporting concepts:
- `EvidenceEnvelope`
- completion verdicts
- autonomy policy (A0-A4)
- risk bands
- capability enforcement
- repository identity and revision evidence
- memory port

## Universal Engineering Orchestration docs

See the detailed architecture documents under:

- `docs/architecture/universal-engineering-orchestration/`

Key documents:
- `UNIVERSAL_WORK_ORCHESTRATION.md`
- `CAPABILITY_DISCOVERY_AND_ROUTING.md`
- `UNIVERSAL_WORK_CONTRACTS.md`
- `CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md`
- `GOVERNANCE_AND_AUTONOMY_MODEL.md`
- `HOST_CONFORMANCE.md`
