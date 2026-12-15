import test from "node:test";
import assert from "node:assert/strict";
import { compareVersions, omniRouteSupportsChatGptProvider, detectProvidersFromModels, classifyAuthFlow } from "../src/provider-detector.mjs";

test("version comparison gates the chatgpt provider at OmniRoute 3.8.54", () => {
  assert.equal(compareVersions("3.8.54", "3.8.54"), 0);
  assert.equal(omniRouteSupportsChatGptProvider("3.8.53"), false);
  assert.equal(omniRouteSupportsChatGptProvider("3.8.55"), true);
  assert.equal(omniRouteSupportsChatGptProvider("unknown"), null);
});

test("detects chatgpt vs codex models and warns on codex-only", () => {
  const both = detectProvidersFromModels({ data: [{ id: "chatgpt/gpt-x" }, { id: "codex/gpt-y" }] });
  assert.equal(both.chatgpt, true);
  assert.equal(both.codex, true);
  const codexOnly = detectProvidersFromModels({ data: [{ id: "cx/gpt-y", owned_by: "codex" }] });
  assert.equal(codexOnly.chatgpt, false);
  assert.ok(codexOnly.warnings[0].includes("Sign in with ChatGPT"));
});

test("classifies authorize URLs without echoing secrets", () => {
  assert.equal(classifyAuthFlow("https://auth.openai.com/api/accounts/authorize?client_id=dynamic_agent_client").flow, "chatgpt");
  assert.equal(classifyAuthFlow("https://auth.openai.com/oauth/authorize?codex_cli_simplified_flow=true").flow, "codex");
  assert.equal(classifyAuthFlow("chatgpt").flow, "chatgpt");
  assert.equal(classifyAuthFlow("something else").flow, "unknown");
});
