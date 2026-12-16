import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);

test("CLI help, explain, classify and open --print work offline", async () => {
  const help = await run("node", ["src/cli.mjs", "--help"]);
  assert.match(help.stdout.replace(/\s+/g, " "), /not a way to bypass mandatory phone verification/);
  const explain = await run("node", ["src/cli.mjs", "explain"]);
  assert.ok(explain.stdout.includes("/api/accounts/authorize"));
  assert.ok(explain.stdout.includes("/oauth/authorize"));
  const classify = await run("node", ["src/cli.mjs", "classify", "chatgpt"]);
  assert.ok(classify.stdout.startsWith("chatgpt:"));
  const open = await run("node", ["src/cli.mjs", "open"]);
  assert.ok(open.stdout.includes("/dashboard/providers/chatgpt/connect"));
});

test("setup command prints an agent-ready setup plan offline", async () => {
  const setup = await run("node", ["src/cli.mjs", "setup", "--base-url", "http://127.0.0.1:9"]);
  assert.match(setup.stdout, /SETUP PLAN/);
  assert.match(setup.stdout, /Sign in with ChatGPT/);
  assert.match(setup.stdout, /test-model/);
});
