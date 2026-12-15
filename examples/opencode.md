# OpenCode + OmniRoute (ChatGPT provider)

OpenCode implements the same Dynamic Agent OAuth flow natively, and it can also
talk to OmniRoute as an OpenAI-compatible provider. After connecting the
**Sign in with ChatGPT** provider in OmniRoute, add a provider entry pointing
at your local server (adapt model ids from `GET http://localhost:20128/v1/models`):

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "omniroute": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "OmniRoute (ChatGPT)",
      "options": {
        "baseURL": "http://localhost:20128/v1",
        "apiKey": "your-omniroute-key"
      },
      "models": {
        "chatgpt/<model-id-from-/v1/models>": {
          "name": "ChatGPT via OmniRoute"
        }
      }
    }
  }
}
```

Verify first with this repo's CLI:

```bash
node src/cli.mjs doctor
node src/cli.mjs test-model --model chatgpt/<model-id-from-/v1/models>
```

Use your own eligible ChatGPT account. Plan eligibility and limits still apply;
this is not a verification bypass and not the same as running Codex CLI.
