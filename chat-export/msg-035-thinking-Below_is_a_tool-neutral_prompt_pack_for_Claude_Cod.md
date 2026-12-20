<!--
chat: Universal Engineering Orchestration Architecture
msg: 35 of 37
role: assistant
model: kimi-k3.1-pro
section: thinking
chars: 15660
-->

I need respond to user: "Provide a list of prompts that I should use in the ai coding agents tools like claude code, agy, opencode etc available or i have access to". Should infer wants copy-ready prompts for coding agents to incrementally implement/verify/complete docs programme using README and 13 docs. Should provide list prompts perhaps sequential, host-neutral Claude Code/Agy/OpenCode. Perhaps mention only use accessible tools no need specific tool feature assumptions. Should avoid claim knowledge of agy? User says "agy" perhaps Antigravity? Agy coding agent? Could be "agy" tool. I can provide generic prompts compatible. Should include initial global prompt and sequential prompts per stage/work packages, specialized review, verify, security, acceptance, support. Should not overwhelm? But user asks list. Should be comprehensive. I have huge context but need synthesize concise yet actionable prompts.

Should decide structure:
- Short usage rules: one prompt per session/work package, run from repo root or workspace, update paths/placeholders, begin with P00 bootstrap/current-state detection, don't skip gates, don't run all at once, don't paste entire set, use same artifacts.
- Definitions placeholders: `${DOCS_DIR}`, `${REPO_ROOT}`, `${WORK_PACKAGE}`, `${SCENARIO}`, `${HOST}`, etc. Could be readable `<...>`.
- Prompt 00: initialize agent/baseline/audit access, no code. Locate docs, repo instructions, inspect status, output current evidence and next work package. Could be bootstrap.
- Prompt 01 D0 bounded ecosystem audit (read-only, source revision, active PR if permitted, no network without allowed, output audits). Should break into audits to prevent huge task: audit orchestration Kit, execution, host/memory, routing/providers, fixtures. Perhaps 5 prompts.
- Prompt 02 Fixture selection/harness.
- Prompt 03 D1 contracts/invariants.
- Prompt 04 D2 read-only explanation.
- Prompt 05 D3 defect write and governance (perhaps separate: execution policy, defect path, recovery).
- Prompt 06 D4 adapters/scenarios: split feature adapter, improvement, POC, PR review, host/memory.
- Prompt 07 D5 cross-repo.
- Prompt 08 D6 shadow/consolidation, host support.
- Prompt 09 D7 expansion.
- Prompt 10 D8 continuous eval.
- Prompt generic implement next work package.
- Prompt verify current work package (independent verifier), prompt review without code, prompt security/adversarial, prompt failure triage/regression, prompt acceptance gate, prompt docs sync, prompt resume session, prompt migration/deprecation, prompt release (only controlled) perhaps no live release.
- Host-specific launch wrappers for Claude Code, OpenCode, Agy/generic: perhaps prompt to inspect available tools and state limitations. Since tools have varying support. Should mention no tool names required in task prompts; use tool-agnostic and adapt slash commands.
- Could provide commands? User asks prompts, not commands. Avoid host-specific CLI commands because not sure. Can include "paste prompts into whichever tool; if tool supports separate subagents, use separate fresh session for independent verification". Agy perhaps "Agy" no need define.

Should decide length. Could be 20 prompts with code blocks each, perhaps ~7k tokens. Previous answers enormous. I can provide 18 prompts with useful content not redundant. User wants list of prompts to use. Should likely copy-ready. Should provide an ordered prompt pack, covering implementation complete. Each prompt references README and docs. Should include no code access claims. Prompt content should be concrete enough for coding agent.

Could open:
"Use these as sequential, copy-ready prompts. They are tool-neutral and work in Claude Code, OpenCode, Agy, or similar coding agents. Replace placeholders. Do not run them all at once. Start with Prompt 0 in every new workspace, then one implementation prompt and one independent verification prompt per work package. If agent cannot inspect remote repos, stop and ask for checkout/access instead of guessing."
Then variable block:
```
DOCS_DIR=<path...>
TARGET_REPO=<...>
WP_ID=<...>
...
```
Perhaps no env syntax necessary, just placeholder descriptions.

Master prompt:
```
You are working on Universal Engineering Orchestration...
Read <DOCS_DIR>/README.md ...
Do not implement yet. Detect current stage...
Return ...
```
This overlaps with README assignment but useful.

Prompts sequential:
0. Workspace/bootstrap + access:
- Determine host capabilities and tools? No code changes.
- Locate docs/repo instructions.
- list repos available, permissions/network.
- check git state read-only.
- produce session facts, blockers.
- don't assume remote access.
1. Determine current stage/next WP.
2. D0 audit Kit and execution etc? Should audit manageable. Could have 2.1 audit one repository generic, 2.2 select fixtures. Instead of every component prompts, generic repeated per repo with `REPOSITORY` and `AUDIT_PURPOSE`. But user asks list prompts likely they want explicit ready-to-use prompts. I can provide one generic repeated for repos. Could list order of repos to audit: agentic-sdlc-kit, nexum, agentic-mods, agent-memory-kit, relevant pack/router, CI provider, RFE/catalog, additional. Prompts:
- P01 bootstrap/current stage.
- P02 D0 repo audit.
- P03 D0 cross-component authority/execution-path audit.
- P04 D0 fixture/harness.
- P05 D1 core contracts & work projection.
- P06 D2 read-only vertical slice.
- P07 D3 execution/policy adapter.
- P08 D3 defect repair & evidence.
- P09 D3 recovery & adversarial verification.
- P10 D4 improvement+POC? Better one work package at a time, have prompts separate:
  P10 feature compatibility adapter
  P11 improvement recipe
  P12 POC recipe
  P13 PR/CI review
  P14 host+memory adapters (separate one host/memory? Could be generic provider adapter)
- P15 D5 cross repo
- P16 D6 shadow routing + consolidation (split prompts shadow evaluation vs deprecate)
- P17 support/host hardening
- P18 D7 expand one activity
- P19 D8 regression/continuous evaluation
- P20 generic independent reviewer
- P21 fix failing acceptance test
- P22 gate reviewer/docs sync
- P23 final integrated acceptance.

This could be 24 prompts, long. Could combine but clear. Also universal "next work package" and "independent verification" repeated. I can reduce to 16 prompts plus reusable ones.

Perhaps user expects specific prompt text like "Start implementation", "Continue development", "Verify all", etc. Should make them practical. Should avoid asking agents to execute broad huge implementation in one prompt. Each prompt should be bounded and force stop conditions. I can include common preamble referenced not repeated? If prompts reference "Apply README operating contract" then each can be shorter. But user wants copy-ready. I can define "Prepend Prompt A to every implementation prompt" or each prompt says "Follow README operating contract". Simpler.

Potential response structure:
1. How to use
2. Global prompt (run at session start)
3. Sequential prompts table list with code blocks.
4. Reusable prompts.
5. Host usage notes.

Make sure no claims that Claude Code etc can read docs automatically. I say if no filesystem/web/remote access provide checkouts.

Detailed prompt text:
P00:
```
You are starting a fresh implementation session...
DOCS_DIR=...
AVAILABLE_REPOS=...
Read ... README and repo instructions. Do not modify files.
1 inspect accessible...
2 determine current accepted stage from run evidence...
3 inspect git states read-only...
4 report missing access...
5 recommend one next WP...
Stop after report.
```
P01 D0 audit one repo:
```
Audit <REPO> at current default branch and record SHA. If active PR inspection authorized list relevant open PRs separate. Trace... Do not assume. Write/update only audit doc if doc edits allowed? This prompt can update audit docs. Source code untouched. Commands read-only, test execution perhaps tests can execute scripts and write caches; need caution. "Do not execute repository-defined scripts in this audit unless separately approved; use existing test metadata; record tests not run." But D0 wants reproducible verification, can run safe tests after inspect? Better: "Run only pre-approved/read-only audit commands. If executing tests/builds is needed, propose it and report not run unless current task policy allows." Good.
Output template.
P02 authority map:
"Using audits, build cross-component state ownership and execution path matrix, find duplicate lifecycle and bypass leads; mark unverified; identify containment".
P03 fixtures:
"Create versioned disposable fixture plan and minimal harness; no production credentials. Implement fixture harness? if code changes allowed, bounded D0 fixture work package. Prove setup/cleanup, negative cases."
P04 D1:
"Implement only D1 core profile needed for D2/D3; schema/type conformance, projection, idempotency, snapshots, outcome invariants. Do not build catalog/broker etc. TDD. Tests ... Stop ...".
P05 D2:
"Implement AE-01. Ensure no source modification in target fixture, minimal capability registry etc. Before/after hashes, optional analyzer unavailable. No TDD for explanation fixture but platform changes test-first."
P06 D3 execution policy:
"Implement one execution provider adapter; all paths? Only supported path, enumerate alternates and restrict if not governed. Policy exact scopes, process/network/credentials, dirty preservation. tests."
P07 D3 defect:
"AE-02 including missing tests, pre-existing failure, success not completion."
P08 D3 recovery:
"interruption, duplicate command, stale state, uncertain effect. No live external effects."
P09 D4 generic one scenario:
Could provide 4 short separate prompts in a subsection:
- AE-03 improvement
- AE-04 POC
- AE-05 feature adapter
- AE-06 PR review
Each concise code block.
P10 host/memory adapter generic.
P11 D5 cross repo.
P12 D6 shadow routing & consolidation.
P13 support declaration.
P14 D7 expansion generic.
P15 independent verification.
P16 failure repair.
P17 acceptance gate/final.

Perhaps include resume prompt.

Also "completion prompt" final should not claim complete if D8 ongoing; run final integrated acceptance and report unverified. "Do not fix code during review". Good.

Host-specific usage:
- Claude Code/OpenCode/Agy: use fresh session per work package, grant only required directory permissions, don't give production credentials, use read-only/plan mode for audits/reviews if available, execution mode for bounded WP. These features may vary; "if available". Use independent fresh agent for verification.
- Don't paste prompts wholesale; sequential.
- Remote active PR inspection: if no auth, mark unverified.

Perhaps output filenames? Agents create design docs in agentic-sdlc-kit? User wants implementation. I can suggest artifacts:
`implementation/audit/`, `implementation/work-packages/`, `implementation/acceptance/`? I haven't specified paths. Avoid inventing required repo layout; say "use repository's existing tracking convention; if none, propose one before creating files." Could use outputs in response only.

Should perhaps mention "replace `<DOCS_DIR>` with path containing all 14 docs (README + 13)". Good.

Should answer with list and copy-ready prompts. Could be 20 code blocks ~4000-6000 words? Desired 4 perhaps ~3500 words. I can make 15 prompts each 100-200 words = 2500. Enough.

I'll design exact response:

Opening:
"Below is a host-neutral prompt pack. Use in order, one WP per session. Prompt 0 -> D0 etc. Each implementation prompt should be followed by Prompt V and gate prompt G. Do not ask an agent to implement all 13 docs at once."

"Set placeholders:
`<DOCS_DIR>` etc. Prompts assume repo checkout; if not available agent must stop."

Prompt 0 "Bootstrap and select next WP"
Prompt 1 "D0 audit one repository" repeat order list.
Prompt 2 "D0 synthesize authority + fixtures"
Prompt 3 "D1 core foundation"
Prompt 4 "D2 read-only slice"
Prompt 5 "D3 execution & policy adapter"
Prompt 6 "D3 defect-repair"
Prompt 7 "D3 recovery"
Prompt 8 "D4 one scenario" perhaps includes placeholder `<AE-03 ...>`, not explicit 4? To be copy-ready, list short variants in a table, and one generic prompt. Could create four compact prompts under a shared "D4 scenario prompt" with `SCENARIO=...`. It is still copy-ready after replacing.
Prompt 9 "Host/memory/CI adapter" generic.
Prompt 10 "D5 cross repository".
Prompt 11 "D6 consolidation/support hardening".
Prompt 12 "D7 one new lifecycle activity".
Prompt 13 "D8 regression".
Then reusable:
V independent acceptance verifier
F fix failure
R resume
G gate/support reviewer
Final integrated acceptance prompt.

Perhaps 18 total.

Should have prompts incorporate docs filenames, acceptance names. Good.

Prompt 8 generic:
```
Implement exactly one D4 scenario: <AE-03|...>. Read...
Do not implement others. For AE-05 preserve...
```
Could include scenario-specific one-line requirements in prompt:
- AE03 read-only assessment + bounded refactor; API compat.
- AE04 negative POC etc.
- AE05 adapter one writer.
- AE06 stale CI.
This is sufficient.
Prompt 9 generic integration could risk combining host/memory; tell select one.
Prompt 11 D6 must not deprecate without consumer audit and rollback. Good.

Independent verifier prompt should use fresh session and no code changes:
- inspect acceptance run and code, independently rerun only authorized checks, not trust report, compare before/after, list each assertion state, identify unsupported support claims.
- If critical failure stop and no fix.

Failure repair:
- reproduce failed assertion, add regression test, smallest fix, no scope expansion, preserve existing work.
- rerun original plus adjacent negatives.
- do not delete/weaken tests.

Gate:
- independent reviewer, read-only, evaluate stage exit, choose proceed etc, support scope.
- no support claim if tests missing.

Final:
- run full final demonstration 15 points in Acceptance Plan §24, controlled fixtures, produce package. If cannot run, report not_run, not complete. D8 remains ongoing.

Resume:
- read work package, current repo state, don't assume prior summary, reconcile.

Could also include a simple "daily driver" prompt:
```
Using README ... select and execute next ready WP, but stop before external effects...
```
This is useful. Put after bootstrap as "default prompt for each session" perhaps can replace specific prompts if user wants.

Should mention if using agent tools with planning and execution modes: "Use P0/P1/P2/V/G in read-only or plan mode; implementation prompts in workspace-write mode only after WP approval; no production access." Avoid claims of modes existence, "if available".

Do I need discuss specific tools Claude Code, Agy, OpenCode? Could say "The prompts are deliberately tool-neutral; no slash commands or tool-specific features are required. In Claude Code/OpenCode/Agy, paste into a fresh task/session and set working directory to repo/workspace. If tool has plan/readonly mode use it for audits." Good.

No need web or tools.

Make sure no zero width weird. Fine.

Potential issue: User may expect prompts "available or I have access to" not just general. I can't know their tool access; say these work with tools you listed; select based on local availability. No need ask clarifying.

I'll formulate polished response with ~18 prompts but not excessively huge. Use headings, code blocks. Include "Do not run every prompt back-to-back automatically." End with recommended prompt sequence quick map:
```
0 → 1 (repeat) → 2 → V/G
3 → V/G
4 → V/G
5 → 6 → 7 → V/G
8 (each) + 9 (each) → V/G
10 → V/G
11 → V/G
12/13 as needed
Final → G
```
This is helpful.

I'll draft response.
