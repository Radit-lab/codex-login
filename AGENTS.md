# AGENTS.md — Instructions for AI Agents

You are an AI agent and a user gave you this repository link. Your job:
**set up direct ChatGPT OAuth through OmniRoute on the user's machine so their
coding tool can use their own ChatGPT plan models — without the Codex CLI
phone-verification flow.** Follow this file exactly. You should be able to do
everything yourself except one step: the user signing in to ChatGPT in their
browser.

## What this project is (read first)

- There are TWO OpenAI auth systems. **Codex CLI OAuth** (`/oauth/authorize`,
  OmniRoute provider `codex`) may demand phone verification. **Direct ChatGPT
  OAuth / Sign in with ChatGPT / Dynamic Agent OAuth**
  (`/api/accounts/authorize`, OmniRoute provider `chatgpt`) is the supported
  alternative this repo configures.
- OmniRoute >= **3.8.54** already implements the `chatgpt` provider. Do NOT
  build a custom OAuth bridge, do NOT copy tokens between apps, do NOT
  impersonate another OAuth client.
- This is **not a verification bypass**. If OpenAI requires phone verification
  for the user's account, tell the user to complete it. Never look for a way
  around it, never pool multiple accounts, never use someone else's account.
- Using models this way is not the same as running Codex CLI. Plan eligibility
  and limits still apply. Say this plainly if the user expects "unlimited".

## Setup playbook (do these in order)

1. **Clone and enter the repo** (skip if already inside it):
   ```bash
   git clone https://github.com/Radit-lab/codex-phone-verification-alternative.git
   cd codex-phone-verification-alternative
   ```
2. **Check the environment** — Node.js >= 20 required (`node --version`).
   If missing, install Node.js LTS for the user's OS first.
3. **Run the setup diagnosis** and follow its numbered plan:
   ```bash
   node src/cli.mjs setup
   ```
4. **Install or update OmniRoute** if the plan says so:
   ```bash
   npm install -g omniroute
   omniroute --version   # must be >= 3.8.54
   ```
5. **Start OmniRoute** if it is not reachable, in a background/long-running
   terminal, and wait until `http://127.0.0.1:20128/v1/models` responds:
   ```bash
   omniroute
   ```
6. **Ask the user to sign in** — this is the ONLY manual step. Give them this
   exact link and instruction, then wait:
   > Open http://127.0.0.1:20128/dashboard/providers/chatgpt/connect and
   > choose **Sign in with ChatGPT** (provider: `chatgpt`), NOT the Codex
   > provider. Sign in with your own ChatGPT account and allow the
   > plan-usage scope.
   Never ask for their password, tokens, or verification codes in chat.
7. **Verify providers are visible:**
   ```bash
   node src/cli.mjs doctor
   ```
   Success = `[OK] ChatGPT provider models detected`. If the server requires a
   key, ask the user for their OmniRoute key and set `OMNIROUTE_API_KEY`
   (never print it back).
8. **Verify with a real model request** — a "connected" badge is not proof.
   Get a `chatgpt/...` model id from `GET http://127.0.0.1:20128/v1/models`, then:
   ```bash
   node src/cli.mjs test-model --model chatgpt/<model-id>
   ```
   Success = `[OK] Model connectivity verified`.
9. **Configure the user's coding tool** using `examples/claude-code.md` or
   `examples/opencode.md`: base URL `http://localhost:20128/v1`, the user's
   OmniRoute key, and the verified `chatgpt/...` model id.
10. **Report back** to the user: what you installed/started, the verified model
    id, how their tool is configured, and the plan-limit caveat. Do not claim
    success for any step you did not actually verify.

## If something fails

| Symptom | Do this |
|---|---|
| `doctor` says OmniRoute not found | Step 4, then re-run `node src/cli.mjs setup` |
| OmniRoute older than 3.8.54 | `npm install -g omniroute@latest`, restart it, re-check |
| Server unreachable | Start `omniroute`, wait, check port 20128 is free |
| No `chatgpt` models after sign-in | User probably connected the `codex` provider — redo step 6 with **ChatGPT** |
| Callback/port conflict (1455) | Stop the other process using 1455, retry sign-in |
| Model list unauthorized | Set `OMNIROUTE_API_KEY` from the OmniRoute dashboard |
| Expired/invalid auth in `test-model` | Reconnect the `chatgpt` provider (step 6) |
| Phone verification demanded | Tell the user it is mandatory for their account; do not bypass |
| Quota/plan error | Plan limit reached; explain it, do not pool accounts |

Full detail: `docs/troubleshooting.md`, `docs/agent-setup.md`,
`docs/research-findings.md` (verified upstream sources and versions).

## Hard rules

- Never print, log, commit, or ask for access tokens, refresh tokens,
  `auth.json`, passwords, or verification codes.
- Never commit credentials; check `git status` before any push.
- Only report `[OK]`/success for checks that actually passed.
- Keep changes minimal: configure, don't rewrite upstream tools.
- Run `npm test` before claiming this repo's CLI works after any edit.
