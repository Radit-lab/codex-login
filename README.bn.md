<p align="center">
  <img src="assets/banner.svg" alt="Codex Phone Verification Alternative" width="100%">
</p>

<h1 align="center">Codex Phone Verification Alternative</h1>

<p align="center">
  <strong>Codex-এর phone verification দেয়ালে আটকে না গিয়ে ChatGPT plan দিয়ে coding agent চালান।</strong><br>
  <em>OmniRoute দিয়ে Direct ChatGPT OAuth, সাথে diagnostic CLI আর troubleshooting guide.</em>
</p>

<p align="center">
  <a href="README.md">English</a> • <strong>বাংলা</strong>
</p>

---

> [!IMPORTANT]
> এটা verification bypass না। OpenAI যদি আপনার account-এর জন্য phone
> verification বাধ্যতামূলক করে, সেটা সম্পূর্ণ করতেই হবে। এটা একটা
> **supported alternative authentication method** — Sign in with ChatGPT.

## সমস্যাটা কী?

ChatGPT Plus কিনে Claude Code বা OpenCode-এ OmniRoute দিয়ে connect করতে
গেলে অনেকে **Codex** provider বেছে নেন, আর তখনই Codex login phone
verification চায়। অথচ একই account ChatGPT-তে কোনো সমস্যা ছাড়াই login হয়।

কারণ হলো OpenAI-এর **দুইটা আলাদা authentication system** আছে:

| | ❌ Codex CLI OAuth | ✅ Direct ChatGPT OAuth |
|---|---|---|
| OmniRoute provider | `codex` | `chatgpt` |
| Authorize endpoint | `/oauth/authorize` | `/api/accounts/authorize` |
| Inference | Codex backend | Public Responses API |
| Phone verification | এই flow-তে চাইতে পারে | OpenAI account অনুযায়ী সিদ্ধান্ত নেয় |

**সমাধান: `codex` provider না, `chatgpt` provider connect করুন।**

## Quick Start

```bash
# 1. OmniRoute install/update করুন (v3.8.54 বা নতুন)
npm install -g omniroute
omniroute

# 2. Dashboard থেকে Sign in with ChatGPT connect করুন
#    http://127.0.0.1:20128/dashboard/providers/chatgpt/connect

# 3. এই repo clone করে diagnosis চালান
git clone https://github.com/Radit-lab/codex-phone-verification-alternative.git
cd codex-phone-verification-alternative
node src/cli.mjs doctor

# 4. আসল model request দিয়ে verify করুন
node src/cli.mjs test-model --model chatgpt/<model-id>
```

## CLI Commands

| Command | কাজ |
|---|---|
| `doctor` | OmniRoute version, server, provider, callback port check |
| `report` | Sanitized diagnostic report (token ছাড়া) |
| `open` | Sign in with ChatGPT page-এর link |
| `test-model` | আসল model request দিয়ে connectivity verify |
| `explain` | দুই OAuth flow-এর তুলনা |
| `classify` | কোন auth flow ব্যবহার হচ্ছে তা চেনা |

## Documentation

- [Installation](docs/installation.md) — Windows, Linux, macOS
- [Authentication guide](docs/authentication-guide.md)
- [OAuth comparison](docs/oauth-comparison.md)
- [Troubleshooting](docs/troubleshooting.md)
- [FAQ](docs/faq.md)
- [Examples](examples/) — Claude Code ও OpenCode setup

## সীমাবদ্ধতা

- এটা verification bypass না, extra quota-ও দেয় না।
- ChatGPT plan-এর eligibility ও limit প্রযোজ্য।
- এটা Codex CLI নিজে না — model আসে public Responses API দিয়ে।

## License

[MIT](LICENSE)
