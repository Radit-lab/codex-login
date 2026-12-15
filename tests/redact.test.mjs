import test from "node:test";
import assert from "node:assert/strict";
import { redactString, sanitizeReport } from "../src/redact.mjs";

test("redacts bearer tokens, api keys, client ids, JWTs and emails", () => {
  const input = "Bearer abc.def.ghi sk-1234567890abcdef oaiapp_secret123 user@example.com eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.signature";
  const out = redactString(input);
  assert.ok(!out.includes("abc.def.ghi"));
  assert.ok(!out.includes("1234567890abcdef"));
  assert.ok(!out.includes("secret123"));
  assert.ok(!out.includes("user@example.com"));
  assert.ok(!out.includes("eyJhbGci"));
});

test("sanitizeReport redacts sensitive keys recursively", () => {
  const out = sanitizeReport({ refresh_token: "r1", nested: { apiKey: "k1", ok: "visible" } });
  assert.equal(out.refresh_token, "[REDACTED]");
  assert.equal(out.nested.apiKey, "[REDACTED]");
  assert.equal(out.nested.ok, "visible");
});
