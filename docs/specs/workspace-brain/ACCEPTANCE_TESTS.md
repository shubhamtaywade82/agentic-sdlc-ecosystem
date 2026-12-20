# Acceptance Tests (WB)

- WB-01: fresh init creates the four core documents + five role prompts.
- WB-02: generated artifacts are schema-valid and parseable.
- WB-03: documents derive from repository evidence, not assumptions.
- WB-04: user-authored AGENTS.md never overwritten without approval.
- WB-05: approved merge preserves every user-authored line.
- WB-06: re-planning an initialized existing repo yields zero changes.
- WB-07: partial configuration fills only the gaps.
- WB-08: corrupted configuration aborts before any write.
- WB-09: re-running initialization is a strict no-op.
- WB-10: diffs required; "never" blocks; approval is a contract.
- WB-11: every gate maps to an executable command, per stack.
- WB-12: CI independently enforces every required gate.
- WB-13: memory delegates to agent-memory-kit, no duplicated persistence.
- WB-14: inventories distinguish discovered / configured / available.
- WB-15: references carry source, version, age and verification status.
- WB-16: role topology is adaptive — five is a default, never a rule.
