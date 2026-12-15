# Authentication Guide — OmniRouter/OmniRoute ChatGPT Authentication

> The upstream project's name is **OmniRoute** (often searched as "OmniRouter").
> This guide uses the correct name.

## Choose the right provider

In the OmniRoute dashboard (`http://127.0.0.1:20128/dashboard/providers`) you
will see several OpenAI-related providers. They are not interchangeable:

| Provider | Use it when |
|---|---|
| `chatgpt` — Sign in with ChatGPT | You want direct ChatGPT OAuth / Dynamic Agent OAuth with your own eligible ChatGPT plan. **This guide.** |
| `codex` — OpenAI Codex | You specifically want the Codex CLI OAuth flow and can complete any verification it requests. |
| `chatgpt-web` | Cookie/session based. Not covered here; prefer supported OAuth. |
| OpenAI API key | You want metered API billing with a platform API key. |

## Connect Sign in with ChatGPT

1. Update OmniRoute to v3.8.54 or newer and start it: `omniroute`
2. Run this project's doctor first:
   `node src/cli.mjs doctor`
3. Open `http://127.0.0.1:20128/dashboard/providers/chatgpt/connect`
   (or `node src/cli.mjs open --launch`).
4. Choose **Sign in with ChatGPT**. Your browser opens
   `https://auth.openai.com/api/accounts/authorize`.
   - First sign-in dynamically registers your own client; OpenAI returns an
     issued `oaiapp_*` client id that OmniRoute stores for refresh/reauthorization.
   - Requested scopes include `offline_access resource.invoke chatgpt.tokens.use.direct`
     with `resource=https://api.openai.com/v1`.
5. Sign in with your own eligible account and allow the requested permissions.
   **If OpenAI requires phone verification, complete it.** That requirement is
   OpenAI's decision for your account; this guide is not a bypass.
6. Back in OmniRoute, confirm the ChatGPT connection shows its live model catalog.
7. Verify with a real request (a connected badge alone is not proof):

```bash
export OMNIROUTE_API_KEY="your-omniroute-key"   # if required
node src/cli.mjs doctor
node src/cli.mjs test-model --model chatgpt/<model-id-from-/v1/models>
```

## Use it from a coding tool

Point Claude Code, OpenCode, or another OpenAI-compatible tool at OmniRoute:

```
Base URL: http://localhost:20128/v1
API key:  your OmniRoute key
Model:    a chatgpt-provider model id from GET /v1/models
```

OpenCode users can alternatively use OpenCode's own built-in
**Sign in with ChatGPT** provider, which implements the same Dynamic Agent
OAuth flow (`packages/core/src/plugin/provider/chatgpt.ts` upstream). Connect
each app through its own sign-in; never copy tokens between apps.

## Reauthorization and refresh

- Access tokens are short-lived; OmniRoute refreshes using the stored refresh
  token and `earliest_refresh_at`.
- If refresh is rejected (`expired_or_invalid`), reconnect from the provider
  page. Do not paste tokens into issues or chat.
- If you signed in but plan usage was not granted (`not_authorized`), reconnect
  and allow the token-sharing/plan-usage scope, and check plan eligibility.
