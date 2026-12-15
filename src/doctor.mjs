import { detectInstalledTools, detectProvidersFromModels, MIN_OMNIROUTE_CHATGPT_VERSION } from "./provider-detector.mjs";
import { fetchModels } from "./connection-test.mjs";
import { checkCallbackPort } from "./port-checker.mjs";
import { sanitizeReport } from "./redact.mjs";

export const DEFAULT_BASE_URL = "http://127.0.0.1:20128";

export function chatGptConnectUrl(baseUrl = DEFAULT_BASE_URL) {
  return `${baseUrl.replace(/\/$/, "")}/dashboard/providers/chatgpt/connect`;
}

export async function runDoctor({
  baseUrl = DEFAULT_BASE_URL,
  callbackPort = 1455,
  apiKey = process.env.OMNIROUTE_API_KEY,
  fetchImpl = fetch,
  execImpl,
  skipTools = false,
} = {}) {
  const checks = [];
  const tools = skipTools ? null : await detectInstalledTools(execImpl);

  if (tools) {
    checks.push({
      id: "omniroute-installed",
      ok: tools.omniroute.installed,
      label: tools.omniroute.installed
        ? `OmniRoute detected${tools.omniroute.version ? ` (v${tools.omniroute.version})` : ""}`
        : "OmniRoute not found on PATH (install: npm install -g omniroute)",
    });
    if (tools.omniroute.installed) {
      checks.push({
        id: "omniroute-chatgpt-provider-version",
        ok: tools.omniroute.supportsChatGptProvider === true,
        label: tools.omniroute.supportsChatGptProvider
          ? `OmniRoute version includes the Sign in with ChatGPT provider (>= ${MIN_OMNIROUTE_CHATGPT_VERSION})`
          : `OmniRoute may be older than ${MIN_OMNIROUTE_CHATGPT_VERSION}, when the chatgpt provider was added. Update OmniRoute.`,
      });
    }
    checks.push({ id: "opencode-installed", ok: tools.opencode.installed, label: tools.opencode.installed ? `OpenCode detected${tools.opencode.version ? ` (v${tools.opencode.version})` : ""}` : "OpenCode not found on PATH (optional)" });
    checks.push({ id: "codex-installed", ok: tools.codex.installed, label: tools.codex.installed ? `Codex CLI detected${tools.codex.version ? ` (${tools.codex.raw})` : ""}` : "Codex CLI not found on PATH (optional)" });
  }

  const models = await fetchModels(baseUrl, { apiKey, fetchImpl });
  checks.push({
    id: "omniroute-server",
    ok: models.reachable,
    label: models.reachable
      ? `OmniRoute server reachable at ${baseUrl} (GET /v1/models -> HTTP ${models.status})`
      : models.error.message,
  });
  if (models.reachable && !models.ok) {
    checks.push({ id: "omniroute-models-auth", ok: false, label: `Model list was not authorized: ${models.error.message} Set OMNIROUTE_API_KEY if your server requires a key.` });
  }

  const providers = models.ok ? detectProvidersFromModels(models.payload) : null;
  if (providers) {
    checks.push({ id: "chatgpt-provider-models", ok: providers.chatgpt, label: providers.chatgpt ? "ChatGPT provider models detected" : "No ChatGPT provider models detected yet" });
    checks.push({ id: "codex-provider-models", ok: providers.codex, label: providers.codex ? "Codex provider models detected" : "No Codex provider models detected" });
  }

  const callback = await checkCallbackPort(callbackPort);
  checks.push({ id: "callback-port", ok: callback.free, label: callback.message });

  const report = sanitizeReport({
    tool: "codex-phone-verification-alternative",
    version: "0.1.0",
    generatedAt: new Date().toISOString(),
    platform: process.platform,
    node: process.version,
    baseUrl,
    connectUrl: chatGptConnectUrl(baseUrl),
    tools,
    server: { reachable: models.reachable, modelsStatus: models.status, error: models.error },
    providers,
    callback,
    checks,
    recommendation: providers?.chatgpt
      ? "ChatGPT provider models are visible. Run a real model test: codex-auth-alt test-model --model <chatgpt-model-id>"
      : `Open ${chatGptConnectUrl(baseUrl)} and choose Sign in with ChatGPT (provider: chatgpt), not the Codex provider. If OpenAI requires phone verification for your account, complete it — this tool does not bypass mandatory verification.`,
  });
  return report;
}

export function formatDoctor(report) {
  const lines = [
    "CODEX AUTH ALTERNATIVE",
    "Direct ChatGPT OAuth Integration",
    "",
  ];
  for (const check of report.checks) lines.push(`[${check.ok ? "OK" : "!!"}] ${check.label}`);
  lines.push(
    "",
    "[INFO] Codex OAuth (/oauth/authorize) and direct ChatGPT OAuth (/api/accounts/authorize) are different flows.",
    "[INFO] This tool does not bypass mandatory phone verification or impersonate another OAuth client.",
    "",
    "Recommended connection:",
    "Sign in with ChatGPT",
    report.connectUrl,
    "",
    `Next: ${report.recommendation}`,
  );
  return lines.join("\n");
}
