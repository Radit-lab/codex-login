#!/usr/bin/env bash
# One-command setup helper (Linux/macOS). Safe: installs OmniRoute only if
# missing, never asks for passwords or tokens, prints the next step.
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js >= 20 is required. Install it from https://nodejs.org then re-run."
  exit 1
fi
echo "Node $(node --version)"

if ! command -v omniroute >/dev/null 2>&1; then
  echo "Installing OmniRoute..."
  npm install -g omniroute
else
  echo "OmniRoute found: $(omniroute --version 2>/dev/null || echo present)"
fi

node src/cli.mjs setup
echo
echo "If the server is not reachable yet, start it in another terminal:"
echo "  omniroute"
echo "Then open: http://127.0.0.1:20128/dashboard/providers/chatgpt/connect"
echo "Choose Sign in with ChatGPT (provider: chatgpt), not the Codex provider."
