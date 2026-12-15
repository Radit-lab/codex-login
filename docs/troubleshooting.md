# Troubleshooting

Start with:

```bash
node src/cli.mjs doctor
node src/cli.mjs report --out report.json   # sanitized; review before sharing
```

## "Codex phone number required" / Codex login phone verification

You are almost certainly on the `codex` provider flow (`/oauth/authorize`).
Check with `node src/cli.mjs classify "<authorize-url>"`, then connect the
`chatgpt` provider instead: dashboard → Providers → ChatGPT → Sign in with
ChatGPT. If OpenAI still requires phone verification for your account, that is
mandatory — complete it or use an account/flow where OpenAI does not require
it. There is no supported bypass, and this project will not provide one.

## OmniRoute not detected / old version

- `npm install -g omniroute@latest`, reopen the terminal, re-run `doctor`.
- The `chatgpt` provider needs OmniRoute >= 3.8.54. Older versions cannot show it.

## Server unreachable

- Start OmniRoute: `omniroute` (default `http://127.0.0.1:20128`).
- Wrong port/host? Pass `--base-url http://127.0.0.1:<port>`.
- `GET /v1/models` returning 401 usually means the server is up but needs a key:
  set `OMNIROUTE_API_KEY` to your OmniRoute key (never your ChatGPT password/token).

## Callback port conflict (1455)

Another sign-in flow or app is holding the loopback callback port. Finish or
close that flow, then retry. `doctor --callback-port 1455` checks availability.
Do not kill unrelated applications blindly; identify the owner first
(`netstat -ano` on Windows, `lsof -i :1455` on Linux/macOS).

## Expired / invalid authentication

Symptoms: 401, `invalid_grant`, refresh rejected. Reconnect from the provider
page (Sign in with ChatGPT). Refresh tokens rotate; copying tokens between apps
or machines breaks refresh. Never paste tokens into issues.

## Signed in but no plan usage / scope error

403 or "scope not authorized" means the granted scopes do not include
`chatgpt.tokens.use.direct`, or the plan is not eligible. Reconnect and allow
the requested permissions; check ChatGPT plan eligibility and usage settings.

## Connected badge but model test fails

That is exactly why `test-model` exists. Read its classification:
`expired_or_invalid` → reconnect; `not_authorized` → scope/eligibility;
`rate_limited` → wait for the plan window; `verification_required` → complete
OpenAI's verification; `upstream_error` → retry later / check OmniRoute logs.
Also confirm the model id exists in `GET /v1/models` and belongs to the
`chatgpt` provider, not `codex`.

## Rate limits and quota

Plan limits still apply through Sign in with ChatGPT, including per-app caps.
Switching from `codex` to `chatgpt` does not create extra quota, and pooling
multiple accounts to evade limits is against the spirit and likely the terms —
this project does not support it.
