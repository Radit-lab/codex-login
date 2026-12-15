# Contributing

Thanks for helping improve this guide and diagnostic CLI.

## Ground rules

- Supported authentication mechanisms only. No verification bypasses, client
  impersonation, token extraction/sharing, or account-pooling features.
- Never commit credentials or personal account information. Check `git status`
  and run the secret-redaction tests before pushing.
- Verify technical claims against upstream source or official docs, and cite
  the version/commit you checked in `docs/research-findings.md`.
- Only display `[OK]` statuses for checks that actually pass. Do not fabricate
  test results; say what was mocked and what was live-tested.

## Development

```bash
node --test "tests/*.test.mjs"   # automated tests (Node >= 20, no dependencies)
node src/cli.mjs doctor
node src/cli.mjs explain
```

## Pull requests

- Keep changes focused; update docs when behavior changes.
- Add or update tests for CLI behavior, error classification, and redaction.
- Describe how you tested (mock server vs. live OmniRoute) in the PR.
