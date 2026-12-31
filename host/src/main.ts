import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { AovHost } from "./server.js";
import { startDashboard } from "./dashboard.js";
import type { Server as HttpServer } from "node:http";

const { values } = parseArgs({
  options: {
    bind: { type: "string", default: "0.0.0.0" },
    port: { type: "string", default: "6629" },
    database: { type: "string", default: fileURLToPath(new URL("../data/aov.sqlite3", import.meta.url)) },
    "tick-ms": { type: "string", default: "66" },
    "pick-seconds": { type: "string", default: "60" },
    "load-seconds": { type: "string", default: "120" },
    "dashboard-port": { type: "string", default: "6630" },
    "no-dashboard": { type: "boolean", default: false },
    help: { type: "boolean", short: "h" },
  },
});

if (values.help) {
  console.log("AOV local compatibility host");
  console.log("npm start -- --bind 0.0.0.0 --port 6629");
  console.log("Options --database PATH --tick-ms 66 --pick-seconds 60 --load-seconds 120");
  console.log("Dashboard --dashboard-port 6630 --no-dashboard");
  process.exit(0);
}

const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
const host = new AovHost({
  database: resolve(values.database), tickMs: Number(values["tick-ms"]),
  pickSeconds: Number(values["pick-seconds"]), loadSeconds: Number(values["load-seconds"]),
});

let dashboard: HttpServer | undefined;
async function shutdown(): Promise<void> {
  await new Promise<void>(resolve => {
    if (dashboard?.listening) dashboard.close(() => resolve());
    else resolve();
  });
  await host.stop();
}
process.once("SIGINT", () => void shutdown());
process.once("SIGTERM", () => void shutdown());

try {
  await host.start(values.bind, port);
  if (!values["no-dashboard"]) {
    const dashboardPort = Number(values["dashboard-port"]);
    if (!Number.isInteger(dashboardPort) || dashboardPort < 1 || dashboardPort > 65535) throw new Error("Invalid dashboard port");
    dashboard = await startDashboard(host, port, dashboardPort);
    console.log('Bảng điều khiển http://127.0.0.1:' + dashboardPort);
  }
  console.log(`Database ${resolve(values.database)}`);
  console.log(`Local test 127.0.0.1:${port}`);
  if (values.bind === "0.0.0.0") {
    for (const addresses of Object.values(networkInterfaces())) {
      for (const address of addresses ?? []) {
        if (address.family === "IPv4" && !address.internal) console.log(`Android endpoint ${address.address}:${port}`);
      }
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  await shutdown();
  process.exitCode = 1;
}
