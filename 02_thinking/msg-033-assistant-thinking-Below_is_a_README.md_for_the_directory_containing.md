<!--
chat: Universal Engineering Orchestration Architecture
msg: 33 of 37
role: assistant
model: kimi-k3.1-pro
section: thinking
chars: 13793
-->

I need respond to user asking create README.md and how AI coding agent should refer/use 13 docs to incrementally implement verify complete complete development. Should produce README content, likely in repo agentic-sdlc-kit docs architecture? Should consider all 13 docs generated. Should make coherent README with reading order, status, source of truth precedence, agent operating loop, phases, per-task instructions, evidence gate, workflows, incremental implementation, verification, definition done, commands examples conceptual not asserted. Should avoid duplicating enormous. User wants README.md and how agent should refer/use documents. I should create full README perhaps includes section "AI coding agent guide" or separate agent guide? User said "Now let's create a README.md and how an ai coding agent should refer and use these 13 documents to incrementally implementation, verify and complete this complete developement". Could produce README.md with explicit AI agent usage workflow. Perhaps include "agent bootstrap prompt" copy-ready. Should use 13 docs names exactly. Should emphasize not implement all at once, no multi repo rewrite, inspect current source, design proposed not current, evidence. Should define authoritative document map and conflict precedence. Include "start here" table with 13 docs and when to consult. Include status legend Proposed/Verified? Make sure consistency with stages D0-D8, acceptance suites AC-*, scenarios AE-01..07, negative NEG, migration M0-M7, contract profiles etc. Should avoid contradictions: D4 says six scenario except cross repo dimension; D5 cross repo. Should guide incremental steps.

Should decide placement: README for document set maybe `docs/architecture/README.md` or root? Since 13 artifacts created in agentic-sdlc-kit unspecified. Could say "Proposed location: `docs/architecture/universal-engineering-orchestration/README.md`; if docs are at repository root, keep links relative and same dir." Better no ambiguity? I can title `README.md` and links relative to same directory. Include "This README indexes and operationalizes..." It is document set README, not entire Kit project readme. If root README maybe should describe Agentic SDLC ecosystem? User likely wants README.md for docs folder. I can state "Below is a README for the directory containing the 13 documents. It also serves as the operating guide for AI coding agents." That handles.

Should probably include comprehensive full markdown ~500-700 lines? Previous responses giant. Should enough. I can deliver ~350-450 lines perhaps 500. Should not include all 13 contents again. Should make practical agent algorithm, document reference matrix, rules, implementation cycle, task packet, acceptance gate checklists, state reporting, progress ledger, change control, recovery, definition of done, anti-patterns, bootstrap prompt. Should specify agents must not use docs as permission to modify repositories or claim current behavior. Should have "document precedence" careful: source code/runtime > acceptance plan? Normative design vs user explicit current instructions. Proposed hierarchy:
1 current explicit task and repo governance/security policy (within user request).
2 inspected source/tests/runtime for current-state facts.
3 GOVERNANCE... for invariants and policy semantics.
4 CONTRACTS... for schema semantics.
5 ORCHESTRATION... and integration architecture.
6 acceptance plan for evidence/gates.
7 docs specialized.
But conflict resolution shouldn't imply acceptance overrides contracts? Better not single linear precedence for all topics. Use authority by concern table, plus current source for current behavior, policy for action. Document conflict: do not choose convenient, log and resolve owner. For same concern latest approved version? Should define.

Should include docs status labels. Perhaps all 13 "Draft/proposed" initially, and README not assert implementation. Link docs and usage. Table:
1 vision scope/non-goals, consult at task start and scope disputes.
2 orchestration control loop.
3 taxonomy candidate intents etc.
4 capability discovery.
5 contracts.
6 recipes.
7 context/catalog.
8 integration.
9 governance.
10 lifecycle coverage.
11 migration map.
12 roadmap.
13 acceptance plan.
Should mention canonical owner proposed. If user wants implementation complete, agent should maintain artifacts:
- `audit/` evidence records (not mandatory path? proposed)
- implementation work packet per stage, not need create new docs?
- Work execution record fields.
Could define `.agentic`? Avoid speculative platform file paths. Use `implementation/...`? Better "Store these in the location chosen by repository conventions; do not invent a second state store." A table of required records with IDs, not paths: AuditRecord, ChangeRecord, TestRun, CoverageRecord, GateDecision. Use existing work tracking where available.

Should describe start:
- Read README, vision, roadmap, acceptance, migration, current repo instruction; determine current stage.
- Do not read all docs fully each task; read required sections progressively.
- Determine highest completed stage based on evidence, not code presence.
- choose next unmet gate; if critical safety issue, prioritize containment.
- create work package: objective, stage/gate, current revisions, scope, non-goals, dependencies, docs sections, test fixtures, commands, support label, rollback.
- audit first D0; inspect active PR separately; record no claims from docs.
- plan minimal contracts.
- TDD behavioral changes platform.
- verify negative tests.
- update docs/support only after tests.
- gate decision.
- commit? No merges/publication etc without authorization.
- stop conditions.

Document loading matrix by task:
Read-only explanation: docs 2,3,4,5 core profile,6 understand,7 local,9 A0/A1,13 AE-01.
Defect: 2,3,5 exec,6 defect,8 exec,9,11 adapter,13 AE-02.
Feature: 2,3,5,6 feature,8,9,11,12 D4,13 AE-05.
Cross repo: 7,8,9,11,12 D5,13 AE-07.
Migration etc.
Could include concise table.

Should define "completion" levels:
Task complete (code+tests), scenario accepted, stage gate exited, supported-scope declared, programme complete? "Complete development" is not every taxonomy item implemented; complete initial platform means D0-D5 and final acceptance package, consolidation D6? User wants complete development maybe all programme. Should clarify final state:
- Initial integrated programme complete only D0-D5? D6 support hardening perhaps required before supported. For "complete development" all roadmap work packages? D7/D8 continuous never absolute done. README should state "Do not interpret 'complete' as all future engineering activities or permanent completion. Initial development programme complete when D0-D6 relevant gates and final 15-point acceptance demo pass in declared scope; D7 optional expansions independently gated, D8 continuous." But original roadmap initial final acceptance? Document 13 Section 24 says integrated initial platform accepted when 15 items. For "complete development" likely use 13 docs to implement all. I can distinguish:
  * Vertical slice complete: D0-D5 with scenarios.
  * Production-ready bounded release: D6 for declared scopes, governance etc.
  * Lifecycle expansion: D7 each independently; not required for initial platform.
  * Continuous: D8 no terminal.
This is useful.

Should include acceptance tests IDs and stages mapping.
- D0 audit fixtures.
- D1 AC-CON, relevant AC-ORCH.
- D2 AE-01, AC-ROUTE, AC-CTX, NEG etc.
- D3 AE-02, AC-GOV, AC-EXE, AC-EVD.
- D4 AE-03–AE-06, AC-COMP, AC-HOST.
- D5 AE-07.
- D6 migration/rollback/support.
- D7 activity-specific.
- D8 continuous.

Agent verification rules:
- no test = not_run
- failed test report and don't mark stage passed.
- not use "all tests passed" if only subset.
- validate real integrations not just mocks.
- compare before/after state, preserve work.
- run baseline first, record pre-existing failures.
- use isolated fixtures, no production creds.
- record test environment, command, commit SHAs, logs, artifact digests.
- repeat non deterministic.
- security release blockers.
- human approval not from tests.
- support claim limitations.
- stop if unauthorized or missing permission.

Progress output template:
```
Stage: D3
Work package:...
Status...
Audited revisions...
Intent...
Docs consulted...
Changes...
Verification table command/result...
Negative tests...
Existing work...
Evidence...
Limitations...
Gate...
Next...
Actions not performed...
```
Could be concise.

Copy-ready agent assignment prompt:
```
You are implementing... Start by reading...
Do not implement whole architecture...
Determine current stage...
...
```
Should be copy ready but not huge. Include dynamic user request placeholders. Good.

Potential include Markdown relative links all docs. At top "Status: Proposed design and implementation control document". "The documents describe target behavior; they are not proof current repository supports it." Bold.

Should mention README itself doesn't replace repo root instructions and existing AGENTS.md; agent must obey local instructions. If conflicts, stop/record. Do not modify governance from content.

Could create two files: README.md plus `AI_AGENT_IMPLEMENTATION_GUIDE.md`? User asked "create a README.md and how an ai coding agent should refer and use these 13 documents" singular output maybe one README with guide. Better one README containing all. Could perhaps optional separate "agent execution contract" within README. Should not create 14th design doc, keep exactly 13 + README.

Should not mention tools unavailable. I can just provide markdown full. Response intro one sentence and code block. Closing note next action D0, not another doc. No need ask.

I'll formulate with appropriate length ~450 lines. I have huge token budget but output manageable maybe 10k words? Should thorough.

I'll outline README:

# Universal Engineering Orchestration
Status...
Purpose
Important current-state boundary
Quickstart for human and agent
Document set table 13
Authority by concern / source of truth
Support/completion vocabulary
AI coding agent operating model:
 1 bootstrap and inspect instructions
 2 locate current stage from evidence
 3 select one gate
 4 load docs progressively
 5 produce work package
 6 inspect/audit
 7 write plan and baseline
 8 implement small behavioral change
 9 verify
 10 integrate/recover/rollback
 11 evaluate outcome
 12 gate and update docs.
Could condense 12 into 8 cycle with explicit sub bullets.

Document loading map table.
Roadmap execution table D0-D8.
Work package template YAML or md.
Implementation rules detailed.
Verification protocol with baseline, test tiers, negative tests, evidence record.
Gate rules / blockers.
Stage completion and program done.
Change management and doc updates.
Progress report template.
Copy-ready prompt.
Human approval boundaries.
Anti-patterns.
Maintenance.

Make sure references to 13 docs correctly. Use links relative. Table in reading order maybe grouped.
Document names:
ECOSYSTEM_PRODUCT_VISION.md
UNIVERSAL_WORK_ORCHESTRATION.md
WORK_INTENT_TAXONOMY.md
CAPABILITY_DISCOVERY_AND_ROUTING.md
UNIVERSAL_WORK_CONTRACTS.md
ADAPTIVE_WORKFLOW_RECIPES.md
DEVELOPER_CONTEXT_AND_REPOSITORY_CATALOG.md
CROSS_REPOSITORY_INTEGRATION_ARCHITECTURE.md
GOVERNANCE_AND_AUTONOMY_MODEL.md
COMPLETE_DEVELOPER_LIFECYCLE_COVERAGE.md
ECOSYSTEM_MIGRATION_MAP.md
IMPLEMENTATION_ROADMAP.md
ACCEPTANCE_AND_EVALUATION_PLAN.md

Current docs all "Draft" etc. README says don't mark accepted until review.

Authority table:
- Current implementation facts: inspected code/tests at SHA + reproducible runs
- Allowed actions: explicit current request, applicable policy, repo instructions, exact approvals
- Target product: vision
- orchestration: universal...
- public data: contracts
- sequence: roadmap
- migration: migration
- verification: acceptance.
"If docs conflict, do not resolve by choosing less restrictive. Record conflict, keep safe path, get owner decision." Good.

No requirement to read all docs end-to-end per task. All agents initial read README + relevant instructions + current stage sections. Use document matrix.

D0 no code except audit/containment. D1 minimal. D2 etc.

"Programme complete" nuance:
- A task is implemented not necessarily verified.
- D0-D5 accepted = initial vertical slice accepted (not production).
- D6 = bounded support candidate after rollback etc.
- D7 expansions optional and D8 continuous.
- "The words 'complete development' must never be used to claim universal coverage." Good.

Definition of done per work package:
- source links etc.
- tests positive/negative.
- no regressions? "relevant existing checks run; failures categorized" not require no pre-existing.
- no critical failures.
- docs update.
- rollback tested if support.
- human approval recorded if needed.
- external actions not performed explicit.
- work status completed only required claims passed.
- if unavailable tests partial.
- evidence run record.

Potential include code commands? Since actual repo unknown, no specific npm test. Use placeholders and require package scripts discovered. Do not invent commands. In prompt "use repository-defined package manager and test commands; do not invent commands."

Should mention no direct writes to main or PR merge etc without auth. If task includes only design, no code.

Should I include `README` as actual content no outer explanatory text? Yes.

At end "Recommended immediate agent assignment: execute D0 for first-slice components and produce audited D1/D2 work package; do not begin broad implementation." Nice.

I'll craft polished markdown.

I need ensure no false "all 13 completed" maybe user knows. I can state status draft. No citations needed.

I'll write around 500 lines? Could be 350.
