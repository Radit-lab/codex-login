# Installation

## Requirements

- Node.js >= 20 for this diagnostic CLI (no npm dependencies).
- OmniRoute >= 3.8.54 for the Sign in with ChatGPT (`chatgpt`) provider.
  OmniRoute itself requires a newer Node.js (check its README for your release).
- Your own eligible ChatGPT account (for example ChatGPT Plus) for plan usage.
- Optional: OpenCode and/or Codex CLI, if you use them.

## Install OmniRoute

Same command on Windows, Linux, and macOS:

```bash
npm install -g omniroute
omniroute
```

Dashboard: `http://localhost:20128` · API: `http://localhost:20128/v1`

If npm warns about blocked install scripts, follow OmniRoute's own README for
your version — do not disable your OS security features to install anything.

### Windows notes

- Use PowerShell or Windows Terminal. Set the API key for this CLI with:
  `$env:OMNIROUTE_API_KEY="your-omniroute-key"`
- If `omniroute` is not found, reopen the terminal so PATH refreshes, or check
  `npm config get prefix`.

### Linux notes

- If global npm installs need permissions, prefer a Node version manager
  (nvm/fnm/volta) over `sudo npm install -g`.
- Headless/SSH: the browser sign-in needs a loopback callback on your machine;
  forward the callback port or sign in on a machine with a browser, per upstream docs.

### macOS notes

- Same npm flow. If Gatekeeper blocks a downloaded binary, use the npm install
  instead of disabling Gatekeeper.

## Install this diagnostic CLI

```bash
git clone https://github.com/Radit-lab/codex-phone-verification-alternative.git
cd codex-phone-verification-alternative
node src/cli.mjs doctor
node --test "tests/*.test.mjs"
```

No `npm install` is needed; there are zero runtime dependencies.

## Update

```bash
npm install -g omniroute@latest
git pull
```
