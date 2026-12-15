# Codex Phone Verification Alternative — Direct ChatGPT OAuth Guide

**Codex phone number required? Codex login phone verification blocking your coding setup?**
This project explains and diagnoses a *supported alternative*: **direct ChatGPT OAuth**
("Sign in with ChatGPT", also called Dynamic Agent OAuth) through
[OmniRoute](https://github.com/cheaper-inference/OmniRoute) — instead of the
Codex CLI OAuth flow.

> **Important:** Direct ChatGPT authentication is an alternative authentication
> method, **not** a method of bypassing mandatory security verification.
> If OpenAI requires phone verification for your account, you must complete it.
> This project does not bypass verification, impersonate another OAuth client,
> pool accounts, or circumvent OpenAI security requirements. Use your own
> eligible ChatGPT account, and respect OpenAI's terms and plan limits.

![status](https://img.shields.io/badge/status-v0.1.0-blue) ![license](https://img.shields.io/badge/license-MIT-green) ![node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)

## The problem

Many developers hit this wall: they pay for ChatGPT Plus, try to connect it to a
coding agent (Claude Code, OpenCode, or another tool) through a gateway such as
OmniRoute, choose the **Codex** provider — and Codex login asks for **phone
verification**. For some users that verification is genuinely hard to complete,
even though the same account signs in to ChatGPT itself without a problem.

The key insight, verified against upstream source code (see
[docs/research-findings.md](docs/research-findings.md)): **there are two
different OpenAI authentication systems**, and picking the wrong one is what
sends you into the Codex phone-verification path.

## Two different OAuth flows

| | Codex CLI OAuth | Direct ChatGPT OAuth |
|---|---|---|
| OmniRoute provider | `codex` (alias `cx`) | `chatgpt` |
| Authorize endpoint | `https://auth.openai.com/oauth/authorize` | `https://auth.openai.com/api/accounts/authorize` |
| Token endpoint | `https://auth.openai.com/oauth/token` | `https://auth.openai.com/api/accounts/oauth/token` |
| Client | Codex CLI client (`codex_cli_simplified_flow=true`) | Your own dynamically registered client (issued `oaiapp_*` id) |
| Scopes | `openid profile email offline_access` | `openid profile email offline_access resource.invoke chatgpt.tokens.use.direct` |
| Resource | — | `https://api.openai.com/v1` |
| Inference | `https://chatgpt.com/backend-api/codex/responses` | `https://api.openai.com/v1/responses` (public Responses API) |
| Refresh | Codex refresh token | Refresh token with `earliest_refresh_at` |
| Phone verification | May be requested by this flow | OpenAI decides per account; not a bypass |

```mermaid
flowchart LR
    A[Your coding tool<br/>Claude Code / OpenCode / etc.] --> B[OmniRoute<br/>localhost:20128/v1]
    B -->|provider: codex<br/>/oauth/authorize| C[Codex backend<br/>chatgpt.com/backend-api/codex]
    B -->|provider: chatgpt<br/>/api/accounts/authorize| D[Public Responses API<br/>api.openai.com/v1]
```

Using GPT models through OmniRoute with the `chatgpt` provider is **not** the
same thing as running Codex CLI itself. You get eligible models through your
ChatGPT plan (ChatGPT Plus model integration), subject to plan eligibility,
per-app/plan limits, and preview limitations — not Codex CLI's exact feature set.

## The supported solution

OmniRoute **v3.8.54** (2026-11-17) added the official **"Sign in with ChatGPT"**
provider (`chatgpt`): dynamic registration with PKCE, live account model
discovery, inference through the public Responses API, and refresh with
`earliest_refresh_at` — deliberately separate from `codex` and `chatgpt-web`.
OpenCode's current source implements the same Dynamic Agent OAuth flow in its
ChatGPT provider plugin. So no custom OAuth bridge is needed: **connect the
`chatgpt` provider, not the `codex` provider.**

This repository adds what upstream does not: a small diagnostic CLI that tells
you which flow you are actually on, whether your OmniRoute version supports the
ChatGPT provider, whether the server and callback port are healthy, and whether
a real model request succeeds — plus guides and troubleshooting.

## Quick start

### 1. Install / update OmniRoute (v3.8.54 or newer)

```bash
npm install -g omniroute
omniroute            # dashboard + API on http://localhost:20128
```

Windows, Linux, and macOS all use the same npm commands (Node.js required by
OmniRoute; see [docs/installation.md](docs/installation.md) for per-OS notes).

### 2. Connect Sign in with ChatGPT (not Codex)

Open the OmniRoute dashboard → **Providers** → **ChatGPT** → **Sign in with
ChatGPT**, or go directly to:

```
http://127.0.0.1:20128/dashboard/providers/chatgpt/connect
```

Complete browser authorization with your own eligible ChatGPT account and allow
the requested plan-usage scope. If OpenAI asks for phone verification here,
that requirement is mandatory for your account — complete it; do not look for a
way around it.

### 3. Diagnose with this CLI

```bash
git clone https://github.com/Radit-lab/codex-phone-verification-alternative.git
cd codex-phone-verification-alternative
node src/cli.mjs doctor
```

Example output (only checks that actually pass are shown as `[OK]`):

```
CODEX AUTH ALTERNATIVE
Direct ChatGPT OAuth Integration

[OK] OmniRoute detected (v3.8.55)
[OK] OmniRoute version includes the Sign in with ChatGPT provider (>= 3.8.54)
[OK] OmniRoute server reachable at http://127.0.0.1:20128 (GET /v1/models -> HTTP 200)
[OK] ChatGPT provider models detected
[OK] Callback port 1455 is available on 127.0.0.1.

Recommended connection:
Sign in with ChatGPT
http://127.0.0.1:20128/dashboard/providers/chatgpt/connect
```

### 4. Verify real model connectivity

A "connected" badge is not proof. Send one tiny real request through OmniRoute:

```bash
# If your OmniRoute server requires a key:
export OMNIROUTE_API_KEY="your-omniroute-key"   # PowerShell: $env:OMNIROUTE_API_KEY="..."

node src/cli.mjs test-model --model chatgpt/<model-id-from-/v1/models>
```

### 5. Point your coding tool at OmniRoute

```
Base URL: http://localhost:20128/v1
API key:  your OmniRoute key (from the dashboard)
Model:    a chatgpt-provider model id from GET /v1/models
```

## CLI commands

| Command | What it does |
|---|---|
| `doctor [--base-url URL] [--callback-port N] [--json]` | Detect OmniRoute/OpenCode/Codex installs, version support, server reachability, providers in `/v1/models`, callback-port conflicts |
| `report [--out report.json]` | Sanitized diagnostic report (tokens, emails, client ids redacted) |
| `open [--launch]` | Print (or open) the Sign in with ChatGPT connection page |
| `test-model --model MODEL` | Real model request through OmniRoute; classifies expired/invalid/verification/quota errors |
| `explain` | Codex OAuth vs direct ChatGPT OAuth comparison |
| `classify "<url-or-provider>"` | Identify which auth flow an authorize URL or provider name belongs to |

## Documentation

- [Installation](docs/installation.md) — Windows, Linux, macOS
- [Authentication guide](docs/authentication-guide.md) — step-by-step connection
- [OAuth comparison](docs/oauth-comparison.md) — Codex OAuth alternative, in depth
- [Research findings](docs/research-findings.md) — verified sources, versions, commits
- [Troubleshooting](docs/troubleshooting.md) — callback, expired auth, scope, quota errors
- [FAQ](docs/faq.md) — "How to use Codex without a phone number?" and other honest answers

## Security

- Never share access tokens, refresh tokens, `auth.json` files, or authorization codes.
- This CLI never prints tokens; diagnostic reports are sanitized (see `src/redact.mjs`).
- Never commit credentials — `.gitignore` excludes common auth files, but check `git status` before every push.
- Do not upload OpenCode/Codex credentials anywhere. Connect each app through its own sign-in.
- See [SECURITY.md](SECURITY.md).

## Known limitations

- **Not a verification bypass.** If OpenAI mandates phone verification for your
  account or flow, this project cannot and will not remove that requirement.
- **Eligibility and limits still apply.** ChatGPT plan usage through Sign in
  with ChatGPT has plan eligibility, per-app/plan caps, and preview limitations.
  Switching providers does not create extra quota.
- **Not Codex CLI.** Models come through the public Responses API; Codex-CLI-only
  behavior, catalog, and limits may differ.
- **Upstream moves fast.** Provider ids, model ids, and dashboard routes are
  verified against OmniRoute v3.8.54; newer releases may change details.
- **Live auth was not tested by this project's CI.** Automated tests use a local
  mock server; your browser authorization and real model test happen on your machine.

## Credits

- [OmniRoute](https://github.com/cheaper-inference/OmniRoute) (MIT) — the gateway and its `chatgpt` / `codex` providers.
- [OpenCode](https://github.com/anomalyco/opencode) (MIT) — reference implementation of Dynamic Agent OAuth in a coding agent.
- [OpenAI Sign in with ChatGPT docs](https://developers.openai.com/siwc/token-sharing-open-source/sign-in) — official registration/sign-in contract.
- [Codex CLI](https://github.com/openai/codex) (Apache-2.0) — the Codex OAuth flow this guide contrasts with.

No upstream code is copied into this repository; the CLI and docs are original
work. This project is not affiliated with or endorsed by OpenAI, OmniRoute, or OpenCode.

## License

[MIT](LICENSE) for this project's original code and documentation.
