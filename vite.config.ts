import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode, command }) => {
  const dev = command === "serve";
  const { VITE_SERVER_URL } = loadEnv(mode, process.cwd(), "VITE_");
  const url = VITE_SERVER_URL || (dev ? "http://127.0.0.1:3001" : "");
  const sources = ["'self'"];
  if (url) {
    const backend = new URL(url);
    if (!["http:", "https:", "ws:", "wss:"].includes(backend.protocol))
      throw new Error("Unsupported Heart Sync server protocol.");
    backend.protocol = backend.protocol.replace("http", "ws");
    sources.push(backend.origin);
  }
  // Only Vite development needs hot reload and injected styles.
  if (dev) sources.push("ws://127.0.0.1:5173", "ws://localhost:5173");
  return {
    root: "client",
    envDir: "..",
    base: process.env.VITE_BASE_PATH || "/",
    build: { outDir: "../dist/client", emptyOutDir: true },
    server: { port: 5173, strictPort: true },
    plugins: [
      {
        name: "heart-sync-csp",
        transformIndexHtml(html) {
          return html.replace(
            "connect-src 'self';",
            "connect-src " +
              sources.join(" ") +
              ";" +
              (dev ? " style-src 'self' 'unsafe-inline';" : ""),
          );
        },
      },
    ],
  };
});
