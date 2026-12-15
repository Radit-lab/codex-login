# Architecture

How the pieces fit together, and where this repository sits.

```mermaid
sequenceDiagram
    participant You
    participant Tool as Coding tool<br/>(Claude Code / OpenCode)
    participant Omni as OmniRoute<br/>localhost:20128
    participant Auth as auth.openai.com
    participant API as api.openai.com/v1

    You->>Omni: Providers -> ChatGPT -> Sign in with ChatGPT
    Omni->>Auth: Dynamic client registration (PKCE)
    Auth-->>Omni: Issued oaiapp_* client id
    Omni->>Auth: /api/accounts/authorize<br/>resource=https://api.openai.com/v1
    You->>Auth: Sign in + allow plan-usage scope
    Auth-->>Omni: Authorization code
    Omni->>Auth: /api/accounts/oauth/token
    Auth-->>Omni: Access + refresh token (earliest_refresh_at)
    Tool->>Omni: Chat request (chatgpt/<model-id>)
    Omni->>API: Responses API request
    API-->>Tool: Model reply through OmniRoute
```

## This repository's role

This project is **not** an OAuth bridge and does not talk to OpenAI directly.
OmniRoute owns registration, sign-in, token storage, refresh, and inference.
This repository adds the layer upstream does not provide:

| Module | Responsibility |
|---|---|
| `src/cli.mjs` | Command entry point: `doctor`, `report`, `open`, `test-model`, `explain`, `classify` |
| `src/doctor.mjs` | Install/version/server/provider/callback-port diagnosis |
| `src/provider-detector.mjs` | Identify Codex vs ChatGPT flows from URLs and model lists |
| `src/connection-test.mjs` | Real model request + auth-error classification |
| `src/port-checker.mjs` | Localhost callback-port availability |
| `src/redact.mjs` | Secret redaction for diagnostic reports |

Design rules: no tokens printed, no credentials stored, only checks that
actually pass are reported as `[OK]`, and every upstream claim in the docs is
verified against source (see [research-findings.md](research-findings.md)).
