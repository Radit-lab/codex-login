# Research Findings (verified 2026-12-15)

Claims in this project were checked against upstream source and official docs
on 2026-12-15. Nothing below is copied code; file paths are cited so you can
verify each finding yourself.

## Local inspection (author's workspace)

- `opencode`: **not installed** in the inspection environment.
- `omniroute` / `omnirouter`: **not installed** in the inspection environment.
- `codex`: present, `codex-cli 0.164.0-alpha.9`.
- Node.js `v24.22.1`, npm `10.9.4`.
- Therefore live browser authorization and live model inference were **not**
  performed during authoring. Automated tests use a local mock OmniRoute server.
  Your live verification step is `doctor` + `test-model` on your own machine.

## OmniRoute (upstream name; not "OmniRouter")

- Repository: https://github.com/cheaper-inference/OmniRoute (MIT)
- Latest npm release at inspection: `omniroute@3.8.55`; the `chatgpt` provider
  was introduced in **v3.8.54** (2026-11-17, tag commit
  `1c880c5c95b3f0240d5e4c6c8f0947ec46b5d25e`).
- Release notes v3.8.54: official "Sign in with ChatGPT" provider (`chatgpt`):
  dynamic registration with PKCE, live account model discovery, inference
  through the public Responses API, refresh with `earliest_refresh_at`,
  separate from `codex` and `chatgpt-web` (PR #15201).
  https://github.com/cheaper-inference/OmniRoute/releases/tag/v3.8.54
- Verified in source at tag `v3.8.54`:
  - `open-sse/config/chatgpt.ts` — issuer `https://auth.openai.com`, resource
    `https://api.openai.com/v1`, token URL `/api/accounts/oauth/token`, scopes
    including `chatgpt.tokens.use.direct`.
  - `src/lib/oauth/chatgptProtocol.ts` — authorize URL
    `${issuer}/api/accounts/authorize`, issued `oaiapp_*` client-id validation,
    JWKS ID-token verification, code exchange with resource.
  - `open-sse/config/providers/registry/chatgpt/index.ts` — provider id/alias
    `chatgpt`, base URL `https://api.openai.com/v1/responses`.
  - `src/lib/oauth/constants/oauth.ts` — `CODEX_CONFIG`: authorize
    `https://auth.openai.com/oauth/authorize`, token `/oauth/token`,
    `codex_cli_simplified_flow=true`, `originator=codex_cli_rs`.
  - `src/lib/oauth/providers/codex.ts` — Codex provider, fixed callback port `1455`.
  - `open-sse/config/providers/registry/codex/index.ts` — provider id `codex`,
    inference `https://chatgpt.com/backend-api/codex/responses`.
  - `docs/reference/PROVIDER_REFERENCE.md` — `chatgpt`: "Sign in with ChatGPT
    to authorize eligible requests using your ChatGPT plan. Separate from Codex
    and ChatGPT Web. Preview limitations apply."
  - Dashboard route exists: `src/app/(dashboard)/dashboard/providers/chatgpt/connect/page.tsx`.
  - Server default: dashboard/API on port `20128`, API base `http://localhost:20128/v1`,
    install `npm install -g omniroute` (README at v3.8.54).

## OpenCode

- Repository: https://github.com/anomalyco/opencode (MIT), inspected branch
  `dev` at commit `277325d942670cd28db3b31ebcb17b0967bc4e8e` (2026-12-15).
  Latest npm `opencode-ai` at inspection: `1.19.6`.
- `packages/core/src/plugin/provider/chatgpt.ts` implements Dynamic Agent OAuth:
  `registrationClientID = "dynamic_agent_client"`, issuer
  `https://auth.openai.com`, token URL `/api/accounts/oauth/token`, resource
  `https://api.openai.com/v1`, scope `chatgpt.tokens.use.direct`, label
  "Sign in with ChatGPT", refresh + revocation, expired-client handling, live
  model discovery from `${resource}/models`.
- Older/community Codex auth for OpenCode used the Codex flow
  (`/oauth/authorize`, port 1455, Codex backend). Which flow runs depends on
  the sign-in method selected.

## OpenAI official docs

- Sign in with ChatGPT, token-sharing open-source sign-in:
  https://developers.openai.com/siwc/token-sharing-open-source/sign-in
  - First registration: `client_id=dynamic_agent_client`, `agent_name_hint`
    (your app's actual name), `ext_agent_host_id` (per host).
  - Authorize: `https://auth.openai.com/api/accounts/authorize`; loopback
    redirect on `127.0.0.1` (for example `http://127.0.0.1:1455/auth/callback`).
  - Scopes: `openid profile email` plus
    `offline_access resource.invoke chatgpt.tokens.use.direct`;
    `resource=https://api.openai.com/v1`; PKCE `S256`, `state`, `nonce`.
  - Callback returns `code` and the issued `client_id`; exchange at
    `/api/accounts/oauth/token` with the issued id (not `dynamic_agent_client`).

## Corrections to the original investigation notes

1. The gateway is **OmniRoute**, not "OmniRouter" (package `omniroute`, binary
   `omniroute`). Docs keep the searched alias only where it helps discovery.
2. OmniRoute's `chatgpt` provider is recent (v3.8.54, 2026-11-17). Older
   OmniRoute versions only had `codex`/`chatgpt-web` style providers, which is
   why updating is step one.
3. OpenCode is not automatically on the direct flow; it depends on choosing
   **Sign in with ChatGPT** vs. a Codex auth method/plugin.
4. No finding here shows phone verification can be bypassed. OpenAI controls
   verification per account/flow; the alternative is a different supported
   authentication method for eligible accounts.

## What this project adds vs. upstream

Upstream OmniRoute already provides the OAuth provider, dashboard, refresh, and
model discovery; OpenCode already provides its own sign-in. This project adds:
provider/flow identification, version gating, server + callback diagnostics,
classified auth errors, a real model-connectivity test, sanitized reports, and
documentation. It deliberately does **not** implement a custom OAuth bridge.
