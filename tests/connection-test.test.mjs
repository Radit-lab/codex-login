import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { fetchModels, testModel, classifyAuthError } from "../src/connection-test.mjs";

async function withServer(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try { return await fn(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test("fetchModels parses a model list", async () => {
  await withServer((req, res) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ data: [{ id: "chatgpt/gpt-x" }] })); },
    async (base) => {
      const result = await fetchModels(base);
      assert.equal(result.ok, true);
      assert.equal(result.payload.data[0].id, "chatgpt/gpt-x");
    });
});

test("testModel verifies a real reply and classifies auth failures", async () => {
  await withServer((req, res) => {
    res.setHeader("content-type", "application/json");
    if (req.headers.authorization === "Bearer good-key") res.end(JSON.stringify({ choices: [{ message: { content: "OK" } }] }));
    else { res.statusCode = 401; res.end(JSON.stringify({ error: "token expired" })); }
  }, async (base) => {
    const ok = await testModel(base, "chatgpt/gpt-x", { apiKey: "good-key" });
    assert.equal(ok.ok, true);
    assert.equal(ok.replyPreview, "OK");
    const bad = await testModel(base, "chatgpt/gpt-x", { apiKey: "bad-key" });
    assert.equal(bad.ok, false);
    assert.equal(bad.error.code, "expired_or_invalid");
  });
});

test("classifyAuthError covers verification, scope and quota states", () => {
  assert.equal(classifyAuthError(403, "phone verification required").code, "verification_required");
  assert.equal(classifyAuthError(403, "scope not authorized").code, "not_authorized");
  assert.equal(classifyAuthError(429, "quota").code, "rate_limited");
  assert.equal(classifyAuthError(503, "").code, "upstream_error");
});

test("unreachable server is reported, not faked", async () => {
  const result = await fetchModels("http://127.0.0.1:9", { timeoutMs: 1000 });
  assert.equal(result.reachable, false);
  assert.equal(result.error.code, "unreachable");
});
