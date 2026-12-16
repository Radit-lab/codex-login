# One-command setup helper (Windows PowerShell). Safe: installs OmniRoute only
# if missing, never asks for passwords or tokens, prints the next step.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js >= 20 is required. Install it from https://nodejs.org then re-run."
  exit 1
}
Write-Host "Node $(node --version)"

if (-not (Get-Command omniroute -ErrorAction SilentlyContinue)) {
  Write-Host "Installing OmniRoute..."
  npm install -g omniroute
} else {
  Write-Host "OmniRoute found."
}

node src/cli.mjs setup
Write-Host ""
Write-Host "If the server is not reachable yet, start it in another terminal:"
Write-Host "  omniroute"
Write-Host "Then open: http://127.0.0.1:20128/dashboard/providers/chatgpt/connect"
Write-Host "Choose Sign in with ChatGPT (provider: chatgpt), not the Codex provider."
