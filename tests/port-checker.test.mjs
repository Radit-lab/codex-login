import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { checkCallbackPort } from "../src/port-checker.mjs";

test("reports a free port as free and an occupied port as in-use", async () => {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const occupied = await checkCallbackPort(port);
  assert.equal(occupied.free, false);
  await new Promise((resolve) => server.close(resolve));
  const free = await checkCallbackPort(port);
  assert.equal(free.free, true);
});
