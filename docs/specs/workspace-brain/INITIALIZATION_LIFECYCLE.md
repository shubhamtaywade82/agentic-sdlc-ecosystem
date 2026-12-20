# Initialization Lifecycle

1. `init` — load/create config; refuse `overwrite: force`.
2. `inspect` — detect stack from evidence; validate config; abort with zero writes if invalid.
3. `documents` — write four core docs; existing user files become approval-gated diffs.
4. `capabilities` — write `audits/skills.json`, `audits/mcp.json` with tri-state values.
5. `agents` — write `agents/<role>.md` for each enabled role.
6. `gates` — write required gate steps into `.github/workflows/verify.yml`.
7. `references` — write `references/index.json` and `references/notes/`.
8. `validate` — commit plan; open diff review if pending approvals.
9. `sync` — register drift watcher and memory index hooks.

Re-running with no changes is a strict no-op.
