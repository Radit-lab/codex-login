import { execFile } from "node:child_process";

export const MIN_OMNIROUTE_CHATGPT_VERSION = "3.8.54";

export function parseVersion(text) {
  const match = String(text ?? "").match(/(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1, 4).map(Number) : null;
}

export function compareVersions(a, b) {
  const pa = Array.isArray(a) ? a : parseVersion(a);
  const pb = Array.isArray(b) ? b : parseVersion(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

export function omniRouteSupportsChatGptProvider(version) {
  const cmp = compareVersions(version, MIN_OMNIROUTE_CHATGPT_VERSION);
  return cmp === null ? null : cmp >= 0;
}

function runVersion(command, exec = execFile) {
  return new Promise((resolve) => {
    exec(command, ["--version"], { timeout: 5000, windowsHide: true }, (error, stdout, stderr) => {
      const output = `${stdout ?? ""} ${stderr ?? ""}`.trim();
      if (error && !output) resolve({ command, installed: false, version: null, raw: null });
      else resolve({ command, installed: true, version: parseVersion(output)?.join(".") ?? null, raw: output.split("\n")[0] || null });
    });
  });
}

/** Detect locally installed tools. Missing tools are reported, never faked. */
export async function detectInstalledTools(exec = execFile) {
  const [omniroute, opencode, codex] = await Promise.all([
    runVersion("omniroute", exec),
    runVersion("opencode", exec),
    runVersion("codex", exec),
  ]);
  return {
    omniroute: { ...omniroute, supportsChatGptProvider: omniroute.installed ? omniRouteSupportsChatGptProvider(omniroute.version) : false },
    opencode,
    codex,
  };
}

/**
 * Infer which OpenAI providers appear in an OmniRoute /v1/models payload.
 * OmniRoute model entries may carry owned_by and/or a provider-prefixed id.
 */
export function detectProvidersFromModels(payload) {
  const models = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.models) ? payload.models : [];
  const ids = models.map((m) => String(m?.id ?? "")).filter(Boolean);
  const owners = models.map((m) => String(m?.owned_by ?? "").toLowerCase());
  const has = (name) => ids.some((id) => id === name || id.startsWith(`${name}/`)) || owners.includes(name);
  const providers = {
    chatgpt: has("chatgpt"),
    codex: has("codex") || has("cx"),
    chatgptWeb: has("chatgpt-web"),
    modelCount: ids.length,
    sampleModels: ids.slice(0, 10),
  };
  providers.warnings = [];
  if (providers.codex && !providers.chatgpt) {
    providers.warnings.push(
      "Only the Codex provider was detected. If Codex login asks for phone verification, add the separate 'Sign in with ChatGPT' (chatgpt) provider in OmniRoute instead of reusing the Codex connection."
    );
  }
  if (!providers.chatgpt && !providers.codex && ids.length > 0) {
    providers.warnings.push("No ChatGPT or Codex models were detected in the model list. Connect a provider in the OmniRoute dashboard first.");
  }
  return providers;
}

/** Classify an authorize URL / provider label the user pasted (no secrets echoed). */
export function classifyAuthFlow(input) {
  const text = String(input ?? "").toLowerCase();
  if (text.includes("/api/accounts/authorize") || text.includes("dynamic_agent_client") || text.includes("chatgpt.tokens.use.direct")) {
    return { flow: "chatgpt", label: "Direct ChatGPT OAuth (Sign in with ChatGPT / Dynamic Agent OAuth)" };
  }
  if (text.includes("/oauth/authorize") || text.includes("codex_cli_simplified_flow") || text.includes("originator=codex")) {
    return { flow: "codex", label: "Codex CLI OAuth" };
  }
  if (text.trim() === "chatgpt") return { flow: "chatgpt", label: "Direct ChatGPT OAuth (Sign in with ChatGPT)" };
  if (text.trim() === "codex" || text.trim() === "cx") return { flow: "codex", label: "Codex CLI OAuth" };
  return { flow: "unknown", label: "Unknown authentication flow" };
}
