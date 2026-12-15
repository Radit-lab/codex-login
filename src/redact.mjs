// Secret redaction for logs and diagnostic reports. Never print raw tokens.
const PATTERNS = [
  [/\bBearer\s+[A-Za-z0-9._~+\/-]+/gi, "Bearer [REDACTED]"],
  [/\bsk-[A-Za-z0-9_-]{8,}\b/g, "sk-[REDACTED]"],
  [/\boaiapp_[A-Za-z0-9_-]+\b/g, "oaiapp_[REDACTED]"],
  [/\bapp_[A-Za-z0-9_-]{12,}\b/g, "app_[REDACTED]"],
  [/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[REDACTED_JWT]"],
  [/\b(access_token|refresh_token|id_token|authorization_code|code_verifier|client_secret|api[_-]?key|password)\b(\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,}&]+)/gi, "$1$2[REDACTED]"],
  [/([?&](?:code|token|access_token|refresh_token)=)[^&\s]+/gi, "$1[REDACTED]"],
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[REDACTED_EMAIL]"],
];

export function redactString(value) {
  let out = String(value ?? "");
  for (const [pattern, replacement] of PATTERNS) out = out.replace(pattern, replacement);
  return out;
}

const SENSITIVE_KEY = /(token|secret|password|authorization|api[_-]?key|credential|cookie|email|account[_-]?id|client[_-]?id)/i;

export function redactValue(value, key = "") {
  if (key && SENSITIVE_KEY.test(key)) return "[REDACTED]";
  if (typeof value === "string") return redactString(value);
  if (Array.isArray(value)) return value.map((item) => redactValue(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactValue(v, k)]));
  }
  return value;
}

export function sanitizeReport(report) {
  return redactValue(report);
}
