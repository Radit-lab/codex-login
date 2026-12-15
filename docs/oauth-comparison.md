# OAuth Comparison — Codex OAuth Alternative

## Codex CLI OAuth (`codex`)

- Authorize: `https://auth.openai.com/oauth/authorize`
  (OmniRoute adds `codex_cli_simplified_flow=true`, `originator=codex_cli_rs`)
- Token: `https://auth.openai.com/oauth/token`
- Callback: fixed localhost port `1455` in OmniRoute's Codex provider
- Scopes: `openid profile email offline_access`
- Inference: `https://chatgpt.com/backend-api/codex/responses`
- Identity: Codex-specific claims in the ID token (account/workspace/plan)
- Verification: this flow may request phone verification ("Codex phone number
  required", "Codex login phone verification")

## Direct ChatGPT OAuth (`chatgpt`) — ChatGPT direct OAuth

- Authorize: `https://auth.openai.com/api/accounts/authorize`
- Token: `https://auth.openai.com/api/accounts/oauth/token`
- Registration: Dynamic Agent OAuth — first request uses
  `client_id=dynamic_agent_client` with an app name hint and host id; OpenAI
  issues your own `oaiapp_*` client id for token exchange, refresh, and
  reauthorization. No client secret.
- Scopes: `openid profile email offline_access resource.invoke chatgpt.tokens.use.direct`
- Resource: `https://api.openai.com/v1`
- Inference: `https://api.openai.com/v1/responses`; models discovered live from
  the account catalog
- Refresh: refresh token plus `earliest_refresh_at`; ID token verified against
  OpenAI JWKS with issuer/audience checks
- Verification: OpenAI decides per account and flow. Choosing this provider is
  choosing a different supported authentication method — it is **not** a way to
  bypass mandatory verification.

## Which one am I using?

```bash
node src/cli.mjs classify "https://auth.openai.com/api/accounts/authorize?client_id=dynamic_agent_client"
# chatgpt: Direct ChatGPT OAuth (Sign in with ChatGPT / Dynamic Agent OAuth)

node src/cli.mjs classify "https://auth.openai.com/oauth/authorize?codex_cli_simplified_flow=true"
# codex: Codex CLI OAuth
```

Or check the provider id in OmniRoute: `chatgpt` vs `codex`/`cx`, and run
`node src/cli.mjs doctor` to see which providers' models are actually present.

## OpenCode ChatGPT OAuth

OpenCode's current source contains both histories: an older Codex-style plugin
(`/oauth/authorize`, callback port 1455, Codex backend) and a newer ChatGPT
provider plugin implementing Dynamic Agent OAuth (`/api/accounts/authorize`,
`dynamic_agent_client`, `chatgpt.tokens.use.direct`, public Responses API).
Which one you get depends on the sign-in method you pick in OpenCode — pick
**Sign in with ChatGPT** for the direct flow.
