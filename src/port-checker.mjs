import net from "node:net";

/** Resolve true if a TCP port can be bound on host (i.e. it is free). */
export function isPortFree(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.listen(port, host, () => server.close(() => resolve(true)));
  });
}

export async function checkCallbackPort(port = 1455, host = "127.0.0.1") {
  const free = await isPortFree(port, host);
  return {
    port,
    host,
    free,
    status: free ? "free" : "in-use",
    message: free
      ? `Callback port ${port} is available on ${host}.`
      : `Callback port ${port} is already in use on ${host}. Another sign-in flow or app may be holding it; close it or retry after it finishes.`,
  };
}
