import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { readFile, realpath } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { AovHost } from "./server.js";

const contentTypes: Record<string, string> = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".eot": "application/vnd.ms-fontobject",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp4": "video/mp4",
  ".otf": "font/otf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function errorResponse(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(message + "\n");
}

export async function startDashboard(host: AovHost, tcpPort: number, port: number): Promise<Server> {
  const directory = await realpath(new URL("../dashboard-dist/", import.meta.url));
  const html = await readFile(join(directory, "index.html"));
  const started = Date.now();

  async function handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      errorResponse(response, 405, "Method Not Allowed");
      return;
    }

    let pathname: string;
    try {
      const target = request.url ?? "/";
      if (!target.startsWith("/") || target.startsWith("//") || /[\u0000-\u0020\u007f#]/.test(target)) {
        throw new Error("Invalid request target");
      }
      // Decode the original path before URL normalization can remove dot segments.
      decodeURIComponent(target);
      pathname = decodeURIComponent(target.split("?", 1)[0]!);
      if (/[\\:\u0000]/.test(pathname) || pathname.split("/").some(segment => segment === "." || segment === "..")) {
        throw new Error("Invalid request path");
      }
    } catch {
      errorResponse(response, 400, "Bad Request");
      return;
    }

    if (pathname === "/api/status") {
      const addresses = Object.values(networkInterfaces()).flatMap(entries =>
        (entries ?? []).filter(entry => entry.family === "IPv4" && !entry.internal).map(entry => entry.address));
      const status = JSON.stringify({
        ...host.getStatus(), addresses, tcpPort, uptime: Math.floor((Date.now() - started) / 1000),
      });
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }).end(status);
      return;
    }
    if (pathname === "/" || pathname === "/index.html") {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(html);
      return;
    }

    try {
      const file = await realpath(resolve(directory, "." + pathname));
      const relativePath = relative(directory, file);
      if (relativePath === ".." || relativePath.startsWith(".." + sep) || isAbsolute(relativePath)) {
        errorResponse(response, 404, "Not Found");
        return;
      }
      const data = await readFile(file);
      response.writeHead(200, {
        "Content-Type": contentTypes[extname(file).toLowerCase()] ?? "application/octet-stream",
      }).end(data);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "ENOTDIR" || code === "EISDIR") {
        errorResponse(response, 404, "Not Found");
        return;
      }
      throw error;
    }
  }

  const server = createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.on("error", () => response.destroy());
    void handleRequest(request, response).catch(() => {
      if (response.destroyed) return;
      if (response.headersSent) response.destroy();
      else errorResponse(response, 500, "Internal Server Error");
    });
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => { server.off("error", reject); resolve(); });
  });
  return server;
}
