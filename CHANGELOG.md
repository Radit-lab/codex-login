# Changelog

## v0.1.0 — Initial release

- Diagnostic CLI (`doctor`, `report`, `open`, `test-model`, `explain`, `classify`)
  for OmniRoute's direct ChatGPT OAuth (`chatgpt`) provider vs. Codex CLI OAuth (`codex`).
- Detects installed OmniRoute/OpenCode/Codex versions and gates the ChatGPT
  provider at OmniRoute >= 3.8.54.
- Checks OmniRoute server reachability, providers present in `/v1/models`,
  and localhost callback-port (1455) conflicts.
- Real model connectivity test through OmniRoute with classified auth errors
  (expired/invalid, not authorized, verification required, quota/rate limit).
- Sanitized diagnostic reports with token/email/client-id redaction.
- Documentation: installation (Windows/Linux/macOS), authentication guide,
  OAuth comparison, verified research findings, troubleshooting, and FAQ.
- Automated tests with a local mock server and GitHub Actions CI.

Known limitation: live browser authorization and live model testing require the
user's own account and machine; CI does not perform them.
