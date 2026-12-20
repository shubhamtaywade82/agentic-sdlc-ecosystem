# AGENTS.md

## Universal Engineering Orchestration work

These rules apply when a task references Universal Engineering Orchestration, UEO, roadmap stages D0–D8, work packages WP-*, or acceptance scenarios AE-*.

1. Read `docs/architecture/universal-engineering-orchestration/README.md`.
2. Work on exactly one assigned work package or one confirmed containment issue.
3. Determine the current roadmap stage from current acceptance evidence, not from document completion or implementation presence.
4. Inspect current source, tests, consumers, public interfaces, stored state, active PRs where relevant, and uncommitted changes before modifying code.
5. Treat the architecture documents as proposed target behavior. Current source and reproducible tests establish current behavior.
6. Preserve unrelated and uncertain developer changes. Do not reset, clean, overwrite, stash, or rebase them for convenience.
7. Use test-first development for platform behavior and run the positive, negative, degraded, recovery, and rollback checks required by the work package.
8. Do not treat execution success as governed completion or missing verification as passing evidence.
9. Do not merge, publish, deploy, access production credentials, or perform destructive Git operations unless the exact action is separately authorized.
10. Use the report format in the canonical README and record all unrun checks and unsupported scope.

## Agent skills

### Issue tracker

GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.
