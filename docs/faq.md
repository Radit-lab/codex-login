# FAQ

## How to use Codex without a phone number?

Honest answer: if OpenAI requires phone verification for Codex CLI login on
your account, there is no supported way to use **Codex CLI itself** without
completing it. What you *can* do is use eligible GPT models through a different
supported authentication method — direct ChatGPT OAuth (Sign in with ChatGPT)
via OmniRoute's `chatgpt` provider or OpenCode's Sign in with ChatGPT — if
OpenAI does not require verification for your account on that flow. That is a
Codex phone verification alternative for model access, not a verification bypass.

## Is this a bypass?

No. It does not bypass mandatory phone verification, impersonate the Codex
OAuth client, extract tokens, or pool accounts. It documents and diagnoses
OpenAI's own Sign in with ChatGPT / Dynamic Agent OAuth flow as implemented by
OmniRoute and OpenCode.

## Do I still need ChatGPT Plus?

For ChatGPT plan usage, yes — an eligible ChatGPT plan (for example Plus) on
your own account. Alternatively, use an OpenAI Platform API key with metered
billing, which is a separate provider.

## Why did OpenCode work when OmniRoute asked for verification?

Because they were probably using different flows: OpenCode's **Sign in with
ChatGPT** (Dynamic Agent OAuth, `/api/accounts/authorize`) vs. OmniRoute's
**Codex** provider (`/oauth/authorize`). Update OmniRoute (>= 3.8.54) and pick
the `chatgpt` provider to use the same direct flow there.

## Will my limits be the same as Codex?

Not necessarily. Plan eligibility, per-app caps, model catalog, and preview
limitations for Sign in with ChatGPT can differ from Codex CLI limits. Check
your ChatGPT usage settings and the live model list.

## Can I use this commercially / for many users?

The open-source Sign in with ChatGPT flow is intended for open-source and
local personal projects with each user's own account. For production or
multi-user products, use the OpenAI Platform API under its commercial terms.

## Is my token safe with this CLI?

This CLI never receives your ChatGPT tokens. OmniRoute/OpenCode hold their own
credentials after browser sign-in. The CLI only talks to your local OmniRoute
server, optionally with your OmniRoute API key from `OMNIROUTE_API_KEY`, and
redacts secrets from reports.

## OmniRouter or OmniRoute?

The upstream project is **OmniRoute** (`npm install -g omniroute`). "OmniRouter"
is a common search misspelling; this repo mentions it only to help people find
the right project.
