# Claude Code + OmniRoute (ChatGPT provider)

Point Claude Code at your local OmniRoute server after connecting the
**Sign in with ChatGPT** provider (see the main README quick start).

```bash
export ANTHROPIC_BASE_URL="http://localhost:20128/v1"
export ANTHROPIC_AUTH_TOKEN="your-omniroute-key"
export ANTHROPIC_MODEL="chatgpt/<model-id-from-/v1/models>"
claude
```

On Windows PowerShell:

```powershell
$env:ANTHROPIC_BASE_URL="http://localhost:20128/v1"
$env:ANTHROPIC_AUTH_TOKEN="your-omniroute-key"
$env:ANTHROPIC_MODEL="chatgpt/<model-id-from-/v1/models>"
claude
```

Verify first with this repo's CLI:

```bash
node src/cli.mjs doctor
node src/cli.mjs test-model --model chatgpt/<model-id-from-/v1/models>
```

Use your own eligible ChatGPT account. Plan eligibility and limits still apply;
this is not a verification bypass and not the same as running Codex CLI.
