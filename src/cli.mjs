#!/usr/bin/env node
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import { writeFile } from "node:fs/promises";
import { runDoctor, formatDoctor, chatGptConnectUrl, DEFAULT_BASE_URL } from "./doctor.mjs";
import { testModel } from "./connection-test.mjs";
import { classifyAuthFlow } from "./provider-detector.mjs";
import { sanitizeReport } from "./redact.mjs";

const HELP = `codex-auth-alt - Codex Phone Verification Alternative

Usage:
  codex-auth-alt setup [--base-url URL]
  codex-auth-alt doctor [--base-url URL] [--callback-port N] [--json]
  codex-auth-alt report [--base-url URL] [--out report.json]
  codex-auth-alt open [--base-url URL] [--launch]
  codex-auth-alt test-model --model MODEL [--base-url URL]
  codex-auth-alt explain
  codex-auth-alt classify "<authorize-url-or-provider>"
  codex-auth-alt --help | --version

Environment:
  OMNIROUTE_API_KEY   OmniRoute API key, if your server requires one.
                      It is sent only to your OmniRoute server and never printed.

Notes:
  Direct ChatGPT OAuth is an alternative authentication method,
  not a way to bypass mandatory phone verification.
  If OpenAI requires verification for your account, you must complete it.
`;

const EXPLAIN = `Codex OAuth vs direct ChatGPT OAuth

Codex CLI OAuth (provider: codex)
  Authorize: https://auth.openai.com/oauth/authorize
  Token:     https://auth.openai.com/oauth/token
  Callback:  http://localhost:1455/auth/callback (fixed port in OmniRoute)
  Inference: https://chatgpt.com/backend-api/codex/responses
  Note:      This is the Codex CLI flow. It may ask for phone verification.

Direct ChatGPT OAuth / Sign in with ChatGPT (provider: chatgpt)
  Authorize: https://auth.openai.com/api/accounts/authorize
  Token:     https://auth.openai.com/api/accounts/oauth/token
  Resource:  https://api.openai.com/v1
  Scopes:    openid profile email offline_access resource.invoke chatgpt.tokens.use.direct
  Inference: https://api.openai.com/v1/responses (public Responses API)
  Note:      Dynamic Agent OAuth: first sign-in registers your own client
             (issued oaiapp_* id). Added to OmniRoute in v3.8.54.
             Separate from Codex and from ChatGPT Web cookie providers.

Using GPT models through OmniRoute/OpenCode with the chatgpt provider is not
the same thing as running Codex CLI itself, and plan limits/eligibility still
apply. This project never bypasses mandatory verification.
`;


export function formatSetupSteps(report) {
  const check = (id) => report.checks.find((c) => c.id === id);
  const steps = [];
  if (!check("omniroute-installed")?.ok) {
    steps.push("Install OmniRoute: npm install -g omniroute");
  } else if (!check("omniroute-chatgpt-provider-version")?.ok) {
    steps.push("Update OmniRoute to v3.8.54 or newer: npm install -g omniroute@latest");
  }
  if (!report.server.reachable) {
    steps.push("Start OmniRoute in a terminal and keep it running: omniroute");
  }
  if (!report.providers?.chatgpt) {
    steps.push(`Open ${report.connectUrl} and choose Sign in with ChatGPT (provider: chatgpt), not the Codex provider. Complete browser sign-in with your own eligible ChatGPT account.`);
  }
  steps.push("Verify with a real model request: node src/cli.mjs test-model --model chatgpt/<model-id-from-/v1/models>");
  steps.push("Point your coding tool at http://localhost:20128/v1 with your OmniRoute key and a chatgpt-provider model id. See examples/.");
  return [
    "SETUP PLAN",
    "Direct ChatGPT OAuth through OmniRoute (not Codex CLI OAuth)",
    "",
    ...steps.map((step, i) => `${i + 1}. ${step}`),
    "",
    "Rules: use your own eligible ChatGPT account. Never share tokens or passwords.",
    "If OpenAI requires phone verification for your account, complete it - this",
    "tool does not bypass mandatory verification.",
  ].join("\n");
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) { args[key] = next; i += 1; } else args[key] = true;
    } else args._.push(arg);
  }
  return args;
}

function openBrowser(url) {
  const command = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const params = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  spawn(command, params, { detached: true, stdio: "ignore" }).unref();
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const command = args._[0] ?? "doctor";
  const baseUrl = args["base-url"] ?? DEFAULT_BASE_URL;

  if (args.help || command === "help") { console.log(HELP); return 0; }
  if (args.version || command === "version") { console.log("0.1.0"); return 0; }

  if (command === "explain") { console.log(EXPLAIN); return 0; }

  if (command === "classify") {
    const result = classifyAuthFlow(args._[1] ?? "");
    console.log(`${result.flow}: ${result.label}`);
    return result.flow === "unknown" ? 2 : 0;
  }

  if (command === "open") {
    const url = chatGptConnectUrl(baseUrl);
    console.log(url);
    console.log("Choose: Sign in with ChatGPT (provider: chatgpt) — not the Codex provider.");
    if (args.launch) openBrowser(url);
    return 0;
  }

  if (command === "setup") {
    const report = await runDoctor({ baseUrl, callbackPort: Number(args["callback-port"] ?? 1455) });
    console.log(formatDoctor(report));
    console.log("");
    console.log(formatSetupSteps(report));
    return 0;
  }

  if (command === "doctor" || command === "report") {
    const report = await runDoctor({ baseUrl, callbackPort: Number(args["callback-port"] ?? 1455) });
    if (command === "report" && args.out) {
      await writeFile(args.out, `${JSON.stringify(sanitizeReport(report), null, 2)}\n`, "utf8");
      console.log(`Sanitized diagnostic report written to ${args.out}`);
    } else if (args.json || command === "report") {
      console.log(JSON.stringify(sanitizeReport(report), null, 2));
    } else {
      console.log(formatDoctor(report));
    }
    return report.server.reachable ? 0 : 1;
  }

  if (command === "test-model") {
    const result = await testModel(baseUrl, args.model, { apiKey: process.env.OMNIROUTE_API_KEY });
    if (result.ok) console.log(`[OK] Model connectivity verified for ${result.model}. Reply: ${result.replyPreview}`);
    else console.log(`[!!] Model test failed for ${args.model ?? "(no model)"}: ${result.error.message}`);
    return result.ok ? 0 : 1;
  }

  console.error(`Unknown command: ${command}\n\n${HELP}`);
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => { process.exitCode = code; }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
