# Work Package WP-WB-LIVE-01

- Target roadmap gate: Unbound pilot / web-console usability enhancement (does not claim D0–D8 stage completion or WB-01–WB-16 init-capability completion)
- Revised source SHA: `be1642e958d96f7afa7931dd1d7c30039c949912` (`pilot/mattpocock-skills-eval`)
- Architecture documents and sections consulted:
  - `docs/architecture/universal-engineering-orchestration/README.md` (§2 Critical status boundary, §6 Operating contract, §9 Required work package, §13 Definition of done)
  - `docs/specs/workspace-brain/SPECIFICATION.md`
  - `docs/specs/workspace-brain/ACCEPTANCE_TESTS.md`
  - `docs/operations/universal-engineering-orchestration/acceptance/runs/2026-12-20-workspace-brain-web-pilot.md`

## Objective

Upgrade the Workspace Brain live web console (`docs/operations/universal-engineering-orchestration/workspace-brain/server`) with real-time live updates (SSE filesystem & Git change streaming, live auto-reload with scroll preservation, live tree sync, and activity feed), modern accessible UI/UX (Mission Control overview, `Ctrl+K` command palette, multi-tab workspace, dark/light theme, line-numbered code & JSON tree viewer, interactive TOC/Live/Info inspector, resizable panels, responsive mobile drawer), and upgraded full-text search & read-only Git diff inspection.

## Non-goals

- Implementing the `workspace-brain` CLI init/merge/CI-gate generator (`WB-01`–`WB-16`).
- Adding write/mutation HTTP endpoints over repository files (console remains strictly read-only over repository content).
- Modifying `docs/architecture/universal-engineering-orchestration/` canonical design documents or `workspace-brain/index.html` static specification workbench.

## Scope

- Paths:
  - `docs/operations/universal-engineering-orchestration/workspace-brain/server/server.js`
  - `docs/operations/universal-engineering-orchestration/workspace-brain/server/public/index.html`
  - `docs/operations/universal-engineering-orchestration/workspace-brain/server/test-ui.js`
  - `docs/operations/universal-engineering-orchestration/workspace-brain/server/package.json`
  - `docs/operations/universal-engineering-orchestration/work-packages/WP-WB-LIVE-01.md`
  - `docs/operations/universal-engineering-orchestration/acceptance/runs/2026-12-20-workspace-brain-live-upgrade.md`
- Allowed actions: read-only filesystem/git inspection APIs, SSE live event streaming, local UI state (`localStorage`), isolated automated verification.
- Prohibited actions: repository file writes via web API, destructive git operations, bypassing `resolveSafe` path confinement.

## Acceptance assertions

- Positive:
  - `GET /api/health`, `/api/list`, `/api/files`, `/api/docs`, `/api/raw`, `/api/meta`, `/api/search`, `/api/overview`, `/api/git/status`, `/api/git/diff`, `/api/events` return valid expected payloads.
  - Real-time SSE `fs-change` event fires when a workspace file is created, modified, or deleted; open document auto-reloads with scroll position preserved; tree and live feed reflect the mutation without reload.
  - UI renders Overview, 4-level deep tree navigation (`docs/architecture/universal-engineering-orchestration/README.md`), Command Palette (`Ctrl+K`), multi-tabs, line-numbered code & JSON tree, search with line numbers, dark/light theme toggle, inspector tabs, and responsive `375×812` mobile drawer with zero console/page errors.
- Negative & degraded:
  - Path traversal (`../../Windows/win.ini`), excluded dirs (`node_modules`, `.git`), and symlink escapes are blocked with HTTP 403.
  - Missing files return HTTP 404; directories on `/api/docs` return HTTP 400.
  - Deleting an open file shows a graceful non-crashing recovery state with cached content preserved.
  - Pausing live auto-reload queues a non-intrusive reload prompt instead of replacing content mid-read.
  - Offline/slow CDN fallback renders Markdown without hanging on a loading skeleton.
- Existing-work preservation:
  - Git working tree outside bounded server/doc scope remains clean; existing `#/<path>` deep links and `/static/index.html` route continue to work.
- Recovery & rollback:
  - Disconnecting/reconnecting SSE recovers automatically; pausing live watch or switching tabs leaves zero dangling listeners or crashes.
  - Rollback is a clean revert of bounded files under `workspace-brain/server/`.

## Gate decision & status

- Actual changes: pending implementation
- Positive verification: pending
- Negative and degraded verification: pending
- Existing-work preservation evidence: pending
- Recovery and rollback evidence: pending
- Checks not run: WB-01–WB-16 (out of scope, not implemented)
- Unsupported scope: repository write/init/merge CLI, CI workflow emission
- Gate recommendation: pending verification
