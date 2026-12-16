<p align="center">
  <img src="assets/banner.svg" alt="Codex Phone Verification Alternative — Direct ChatGPT OAuth Integration" width="100%">
</p>

<h1 align="center">Codex Phone Verification Alternative</h1>

<p align="center">
  <strong>Use your ChatGPT plan in your coding agent — without the Codex phone-verification wall.</strong><br>
  <em>Direct ChatGPT OAuth through OmniRoute, with a diagnostic CLI and honest troubleshooting.</em>
</p>

<p align="center">
  <a href="https://github.com/Radit-lab/codex-phone-verification-alternative/releases"><img src="https://img.shields.io/github/v/release/Radit-lab/codex-phone-verification-alternative?color=10a37f" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Radit-lab/codex-phone-verification-alternative?color=blue" alt="License: MIT"></a>
  <a href="https://github.com/Radit-lab/codex-phone-verification-alternative/actions"><img src="https://img.shields.io/github/actions/workflow/status/Radit-lab/codex-phone-verification-alternative/ci.yml?label=CI" alt="CI"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-brightgreen" alt="Node.js >= 20">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey" alt="Windows, Linux, macOS">
  <a href="https://github.com/Radit-lab/codex-phone-verification-alternative/commits/main"><img src="https://img.shields.io/github/last-commit/Radit-lab/codex-phone-verification-alternative" alt="Last commit"></a>
  <a href="https://github.com/Radit-lab/codex-phone-verification-alternative/stargazers"><img src="https://img.shields.io/github/stars/Radit-lab/codex-phone-verification-alternative?style=social" alt="GitHub Stars"></a>
</p>

<p align="center">
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-the-problem">The Problem</a> •
  <a href="#-two-different-oauth-flows">OAuth Comparison</a> •
  <a href="#-cli-commands">CLI Commands</a> •
  <a href="#-documentation">Documentation</a> •
  <a href="#-faq">FAQ</a> •
  <a href="README.bn.md">বাংলা</a>
</p>

---

<p align="center">
  <img src="assets/flow.svg" alt="Three steps: paste the link, your agent sets up, you sign in" width="100%">
</p>

> [!TIP]
> **TL;DR** — Don't connect the **Codex** provider. Connect **Sign in with
> ChatGPT** in OmniRoute. Easiest way: paste the
> [one-prompt setup](#-one-prompt-setup-with-your-ai-agent) below into your AI
> agent and let it do everything except your browser sign-in.
> Prefer doing it yourself? Run one command: `bash scripts/setup.sh`
> (Linux/macOS) or `powershell -ExecutionPolicy Bypass -File scripts\setup.ps1`
> (Windows).

> [!IMPORTANT]
> Direct ChatGPT authentication is an **alternative authentication method**,
> not a method of bypassing mandatory security verification. If OpenAI
> requires phone verification for your account, you must complete it. This
> project does not bypass verification, impersonate another OAuth client, pool
> accounts, or circumvent OpenAI security requirements. Use your own eligible
> ChatGPT account and respect OpenAI's terms and plan limits.

## ✨ What this gives you

| | |
|---|---|
| 🔍 **Know which flow you're on** | Detect whether your setup uses Codex OAuth or direct ChatGPT OAuth — the wrong pick is what triggers the phone-verification path. |
| 🩺 **One-command diagnosis** | `doctor` checks your OmniRoute version, server, providers, and callback port, and tells you exactly what's wrong. |
| 🔌 **Supported connection** | Configure OmniRoute's official **Sign in with ChatGPT** provider — no custom OAuth bridge, no hacks. |
| ✅ **Real model test** | `test-model` sends an actual request and classifies expired, invalid, verification, and quota errors. |
| 🛡️ **Safe by default** | Tokens are never printed; diagnostic reports are sanitized before you share them. |
| 📚 **Verified research** | Every claim is checked against upstream source code, with versions and commits in [docs/research-findings.md](docs/research-findings.md). |

<p align="center">
  <img src="assets/demo.gif" alt="Animated demo of the doctor command showing a healthy ChatGPT provider setup" width="820">
  <br>
  <em>Only checks that actually pass are shown as <code>[OK]</code> — nothing is faked.</em>
</p>

---

## 🤖 One-prompt setup with your AI agent

Don't want to do the steps yourself? Paste this into Claude Code, OpenCode,
Codex, or any coding agent:

```text
Set up this repository for me:
https://github.com/Radit-lab/codex-phone-verification-alternative
Read AGENTS.md in the repo and follow its setup playbook exactly.
Install and start OmniRoute if needed, then give me the Sign in with
ChatGPT link so I can sign in myself. Verify everything with the
doctor and test-model commands, then configure my coding tool.
```

The agent reads [AGENTS.md](AGENTS.md), does the installation and diagnosis
itself, and only asks you for the one step only you can do: signing in to
ChatGPT in your browser.

---

## 😖 The problem

**Codex phone number required? Codex login phone verification blocking your coding setup?**

Many developers hit this wall: they pay for ChatGPT Plus, try to connect it to
a coding agent (Claude Code, OpenCode, or another tool) through a gateway such
as [OmniRoute](https://github.com/cheaper-inference/OmniRoute), choose the
**Codex** provider — and Codex login asks for **phone verification**. For some
users that verification is genuinely hard to complete, even though the same
account signs in to ChatGPT itself without a problem.

The key insight, verified against upstream source code: **there are two
different OpenAI authentication systems**, and picking the wrong one is what
sends you into the Codex phone-verification path.

---

## 🔀 Two different OAuth flows

| | ❌ Codex CLI OAuth | ✅ Direct ChatGPT OAuth |
|---|---|---|
| OmniRoute provider | `codex` (alias `cx`) | `chatgpt` |
| Authorize endpoint | `auth.openai.com/oauth/authorize` | `auth.openai.com/api/accounts/authorize` |
| Token endpoint | `auth.openai.com/oauth/token` | `auth.openai.com/api/accounts/oauth/token` |
| Client | Codex CLI client (`codex_cli_simplified_flow=true`) | Your own dynamically registered client (issued `oaiapp_*` id) |
| Scopes | `openid profile email offline_access` | `openid profile email offline_access resource.invoke chatgpt.tokens.use.direct` |
| Resource | — | `https://api.openai.com/v1` |
| Inference | `chatgpt.com/backend-api/codex/responses` | `api.openai.com/v1/responses` (public Responses API) |
| Refresh | Codex refresh token | Refresh token with `earliest_refresh_at` |
| Phone verification | May be requested by this flow | OpenAI decides per account; not a bypass |

```mermaid
flowchart LR
    A["Your coding tool<br/>Claude Code / OpenCode / etc."] --> B["OmniRoute<br/>localhost:20128/v1"]
    B -->|"provider: codex<br/>/oauth/authorize"| C["Codex backend<br/>chatgpt.com/backend-api/codex"]
    B -->|"provider: chatgpt ✅<br/>/api/accounts/authorize"| D["Public Responses API<br/>api.openai.com/v1"]
```

> [!NOTE]
> Using GPT models through OmniRoute with the `chatgpt` provider is **not** the
> same thing as running Codex CLI itself. You get eligible models through your
> ChatGPT plan (ChatGPT Plus model integration), subject to plan eligibility,
> per-app/plan limits, and preview limitations — not Codex CLI's exact feature set.

### The supported solution

OmniRoute **v3.8.54** (2026-11-17) added the official **"Sign in with
ChatGPT"** provider (`chatgpt`): dynamic registration with PKCE, live account
model discovery, inference through the public Responses API, and refresh with
`earliest_refresh_at` — deliberately separate from `codex` and `chatgpt-web`.
OpenCode's current source implements the same Dynamic Agent OAuth flow in its
ChatGPT provider plugin. So no custom OAuth bridge is needed:

> **Connect the `chatgpt` provider, not the `codex` provider.**

This repository adds what upstream does not: a small diagnostic CLI that tells
you which flow you are actually on, whether your OmniRoute version supports
the ChatGPT provider, whether the server and callback port are healthy, and
whether a real model request succeeds — plus guides and troubleshooting.

---

## 🚀 Quick start

### 1. Install / update OmniRoute (v3.8.54 or newer)

```bash
npm install -g omniroute
omniroute            # dashboard + API on http://localhost:20128
```

Windows, Linux, and macOS all use the same npm commands. See
[docs/installation.md](docs/installation.md) for per-OS notes.

### 2. Connect Sign in with ChatGPT (not Codex)

Open the OmniRoute dashboard → **Providers** → **ChatGPT** → **Sign in with
ChatGPT**, or go directly to:

```
http://127.0.0.1:20128/dashboard/providers/chatgpt/connect
```

Complete browser authorization with your own eligible ChatGPT account and
allow the requested plan-usage scope. If OpenAI asks for phone verification
here, that requirement is mandatory for your account — complete it; do not
look for a way around it.

### 3. Diagnose with this CLI

```bash
git clone https://github.com/Radit-lab/codex-phone-verification-alternative.git
cd codex-phone-verification-alternative
node src/cli.mjs doctor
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

---

## 🧰 CLI commands

| Command | What it does |
|---|---|
| `setup [--base-url URL]` | Diagnose, then print the numbered setup plan for you or your AI agent |
| `doctor [--base-url URL] [--callback-port N] [--json]` | Detect OmniRoute/OpenCode/Codex installs, version support, server reachability, providers in `/v1/models`, callback-port conflicts |
| `report [--out report.json]` | Sanitized diagnostic report (tokens, emails, client ids redacted) |
| `open [--launch]` | Print (or open) the Sign in with ChatGPT connection page |
| `test-model --model MODEL` | Real model request through OmniRoute; classifies expired/invalid/verification/quota errors |
| `explain` | Codex OAuth vs direct ChatGPT OAuth comparison |
| `classify "<url-or-provider>"` | Identify which auth flow an authorize URL or provider name belongs to |

---

## 📚 Documentation

| Guide | What's inside |
|---|---|
| [Installation](docs/installation.md) | Windows, Linux, and macOS setup |
| [Authentication guide](docs/authentication-guide.md) | Step-by-step ChatGPT direct OAuth connection |
| [OAuth comparison](docs/oauth-comparison.md) | The Codex OAuth alternative, in depth |
| [Research findings](docs/research-findings.md) | Verified sources, versions, and commits |
| [Troubleshooting](docs/troubleshooting.md) | Callback, expired auth, scope, and quota errors |
| [FAQ](docs/faq.md) | Honest answers, including the phone-number question |
| [Architecture](docs/architecture.md) | Sequence diagram and module map |
| [Agent setup](docs/agent-setup.md) | Walkthrough for AI agents doing the setup |

---

## 🧪 Examples

| Tool | Setup |
|---|---|
| [Claude Code](examples/claude-code.md) | Environment variables for bash and PowerShell, plus verification commands |
| [OpenCode](examples/opencode.md) | OpenAI-compatible provider config for your local OmniRoute server |

---

## 🗺️ Roadmap

- [x] Diagnostic CLI: `doctor`, `report`, `open`, `test-model`, `explain`, `classify`
- [x] Verified OAuth research with upstream versions and commits
- [x] Windows, Linux, and macOS CI
- [ ] One-command install (`npx`) once the package is published
- [ ] More gateway guides as upstream providers evolve
- [ ] Community troubleshooting recipes from real setups

---

## ❓ FAQ

<details>
<summary><strong>How do I use Codex without a phone number?</strong></summary>

You don't bypass anything. If Codex CLI OAuth asks for phone verification,
that requirement stands for that flow. The alternative in this guide is a
different, supported authentication method — Sign in with ChatGPT through
OmniRoute's `chatgpt` provider — which OpenAI may or may not ask to verify,
depending on your account. See [docs/faq.md](docs/faq.md).

</details>

<details>
<summary><strong>Is this the same as running Codex CLI?</strong></summary>

No. Models come through the public Responses API with your ChatGPT plan's
eligibility and limits. Codex-CLI-only behavior, catalog, and limits may differ.

</details>

<details>
<summary><strong>Which OmniRoute version do I need?</strong></summary>

**v3.8.54 or newer.** The `chatgpt` provider was added in that release; older
versions only have the `codex` provider, which is likely why you hit phone
verification. Run `node src/cli.mjs doctor` to check your version.

</details>

<details>
<summary><strong>Does this give me extra quota or unlimited use?</strong></summary>

No. Switching providers does not create extra quota. Plan eligibility,
per-app/plan caps, and preview limitations still apply.

</details>

---

## 🛡️ Security

- Never share access tokens, refresh tokens, `auth.json` files, or authorization codes.
- This CLI never prints tokens; diagnostic reports are sanitized (see `src/redact.mjs`).
- Never commit credentials — `.gitignore` excludes common auth files, but check `git status` before every push.
- Do not upload OpenCode/Codex credentials anywhere. Connect each app through its own sign-in.
- See [SECURITY.md](SECURITY.md) for the full policy.

## ⚠️ Known limitations

- **Not a verification bypass.** If OpenAI mandates phone verification for your
  account or flow, this project cannot and will not remove that requirement.
- **Eligibility and limits still apply.** ChatGPT plan usage through Sign in
  with ChatGPT has plan eligibility, per-app/plan caps, and preview limitations.
- **Not Codex CLI.** Models come through the public Responses API; Codex-CLI-only
  behavior, catalog, and limits may differ.
- **Upstream moves fast.** Provider ids, model ids, and dashboard routes are
  verified against OmniRoute v3.8.54; newer releases may change details.
- **Live auth is not tested by CI.** Automated tests use a local mock server;
  your browser authorization and real model test happen on your machine.

---

## 🙏 Credits

- [OmniRoute](https://github.com/cheaper-inference/OmniRoute) (MIT) — the gateway and its `chatgpt` / `codex` providers.
- [OpenCode](https://github.com/anomalyco/opencode) (MIT) — reference implementation of Dynamic Agent OAuth in a coding agent.
- [OpenAI Sign in with ChatGPT docs](https://developers.openai.com/siwc/token-sharing-open-source/sign-in) — official registration/sign-in contract.
- [Codex CLI](https://github.com/openai/codex) (Apache-2.0) — the Codex OAuth flow this guide contrasts with.

No upstream code is copied into this repository; the CLI and docs are original
work. This project is not affiliated with or endorsed by OpenAI, OmniRoute, or OpenCode.

## 🤝 Contributing

Issues and pull requests are welcome — especially real-world setup reports
(sanitized, please: run `node src/cli.mjs report` and share that instead of
raw logs). See [CONTRIBUTING.md](CONTRIBUTING.md) and
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## 📄 License

[MIT](LICENSE) for this project's original code and documentation.

---

<p align="center">
  <sub>Built by <a href="https://github.com/Radit-lab">Radit-lab</a> • If this saved you from the phone-verification wall, a ⭐ helps other developers find it.</sub>
</p>
