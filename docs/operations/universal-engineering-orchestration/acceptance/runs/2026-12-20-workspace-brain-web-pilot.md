# Acceptance Run — Workspace Brain web app pilot (2026-12-20)

**Branch:** `pilot/mattpocock-skills-eval`
**Scope:** Workspace Brain live doc-browser web app (`docs/operations/universal-engineering-orchestration/workspace-brain/server`) + Workspace Brain spec artifacts (`docs/specs/workspace-brain/`).
**Canonical report format:** pass / fail / unrun recorded per check; unsupported scope listed explicitly.

## Executed checks

| Check | Result | Evidence |
| --- | --- | --- |
| UI: tree renders top-level repo entries | pass | Playwright: 10 top-level items |
| UI: folder expand (docs → architecture → universal-engineering-orchestration) | pass | 5 → 1 → 14 children |
| UI: deep file click selects and renders (README.md at depth 4) | pass | selected=1, hash set, content rendered |
| UI: no console/page errors during navigation | pass | `ERRORS: []` |
| API: `/api/health` | pass | `{"ok":true}` |
| API: `/api/list?dir=.` | pass | 10 entries, sorted dirs-first |
| API: `/api/docs` serves markdown | pass | content served |
| API: `/api/raw` serves with MIME | pass | HTTP 200 |
| API: `/api/search` content search | pass | 60 results for "universal" |
| Security: path traversal blocked | pass | `../../Windows/win.ini` → HTTP 403 |
| Schema: `CONFIGURATION_SCHEMA.json` parses | pass | JSON parse ok |

## Workspace Brain spec acceptance (WB-01 … WB-16)

The WB acceptance criteria describe the workspace-brain **init capability** (generate AGENTS.md/MEMORY.md/DECISIONS.md/WORKFLOWS.md, managed regions, role prompts, CI gate emission). That capability is **not implemented in this pilot** — this run covers only the spec artifacts and the live doc-browser web app. Status per check:

| Check | Status | Reason |
| --- | --- | --- |
| WB-01 fresh init creates four core documents + five role prompts | unrun | init capability not implemented |
| WB-02 generated artifacts are schema-valid and parseable | partial | `CONFIGURATION_SCHEMA.json` parses; no generated artifacts exist yet |
| WB-03 documents derive from repository evidence | unrun | no generation path implemented |
| WB-04 user-authored AGENTS.md never overwritten without approval | unrun | no write path implemented |
| WB-05 approved merge preserves every user-authored line | unrun | no merge path implemented |
| WB-06 re-planning an initialized repo yields zero changes | unrun | idempotence not implemented |
| WB-07 partial configuration fills only gaps | unrun | not implemented |
| WB-08 corrupted configuration aborts before any write | unrun | not implemented |
| WB-09 re-running initialization is a strict no-op | unrun | not implemented |
| WB-10 diffs required; "never" blocks; approval is a contract | unrun | not implemented |
| WB-11 every gate maps to an executable command per stack | unrun | not implemented |
| WB-12 CI independently enforces every required gate | unrun | no CI workflow emitted |
| WB-13 memory delegates to agent-memory-kit | unrun | not implemented |
| WB-14 inventories distinguish discovered / configured / available | unrun | not implemented |
| WB-15 references carry source, version, age, verification status | unrun | not implemented |
| WB-16 role topology is adaptive (five is a default) | unrun | not implemented |

## Unsupported scope (explicit)

- Workspace-brain init CLI / generation / merge / approval write paths: not part of this pilot.
- CI gate emission and stack-aware generation (`next-ts`, `rails`, `node-service`): not implemented.
- Cross-repository coordination and D0–D8 roadmap stages: not executed.

## Conclusion

Web app pilot checks all pass. Workspace Brain init-capability acceptance criteria (WB-01…WB-16) remain unrun because that capability is not implemented; they are recorded as unrun rather than passed.
