# Release and Governance

## Pull request process

1. Create a focused branch.
2. Run all required checks.
3. Open a PR with verification evidence.
4. Do not merge with failing gates.

## Verification gates

- build
- typecheck
- lint
- tests
- tooling tests
- architecture checks
- plugin version checks
- docs currency

## Security

- Dependency vulnerabilities are reported by Dependabot.
- Secret scanning and security checks are part of repository posture.
- Human-only commands are refused for declared agent hosts.

## Release artifacts

Published releases should include archives and SHA256 checksums. Verify checksums before use.

## Governance

- Completion is evidence-gated.
- Work is tracked through journal and feature-run state.
- Cross-repository changes should preserve unrelated developer changes.
