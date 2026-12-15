import { redactString } from "./redact.mjs";

export function classifyAuthError(status, bodyText = "") {
  const body = String(bodyText).toLowerCase();
  if (body.includes("phone") && (body.includes("verif") || body.includes("required"))) {
    return { code: "verification_required", message: "OpenAI is asking for phone verification on this flow. This project does not bypass mandatory verification; complete it if required, or use an eligible account/flow where OpenAI does not require it." };
  }
  if (status === 401 || body.includes("expired") || body.includes("invalid_grant") || body.includes("refresh")) {
    return { code: "expired_or_invalid", message: "Authentication is expired or invalid. Sign in again through the provider page; do not paste tokens into issues or logs." };
  }
  if (status === 403 || body.includes("scope") || body.includes("not authorized") || body.includes("plan")) {
    return { code: "not_authorized", message: "The account or granted scopes are not authorized for this use. Reconnect and allow the requested ChatGPT plan-usage scope, and check plan eligibility." };
  }
  if (status === 429 || body.includes("rate limit") || body.includes("quota")) {
    return { code: "rate_limited", message: "Rate limit or plan quota reached. Wait for the limit window to reset; switching providers does not create extra quota." };
  }
  if (status >= 500) return { code: "upstream_error", message: `Upstream/server error (HTTP ${status}). Retry later and check the OmniRoute server logs.` };
  return { code: "request_failed", message: `Request failed (HTTP ${status}).` };
}

function headers(apiKey) {
  return { Accept: "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) };
}

export async function fetchModels(baseUrl, { apiKey, fetchImpl = fetch, timeoutMs = 8000 } = {}) {
  const url = `${baseUrl.replace(/\/$/, "")}/v1/models`;
  try {
    const response = await fetchImpl(url, { headers: headers(apiKey), signal: AbortSignal.timeout(timeoutMs) });
    const text = await response.text();
    let payload = null;
    try { payload = JSON.parse(text); } catch { /* non-JSON body */ }
    return {
      reachable: true,
      ok: response.ok,
      status: response.status,
      payload,
      error: response.ok ? null : classifyAuthError(response.status, redactString(text).slice(0, 500)),
    };
  } catch (error) {
    return { reachable: false, ok: false, status: null, payload: null, error: { code: "unreachable", message: `Could not reach OmniRoute at ${baseUrl}. Is it running? (${redactString(error.message)})` } };
  }
}

/**
 * Real model connectivity test: sends one tiny chat completion through
 * OmniRoute. A provider "connected" badge alone is not treated as proof.
 */
export async function testModel(baseUrl, model, { apiKey, fetchImpl = fetch, timeoutMs = 60000 } = {}) {
  if (!model) return { ok: false, status: null, error: { code: "missing_model", message: "Pass --model <id> (see `doctor` output / GET /v1/models)." } };
  const url = `${baseUrl.replace(/\/$/, "")}/v1/chat/completions`;
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { ...headers(apiKey), "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: [{ role: "user", content: "Reply with exactly: OK" }], max_tokens: 16, temperature: 0 }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await response.text();
    let payload = null;
    try { payload = JSON.parse(text); } catch { /* ignore */ }
    if (!response.ok) {
      return { ok: false, status: response.status, model, error: classifyAuthError(response.status, redactString(text).slice(0, 500)) };
    }
    const content = payload?.choices?.[0]?.message?.content ?? payload?.output_text ?? "";
    return {
      ok: typeof content === "string" && content.trim().length > 0,
      status: response.status,
      model,
      replyPreview: redactString(String(content)).slice(0, 80),
      error: content ? null : { code: "empty_reply", message: "Model endpoint returned HTTP 200 but no reply text." },
    };
  } catch (error) {
    return { ok: false, status: null, model, error: { code: "unreachable", message: redactString(error.message) } };
  }
}
