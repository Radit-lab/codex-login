# Agent Setup Walkthrough

This page expands [AGENTS.md](../AGENTS.md) for AI agents setting this up for
a user who pasted the repository link. The goal state: the user's coding tool
talks to `http://localhost:20128/v1`, a `chatgpt/...` model answers a real
request, and the user knows their plan limits still apply.

## Decision tree

Run `node src/cli.mjs setup` first. Then branch on its output:

```text
OmniRoute installed?
├─ No  -> npm install -g omniroute
└─ Yes -> Version >= 3.8.54?
          ├─ No  -> npm install -g omniroute@latest
          └─ Yes -> Server reachable on 127.0.0.1:20128?
                    ├─ No  -> start `omniroute`, wait for /v1/models
                    └─ Yes -> chatgpt models visible in doctor?
                              ├─ No  -> user sign-in step (connect page)
                              └─ Yes -> test-model with a chatgpt/<id>
                                        ├─ OK   -> configure the coding tool
                                        └─ Fail -> troubleshooting table in AGENTS.md
```

## Expected outputs

Healthy `doctor` (only real passes show `[OK]`):

```text
[OK] OmniRoute detected (v3.8.55)
[OK] OmniRoute version includes the Sign in with ChatGPT provider (>= 3.8.54)
[OK] OmniRoute server reachable at http://127.0.0.1:20128 (GET /v1/models -> HTTP 200)
[OK] ChatGPT provider models detected
[OK] Callback port 1455 is available on 127.0.0.1.
```

Healthy model test:

```text
[OK] Model connectivity verified for chatgpt/<model-id>. Reply: ...
```

## What to ask the user (and what never to ask)

Ask only for:
1. Browser sign-in at the connect page (their own ChatGPT account).
2. Their OmniRoute API key, only if the server requires one — set it as
   `OMNIROUTE_API_KEY`, never print it back.
3. Which coding tool they want configured (Claude Code, OpenCode, other).

Never ask for: ChatGPT password, phone verification codes, access/refresh
tokens, `auth.json`, or another person's account.

## Completion report template

```text
Setup complete and verified:
- OmniRoute vX.Y.Z running at http://127.0.0.1:20128
- Provider connected: chatgpt (Sign in with ChatGPT), not codex
- Verified model: chatgpt/<model-id> (real request succeeded)
- Your tool is configured with base URL http://localhost:20128/v1
- Note: your ChatGPT plan eligibility and limits still apply;
  this is not Codex CLI and not unlimited use.
```

Only send this after `test-model` actually succeeds.
