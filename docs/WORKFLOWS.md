# Workflows

## Route any request

```bash
kit work route
```

`kit work route` classifies the request, selects a recipe, detects stacks, resolves capabilities, and reports limitations.

## Feature lifecycle

```bash
kit feature <id> start
kit feature <id> red <task>
kit feature <id> green <task>
kit feature <id> refactor <task>
kit feature <id> verify
```

## Fix lifecycle

```bash
kit fix <issue-id> start
kit next
```

Fixes are regression-first: a failing test is required before implementation.

## Review

```bash
kit review start
kit review status
```

## Verification

```bash
kit verify
kit quick-check
kit stop-gate
```

## Evidence and journal

```bash
kit journal <id> --verify
```

Completion is evidence-gated. The agent cannot mark its own work complete without a persisted verification chain.

## Human-only commands

Some commands are refused with exit code 3 when invoked by a declared agent host. Examples include `accept-changes`, `feature accept`, lesson lifecycle commands, and `tune apply/reject/keep/revert`.

## Cross-repository work

Use work packages and cross-repo plans for coordinated changes. The kit keeps repository identity bound to revision evidence so stale relationships are rejected.
