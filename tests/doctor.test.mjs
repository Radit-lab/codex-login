import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { runDoctor, formatDoctor, chatGptConnectUrl } from "../src/doctor.mjs";

test("doctor reports server, providers and a sanitized recommendation", async () => {
  const server = http.createServer((req, res) => {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ data: [{ id: "chatgpt/gpt-x", owned_by: "chatgpt" }] }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const report = await runDoctor({ baseUrl: base, callbackPort: 0, skipTools: true });
    assert.equal(report.server.reachable, true);
    assert.equal(report.providers.chatgpt, true);
    assert.equal(report.connectUrl, `${base}/dashboard/providers/chatgpt/connect`);
    assert.ok(formatDoctor(report).includes("Sign in with ChatGPT"));
    assert.ok(!JSON.stringify(report).includes("Bearer "));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("connect URL targets the chatgpt provider page", () => {
  assert.equal(chatGptConnectUrl("http://127.0.0.1:20128/"), "http://127.0.0.1:20128/dashboard/providers/chatgpt/connect");
});
