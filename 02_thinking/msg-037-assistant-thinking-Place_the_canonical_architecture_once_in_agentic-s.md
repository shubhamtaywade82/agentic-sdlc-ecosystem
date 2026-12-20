<!--
chat: Universal Engineering Orchestration Architecture
msg: 37 of 37
role: assistant
model: kimi-k3.1-pro
section: thinking
chars: 24172
-->

I need respond to user "And how to place them in the existing repos" following huge architecture docs and prompt pack. Should give practical placement strategy, directory structure, canonical ownership, avoid duplicating docs, prompts distribution, repo instructions AGENTS.md CLAUDE.md etc, symlinks/submodule? Should think deeply and tailor. Should have no actual tools. I'll provide concrete recommended layout with agentic-sdlc-kit docs etc, audit docs, acceptance fixtures, contracts etc. User wants place README, 13 docs, prompts in existing repos. I'll explain start only agentic-sdlc-kit as canonical architecture docs, no copying full docs into all repos. Place canonical doc set under docs/architecture/universal-engineering-orchestration perhaps or docs/program/universal... Proposed path. README at that directory. Could include docs/architecture/README? Should preserve existing conventions and inspect before exact placement; provide default recommendation. Should include prompt storage perhaps docs/agents/prompts or docs/runbooks/agent-prompts? Should clarify repo-level agent instructions vs prompts. Place prompt templates in kit docs/operations/ai-agent-work-packages? Or docs/agent-guides/prompts. Should have coding agents auto-load? Most tools won't auto-read custom docs, so small root AGENTS.md/CLAUDE.md pointers. User specifically tools like claude code, agy, opencode. I need provide examples of how each tool references docs. Tool-specific files may differ; avoid asserting exact behavior if uncertain. Claude Code reads CLAUDE.md. OpenCode uses AGENTS.md (I think OpenCode supports AGENTS.md; also opencode.json instructions perhaps? Agy likely Antigravity? "agy" perhaps agent tool by? Should avoid assumptions. Could say use native instruction file supported by each host, e.g. AGENTS.md where supported, CLAUDE.md for Claude Code; for others use tool's configured instruction/context file. If tool auto-loads AGENTS.md or equivalent. Don't create both conflicting? Could keep a canonical `AGENTS.md` and a short `CLAUDE.md` referencing it. Does Claude follow references? `@AGENTS.md` import in CLAUDE.md perhaps Claude supports @path imports? I think CLAUDE.md supports imports with @path syntax, yes possibly. But avoid relying. Provide minimal both with same pointer. OpenCode might read AGENTS.md. For Agy unknown, adapt. I need explain don't place global "implement everything" in root instructions; point to read README and current workpackage. Should keep prompt templates not executed automatically. Place under docs/program.../agent-prompts? Should practical directory tree.

Could propose:

agentic-sdlc-kit/
├─ AGENTS.md (if repo convention; concise, root)
├─ CLAUDE.md (optional adapter, not duplicated policy)
├─ docs/
│  ├─ architecture/
│  │  └─ universal-engineering-orchestration/
│  │     ├─ README.md
│  │     ├─ ECOSYSTEM_PRODUCT_VISION.md
...
│  │     └─ ACCEPTANCE_AND_EVALUATION_PLAN.md
│  ├─ operations/ or programs/universal-engineering-orchestration/
│  │  ├─ audits/
│  │  │  ├─ README.md
│  │  │  ├─ _TEMPLATE.md
│  │  │  └─ agentic-sdlc-kit.md etc (records source SHA)
│  │  ├─ work-packages/
│  │  ├─ migrations/
│  │  ├─ coverage/
│  │  ├─ acceptance/
│  │  │  ├─ runs/ (metadata only)
│  │  │  └─ fixtures? Actual fixtures separate tests/acceptance?
│  │  └─ gate-decisions/
│  └─ agent-guides/
│     ├─ universal-orchestration.md perhaps quickstart
│     └─ prompts/
│        ├─ README.md
│        ├─ 00-bootstrap.md...
│        └─ etc.
├─ schemas/work/... (D1)
├─ tests/acceptance/ueo/... or existing integration test directory
├─ fixtures/acceptance/... perhaps tests/fixtures/ueo
└─ docs/reference? links.

But I want not mix aspirational design with current behavior docs. Use `docs/proposals/universal-engineering-orchestration/` if design not accepted, `docs/architecture/...` after approval. User likely wants create and place now. I can say use `docs/proposals/universal-engineering-orchestration/` while draft or `docs/architecture/universal-engineering-orchestration/` if accepted. Status: proposed, so better default `docs/programs/universal-engineering-orchestration/`? Should not confuse. Perhaps recommend single root `docs/universal-engineering-orchestration/` with clear status. Simpler. But current docs may have docs/architecture. I should inspect existing repo conventions, so "default layout, adapt to existing docs conventions." Use proposed path if none.

Canonical doc set:
`docs/architecture/universal-work-orchestration/`? The initiative named Universal Engineering Orchestration. Use consistent slug `universal-engineering-orchestration`. Place docs there.

Where prompts? Same package `agent-prompts/`? If keeping full set self-contained, `docs/architecture/universal-engineering-orchestration/agent-prompts/` weird because prompts are operational not architecture. Better `docs/runbooks/universal-engineering-orchestration/` or `docs/agent-guides/universal-engineering-orchestration/`. I can offer:
```
docs/
  architecture/universal-engineering-orchestration/ # 13 + README
  operations/universal-engineering-orchestration/
    README.md
    prompts/
      ...
    audits/
    work-packages/
    migrations/
    coverage/
    gates/
    acceptance/
      runs/
```
Actual fixture source under `test/fixtures` not docs. Acceptance reports perhaps generated artifacts not repo? Small metadata in docs/operations, logs not commit. Should state retention. `acceptance/runs` versioned sanitized summary; full logs in CI artifacts/artifact store. No large logs/secrets. Acceptance fixture manifests versioned in test fixtures.

Other repos:
- no copies of 13 docs. Add a small local adapter/pointer doc, perhaps `docs/architecture/ecosystem-integration.md` containing role, local contracts, current/target, local link to kit path? Use URL pinned to commit after remote availability. Each repo has root agent instructions. Could include `docs/agents/universal-orchestration.md` with tasks and boundaries.
- Only repository-specific artifacts reside locally: `docs/migration/UEO-...`? But canonical migration map in kit? Should avoid dual ownership. I can decide audit records central in kit (cross-repo) with local implementation doc in each repo. E.g. local:
```
docs/
  integrations/universal-engineering-orchestration.md
  migration/universal-engineering-orchestration/ (only if multiple)
tests/...
```
Central audit record in kit with source SHA. Local repo owns implementation and tests. Local adapter doc points to central architecture at commit/tag. Should canonical central work package or local? Could choose one canonical work package record central and repo-local PR links. Avoid duplicated status. For multi-repo work, central work package in kit and local issues/tasks reference ID; source implementation evidence local. `ECOSYSTEM_MIGRATION_MAP.md` design doc remains stable, but audit records perhaps `docs/operations/.../audits` rather than editing 13 docs every work. Don't constantly rewrite architecture docs to record status. Good point.

Prompts placement:
- `prompts/00-bootstrap.md`
- `prompts/01-next-work-package.md`
- `prompts/d0/02-repository-audit.md` etc.
But perhaps don't need one file per prompt? Could `AI_AGENT_PROMPTS.md` all prompts. User asks how place them; best operational: split into small files to prevent pasting all. Could have `prompts/README.md` with sequence and variables, one file per prompt. Also maintain `PROMPTS.md`? Don't duplicate. Could create `prompts/README.md` index and separate. Should list naming mapping perhaps enough.

Instruction file:
Root `AGENTS.md`:
```
# Universal Engineering Orchestration work
For UEO tasks, first read `docs/architecture/universal-engineering-orchestration/README.md`.
Do not implement whole program...
Before coding identify WP...
Current source/tests outrank target docs...
...
```
But AGENTS.md applies entire repo; should not overburden unrelated tasks. Keep conditional: "When task references UEO...". Use existing repo instructions. `CLAUDE.md` optional:
```
For Universal Engineering Orchestration tasks, follow AGENTS.md section... and read ... 
```
No imports if unsupported. Could be symlink? Symlinks can be problematic Windows. Avoid. Don't make generated copies. For OpenCode/Claude Code, explicit invocation:
- Claude Code: `Read docs/.../README.md ... then docs/.../prompts/00-bootstrap.md` or use prompt content.
- OpenCode: `Read AGENTS.md and ...`.
- Agy or any host: add same path to workspace context/initial instructions; if not auto-read, paste selected prompt.
Should mention `@` path not universal. Use normal paths. Host instruction files should not auto-trigger broad execution.

Existing repos layout by repo:
- `agentic-sdlc-kit`: canonical doc set, schema/contracts, work orchestration tests, central work package/gate records.
- `nexum`: only execution adapter design/migration notes, execution tests, runtime checkpoint fixtures. No canonical governance docs.
- `agentic-mods`: host adapter notes, UI tests, host disconnect/reconnect fixtures, no lifecycle docs.
- `agent-memory-kit`: memory provider contract implementation notes, retrieval/review tests.
- `ci-agent`: PR/CI adapter docs, revision binding tests.
- skill packs: descriptor schema implementation, per-skill manifests, progressive loading tests; pack-specific skills remain.
- rails-flow-explorer: provider descriptor and analysis evidence tests.
- engineering-workflows: verification workflow descriptors, CI tests.
- npm-release-kit: release prep/publication contract adapter and controlled registry tests.
- `ollama-sdk`/client: provider adapter notes/tests if needed.
- `agentic-runtime`, claude-config, local-workbench: don't place responsibilities until audit; local-workbench can host integration workspace but not canonical docs perhaps.
- other app repos used as acceptance fixtures: don't pollute them with architecture docs. Use test fixture metadata centrally, local instructions remain. If real app repos used in acceptance, no docs changes needed except test config or work item? Could pin revision in fixture manifest.

Versioning:
- Place docs in PR to agentic-sdlc-kit only. Include `STATUS.md`? Could create `program-state.yaml` or `CURRENT_STAGE.md` in operational root. Avoid manually derived stale status. `CURRENT_STAGE.md` derived from gate records. Could define:
```
program.yaml
version: 1
currentStage: D0
lastReviewed...
```
But don't treat stage as authoritative unless gate records. `STATUS.md` with summary, links to latest accepted run. This is good.

- `CHANGELOG.md` for doc set? Could use versioned `DESIGN_VERSION` or doc front matter. Not necessary. Use Git revisions.
- Use stable IDs and links; no renaming casually.
- For cross-repo reference pin commit URL or tag once merged. While local use relative path if sibling checkout? Avoid hard-coded machine-specific absolute paths. Prompt variables `<DOCS_DIR>` resolve by agent. Don't embed `/Users/...`. Use repository relative links in docs.
- If docs unmerged, prompts use local path. After merge, local adapter doc links to canonical URL at commit or version.
- Don't git submodule entire kit just for docs. Don't copy into every repo or use subtree. Each repo only dependency on schema packages when implementation starts.

Rollout steps:
Phase 1 docs PR:
1. Check docs conventions and root instruction files, git status, preserve changes.
2. Create branch? Can't tell exact commands? Can show commands generic, but user asked how. Provide commands illustrative:
```
cd agentic-sdlc-kit
mkdir -p docs/architecture/universal-engineering-orchestration ...
```
Should I include commands? Good. Should avoid telling commit if not requested? I can show illustrative safe commands, no destructive.
`mkdir -p`, copy filenames perhaps. `git status --short`, etc. No need actual copy because docs are in chat not files. Could say create files. Could give `tree`.
3. Add 13 docs + README.
4. Add operational prompt pack.
5. Update docs index.
6. Add root instruction pointers after review.
7. Docs PR review only.
8. D0 audit PR adds records.
9. Each implementation PR includes WP ID and acceptance evidence.
No multi-repo implementation initially.

Definition placement done:
- Links work.
- filenames match.
- no docs claim support.
- no generated logs/secrets.
- CI docs link/schema check.
- each prompt variables and scope.
- root instructions concise.
- no copies in other repos.
- current-stage status backed by gate evidence.

Could include sample local integration doc:
```
# Universal Engineering Orchestration Integration
Status: unaudited
Canonical design: <URL@SHA>/...
Local responsibility: proposed execution provider; not confirmed...
Work package:
Contracts:
Execution paths:
Acceptance:
...
```
And sample work package local metadata.

Perhaps include prompt runner conventions:
```
Use prompt file as user instruction, not auto-run.
```
Could name `prompts/00-bootstrap.md` etc. Should list all prompt files:
`00-bootstrap.md`
`01-next-work-package.md`
`d0/02-repository-audit.md`
`d0/03-consolidate.md`
`d1/04-contract-foundation.md`
`d2/05-read-only-explanation.md`
`d3/06-execution-adapter.md`
`d3/07-defect-repair.md`
`d3/08-recovery-rollback.md`
`d4/09-scenario.md`
`d4/10-supporting-integration.md`
`d5/11-cross-repository.md`
`d6/12-consolidation.md`
`d7/13-lifecycle-expansion.md`
`d8/14-regression.md`
`verify.md`
`repair.md`
`resume.md`
`gate-review.md`
`final-acceptance.md`
Could simplify file names and use one `PROMPTS.md` containing all? User has all prompts in chat; placing them one file per prompt is more operational. No need write full content again.

Operational records directory:
```
docs/operations/universal-engineering-orchestration/
  README.md
  CURRENT_STATUS.md
  audits/
  work-packages/
  gate-decisions/
  coverage/
  acceptance/
```
Prompt pack in `docs/agent-guides/...` or same ops `prompts/`.
Perhaps simpler canonical root `docs/programs/universal-engineering-orchestration` containing architecture docs, prompts, records all in one? That would make relative references easy and one place. But target architecture docs shouldn't include live state? Could still:
```
docs/universal-engineering-orchestration/
 README.md
 architecture/ 13 docs
 prompts/
 records/
```
However user already has 13 files and README links direct filenames. If I place 13 docs in architecture subdir, links in README need `../`? I can preserve README same folder to avoid edits. Good to have all 13 + README same dir. Then prompts subdir and operations records separate. So recommended:
```
docs/architecture/universal-engineering-orchestration/
  README.md
  13 docs
  prompts/ # operational prompt pack? can be subdir and links work
  records/ # no, don't mix target design and current-state? Could use separate.
```
Prompt docs can be in `docs/operations/ueo/prompts`. Should have links in main README adjust if referenced? It currently no prompt links. Fine.

I can state no requirement to use exactly paths; important ownership boundaries. Keep docs immutable-ish.

Potential risk: user wants "existing repos" plural and perhaps prompts should be copied to all? Respond central docs in kit, repo-specific local pointer. Prompt pack could live in `agentic-sdlc-kit/docs/operations/...` and optionally a thin bootstrap file in each repo. Tools can only access current repo, so if running within other repos, central kit docs may not be accessible. Solutions:
- multi-repo workspace with sibling checkouts; use `<DOCS_DIR>` absolute/relative local path resolved per session (not committed).
- if host only sees one repo, provide canonical docs URL/read-only submodule? Better no submodule just for docs. Can use a small local `docs/integrations/ueo.md` plus paste selected prompt and required sections. But to implement contracts, agent needs docs. Could use documented dependency `curl`? Not automatically fetch remote untrusted content. Use canonical raw URLs? Agent with web can read. Better: use a workspace-level `WORKSPACE.md` or root `AGENTS.md` at parent directory (tools may read parent? Not always) or create `local-workbench` integration workspace with symlinks? Should avoid. I can recommend:
1. If tool supports multi-root workspace, open `<WORKSPACE>` with kit + target repo.
2. If single repo, check out kit as sibling read-only and grant read access; or provide canonical documents via tool context. Do not vendor copies.
3. For offline/standalone repos, use a pinned docs package or Git submodule only if existing tooling requires it, otherwise avoid. A pinned package perhaps overkill. Could say if unavoidable, generate snapshots with source commit and checksum, but treat central canonical; never independently edit. This is fallback.

Should be careful source docs from AI are not trusted? They are project-owned design docs after review. Root instructions should say "current source and tests establish current behavior; docs are target design". Good.

Versioned references:
`https://github.com/shubhamtaywade82/agentic-sdlc-kit/blob/<commit>/docs/...`
I know owner/repo from user content. Can use example URL but avoid exact current? Could show `<kit-commit>` placeholder. Use GitHub link with placeholders.
Central README currently link local docs. Good.

Could include suggested PR breakdown:
PR 1 docs only in kit: architecture + prompts + operations templates, no code.
PR 2 D0 audit records and fixtures manifests (after audit), no implementation.
PR 3+ implementation per repo.
Root instruction pointers in each repo could be separate tiny PR to avoid mixing docs with code. Or combine with local adapter when work begins. Provide sequencing.

Potential need to say if documents not approved, place in `docs/proposals/...` and only move to architecture when accepted. This helps avoid treating as current. I can recommend default `docs/proposals` now because status proposed. But path stability matters. Better choose `docs/architecture/...` with "Proposed" status and don't move; moving breaks links. If repo differentiates drafts strongly, use `docs/proposals/...` and keep path until accepted? Moving can redirect. I can state choose one path based on conventions; don't move just to signal status, status front matter handles it. Use default path and status.

I should respond direct with tree and roles. Perhaps concise but thorough enough ~3000 words? User needs actionable. I can target 2500-3500. Should not recreate docs.

I'll structure:
- Opening: put canonical set once in agentic-sdlc-kit, not copy all. Other repos pointers + implementation.
- 1 canonical layout tree.
- 2 placement by artifact type table.
- 3 prompt pack placement tree.
- 4 other repos table.
- 5 agent host wiring with sample AGENTS.md/CLAUDE.md and per repo integration doc.
- 6 multi-repo access.
- 7 rollout PR order and operational records.
- 8 rules and placement checklist.
- 9 immediate concrete action.

Make sure `AGENTS.md` content not too broad. Sample:
```
## Universal Engineering Orchestration
Applies only when task references UEO/WP/AE/D0...
1 read ...
2 select one work package...
3 current code...
...
```
`CLAUDE.md`:
```
For UEO tasks, follow AGENTS.md ... Read ... 
```
Perhaps no duplication if Claude Code supports imports? Use explicit same path and mention keep pointer consistent.
For OpenCode, if AGENTS.md supported use it, else native configured instructions file. Agy use custom instructions. I can avoid claiming "Agy supports X".

Per-repo sample integration doc:
```
Status: Unaudited
Canonical docs: <...>
Proposed role...
Local authority...
Work packages...
...
```
Use `source-of-truth` link pinned after merge.

Prompt files naming table enough. Include `records` structure:
```
docs/operations/.../
  STATUS.md
  audits/
  work-packages/
  gate-decisions/
  coverage/
  acceptance/runs/ # summaries only
  prompts/
```
Could prompts be here. Good.

Tests:
`agentic-sdlc-kit/test/fixtures/universal-engineering-orchestration/` but test dir could be `tests`. Use `<existing-test-dir>/fixtures/ueo/`. Avoid fixed tech stack. Example:
```
tests/acceptance/ueo/
fixtures/ueo/
```
"adapt to existing test layout." Actual fixture repos perhaps under `fixtures` but no huge vendored repos; use scripts/manifests referencing pinned repos and local disposable directories. Should mention no nested Git repos committed accidentally, no credentials, no developer dirty worktree as fixtures.

Acceptance run logs not commit full; summaries sanitized. Full logs CI artifact store.

Schema package placement not needed until D1: `schemas/work/...` only if repo convention, not create now. `src` modules after D0. This is placement guide not implementation.

Per repo table:
- kit: docs + central records + contracts/orchestration tests
- nexum: adapter + execution result/checkpoint fixtures + policy path tests
- mods: host adapter + interaction tests
- memory: provider adapter + provenance/review tests
- ci: PR/CI adapter + revision tests
- packs: descriptors/manifests + selection/loading tests
- RFE: descriptor + evidence adapter + revision coverage tests
- engineering workflows: descriptors + deterministic runner tests
- release: prep/publication boundaries + controlled registry tests
- others: defer.
- app fixture repos: no central docs.

Important "Only canonical target docs in kit; migration audit records in kit central but repo-specific evidence perhaps local PR." Could include central record IDs and local links. For each multi-repo work package, one central WP in kit and local PR title includes `[UEO WP-...]`. No status duplication.

No actual repo inspection; qualify paths default and adapt after inspect. Good.

Could provide docs PR file manifest to verify exactly 13 docs:
1 ECOSYSTEM_PRODUCT_VISION
...
No need list all? Tree can include ellipsis but user wants place; include filenames perhaps list not necessary as earlier. Could show `ECOSYSTEM_PRODUCT_VISION.md ... ACCEPTANCE...` with note all 13 unchanged. Good.

Prompt pack copy mapping no need repeat content.

Potential ask "And how to place them in existing repos" perhaps wants `CLAUDE.md`, `AGENTS.md`, docs location, `.claude/commands`? Could mention optional tool-specific commands:
- `.claude/commands/ueo-bootstrap.md`? Claude Code custom slash commands location `.claude/commands/...`; yes known. OpenCode custom commands in `.opencode/commands/...`? OpenCode uses `.opencode/commands/` perhaps. Agy unknown. I should not introduce tool-specific directories unnecessarily. Could offer optional wrappers, generated from canonical prompts, not copies. For Claude Code `.claude/commands/ueo-bootstrap.md` content read canonical prompt etc. But if slash command frontmatter etc not needed. Better say "Do not start by creating `.claude`, `.opencode`, or Agy-specific duplicates in every repo. Add thin wrappers only if you actually use slash commands; keep canonical prompt text in prompt pack." If user wants tool integration, optional. This addresses.

Should consider if root `CLAUDE.md` referencing `AGENTS.md` could be automatic? Claude Code reads CLAUDE.md, yes. OpenCode reads AGENTS.md, yes. Use "where supported". Agy generic.

Use relative path in instructions within kit; other repos need URL or workspace path variable, no absolute committed. Sample other repo `AGENTS.md`:
```
For UEO work, first read the repository-local docs/integrations/ueo.md and the canonical guide identified there. Use only the assigned WP...
```
If docs unavailable, stop and ask.

Could include "Don't set an agent to automatically execute prompt pack on repository open; prompts are explicit user actions." Good.

At end: "First PR should contain only ...". Detailed immediate next action:
1 inspect kit docs conventions + status
2 create docs layout and prompt pack
3 add link from existing docs index
4 optional root instruction pointer
5 open docs-only PR
6 after merge run Prompt 0 and D0 audits
No code implementation yet.

Should not provide fake URLs or say verified. Good.

I'll craft response with clear headings and code blocks. Aim 3000 tokens perhaps 4000. Ensure no hidden weird zero-width. Should have no zero width.

I'll write polished response.
