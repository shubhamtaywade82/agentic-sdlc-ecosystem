# Work Package WP-WB-LIVE-01

- Target roadmap gate: Unbound pilot / web-console usability enhancement (does not claim D0–D8 stage completion or WB-01–WB-16 init-capability completion)
- Revised source SHA: `f63cb1f70f78dd97794185a0790aad62472680af` (`pilot/mattpocock-skills-eval`) + working-tree polish in `public/index.html`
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
  - `docs/operations/universal-engineering-orchestration/workspace-brain/server/test-api.js`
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

- Actual changes:
  - `server.js`: added `createWorkspaceServer()` factory, in-memory indexed file registry, recursive `fs.watch` + `.git` watcher, SSE `/api/events`, `/api/files`, `/api/overview`, `/api/git/status`, `/api/git/diff`, `sort=recent` on `/api/list`, enhanced `/api/search` (line numbers, match counts, regex/case/extension filters), line/word counts in `/api/meta`, JSON `404` on unknown `/api/*` routes, and symlink escape protection.
  - `public/index.html`: rebuilt UI into a 3-pane live console (Explorer/Search/Git left sidebar with deep tree filter, Name/Recent sort, Pin/Unpin, Locate, Dotfiles, Copy Path, and keyboard arrow nav; Mission Control overview; multi-tab bar; Rendered/Raw/Diff modes; interactive JSON tree; line-numbered code; Mermaid zoom/source toggle; GitHub-style alert callouts; `Ctrl+K` command palette; Outline/Live/Info right inspector; dark/light theme; resizable splitters; non-clipping responsive mobile layout & drawer; zero-CDN-block Markdown fallback).
  - `test-api.js`, `test-ui.js`, `package.json`: automated Node API/SSE tests and Playwright E2E/live-sync/recovery tests.
- Positive verification: `npm test` (`node --test test-api.js && node test-ui.js`) and `TEST_BASE_URL=http://localhost:3000 node test-ui.js` recorded in `acceptance/runs/2026-12-20-workspace-brain-live-upgrade.md`.
- Negative and degraded verification: path traversal (`403`), `.git/HEAD` access (`403`), invalid regex (`400`), missing doc (`404`), unknown API endpoint (`404` JSON), dir-as-doc (`400`), non-git sandbox status (`available: false`), paused auto-reload stale banner, deleted open-file recovery notice.
- Existing-work preservation evidence: canonical architecture (`docs/architecture/...`), specs (`docs/specs/...`), and static workbench (`workspace-brain/index.html`) untouched; `#/<path>` and `/static/index.html` routes preserved.
- Recovery and rollback evidence: deleting open file preserves cached content with recovery action; pausing auto-sync preserves scroll and queues manual reload; SSE reconnects with exponential backoff; revert bounded to `workspace-brain/server/` files.
- Checks not run: `WB-01`–`WB-16` (Workspace Brain CLI init/merge/CI-gate generator not implemented).
- Unsupported scope: repository write/init/merge CLI, CI workflow emission, D0–D8 platform execution.
- Gate recommendation: Accept web-console live-upgrade pilot (`WP-WB-LIVE-01`) with explicit unsupported-scope boundary (`WB-01`–`WB-16` remain unrun).
