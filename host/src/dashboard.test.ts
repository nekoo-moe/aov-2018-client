import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { request, type Server } from "node:http";
import { createConnection, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { startDashboard } from "./dashboard.js";
import { encodePacket, Message } from "./protocol.js";
import { AovHost, type HostOptions } from "./server.js";

interface Packet { type: number; payload: Buffer }
type ObjectData = Record<string, unknown>;
type DashboardStatus = ReturnType<AovHost["getStatus"]> & { addresses: string[]; tcpPort: number; uptime: number };

async function* packets(socket: Socket): AsyncGenerator<Packet> {
  let pending: Buffer = Buffer.alloc(0);
  for await (const chunk of socket) {
    pending = Buffer.concat([pending, chunk as Buffer]);
    while (pending.length >= 5) {
      const length = pending.readInt32LE(0);
      assert.ok(length >= 0 && length <= 1_048_576);
      if (pending.length < length + 5) break;
      yield { type: pending[4]!, payload: Buffer.from(pending.subarray(5, length + 5)) };
      pending = pending.subarray(length + 5);
    }
  }
}

class Client {
  private readonly incoming: AsyncGenerator<Packet>;

  constructor(readonly socket: Socket) {
    this.incoming = packets(socket);
  }

  send(type: Message, data: unknown = {}): void {
    this.socket.write(encodePacket(type, data));
  }

  async json(type: Message): Promise<ObjectData> {
    let timer: NodeJS.Timeout | undefined;
    const received = (async () => {
      let next = await this.incoming.next();
      while (!next.done) {
        if (next.value.type === type) return JSON.parse(next.value.payload.toString()) as ObjectData;
        next = await this.incoming.next();
      }
      throw new Error("Socket closed waiting for message " + type);
    })();
    try {
      return await Promise.race([received, new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("Timed out waiting for message " + type)), 3000);
      })]);
    } finally {
      clearTimeout(timer);
    }
  }
}

async function fixture(context: TestContext, overrides: Partial<HostOptions> = {}) {
  const directory = await mkdtemp(join(tmpdir(), "aov-dashboard-"));
  const host = new AovHost({ database: join(directory, "host.sqlite3"), log: () => {}, ...overrides });
  const clients: Client[] = [];
  let dashboard: Server | undefined;
  context.after(async () => {
    for (const client of clients) client.socket.destroy();
    if (dashboard) await new Promise<void>(resolve => dashboard!.close(() => resolve()));
    await host.stop();
    await rm(directory, { recursive: true, force: true });
  });
  const tcpPort = await host.start("127.0.0.1", 0);
  dashboard = await startDashboard(host, tcpPort, 0);
  const address = dashboard.address();
  assert.ok(address && typeof address !== "string");
  assert.equal(address.address, "127.0.0.1");
  const url = "http://127.0.0.1:" + address.port;
  const connect = async () => {
    const client = new Client(createConnection({ host: "127.0.0.1", port: tcpPort }));
    clients.push(client);
    await once(client.socket, "connect");
    return client;
  };
  return { url, tcpPort, connect };
}

function rawStatus(url: string, path: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const outgoing = request(url, { path }, response => {
      response.resume();
      response.once("end", () => resolve(response.statusCode!));
    });
    outgoing.once("error", reject);
    outgoing.end();
  });
}

test("PC dashboard serves the built Vietnamese UI and its assets with safe HTTP routing", async context => {
  const { url, tcpPort, connect } = await fixture(context);
  const client = await connect();
  client.send(Message.Ping);
  await client.json(Message.Pong);
  const response = await fetch(url + "/api/status");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^application\/json\b/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  const status = await response.json() as DashboardStatus;
  assert.equal(status.tcpPort, tcpPort);
  assert.equal(status.connections, 1);
  assert.equal(status.online, 0);
  assert.deepEqual(status.players, []);
  assert.deepEqual(status.rooms, []);
  assert.deepEqual(status.queues, []);
  assert.ok(Array.isArray(status.addresses));

  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-type") ?? "", /^text\/html\b/);
  const html = await page.text();
  assert.match(html, /<title>AOV · Máy chủ PC<\/title>/);
  assert.match(html, /<div id="root"><\/div>/);
  assert.equal(await (await fetch(url + "/index.html")).text(), html);
  const javascript = html.match(/src="([^"]+\.js)"/)?.[1];
  const stylesheet = html.match(/href="([^"]+\.css)"/)?.[1];
  assert.ok(javascript?.startsWith("/assets/"));
  assert.ok(stylesheet?.startsWith("/assets/"));
  for (const [path, contentType] of [
    [javascript, /^(?:text|application)\/javascript\b/],
    [stylesheet, /^text\/css\b/],
  ] as const) {
    const asset = await fetch(url + path + "?v=regression");
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get("content-type") ?? "", contentType);
    assert.equal(asset.headers.get("x-content-type-options"), "nosniff");
    assert.ok((await asset.text()).length > 0);
  }
  assert.equal((await fetch(url + "/api/status?v=regression")).status, 200);
  for (const path of ["/", "/api/status", javascript]) {
    const rejected = await fetch(url + path, { method: "POST" });
    assert.equal(rejected.status, 405);
    assert.equal(rejected.headers.get("allow"), "GET");
  }
  assert.equal((await fetch(url, { method: "HEAD" })).status, 405);
  for (const path of ["/missing", "/assets/missing.js", "/src/server.ts"]) {
    assert.equal((await fetch(url + path)).status, 404);
  }
  for (const path of ["/assets/../../package.json", "/assets/%2e%2e/%2e%2e/package.json",
    "/assets/%5c..%5cpackage.json", "/%ZZ", "/api/status?x=%ZZ"]) {
    assert.equal(await rawStatus(url, path), 400, path);
  }
});

test("dashboard reports detailed live players, rooms and queues without account secrets", async context => {
  const { url, connect } = await fixture(context, { tickMs: 80, pickSeconds: 45, loadSeconds: 75 });
  const connectedAfter = Date.now();
  const owner = await connect();
  const username = "dashboard_account";
  const password = "dashboard-test-password";
  const name = "Người thử nghiệm";
  owner.send(Message.AuthRegister, { username, password, display_name: name });
  const profile = await owner.json(Message.AuthOk);
  assert.equal(typeof profile.token, "string");
  assert.ok(String(profile.token).length > 0);
  owner.send(Message.RoomCreate, { map_id: 7, map_type: 2, max_per_camp: 1, ai_level: 3 });
  const room = await owner.json(Message.RoomState);
  owner.send(Message.RoomAddBot, { camp: 2 });
  const withBot = await owner.json(Message.RoomState);
  const bot = (withBot.bots as ObjectData[])[0]!;
  owner.send(Message.RoomPick, { hero_id: 133, skin_id: 2, ready: true });
  await owner.json(Message.HeroPickNotification);
  const queued = await connect();
  queued.send(Message.Hello, { name: "Đang tìm trận" });
  const guest = await queued.json(Message.Welcome);
  queued.send(Message.MatchQueue, { map_id: 9, map_type: 3, max_per_camp: 2 });
  queued.send(Message.Ping);
  await queued.json(Message.Pong);

  const before = Date.now();
  const response = await fetch(url + "/api/status");
  const serialized = await response.text();
  const status = JSON.parse(serialized) as DashboardStatus;
  assert.equal(status.tickMs, 80);
  assert.equal(status.connections, 2);
  assert.equal(status.online, 2);
  assert.deepEqual(status.limits, { connections: 128, pickSeconds: 45, loadSeconds: 75 });
  assert.equal(status.runtime.nodeVersion, process.version);
  assert.equal(status.runtime.platform, process.platform);
  assert.equal(status.runtime.pid, process.pid);
  assert.ok(status.runtime.memoryRss > 0);
  assert.ok(status.runtime.memoryHeapUsed > 0);
  assert.ok(status.runtime.uptime >= 0);
  assert.ok(Date.parse(status.generatedAt) >= before && Date.parse(status.generatedAt) <= Date.now());
  assert.equal(status.players.length, 2);
  const player = status.players.find(candidate => candidate.uid === profile.uid)!;
  assert.ok(player);
  assert.equal(player.name, name);
  assert.equal(player.level, profile.level);
  assert.equal(player.rankGrade, profile.rank_grade);
  assert.equal(player.rankStar, profile.rank_star);
  assert.equal(player.roomId, room.room_id);
  assert.equal(player.queued, false);
  assert.equal(player.heroId, 133);
  assert.equal(player.skinId, 2);
  assert.equal(player.camp, 1);
  assert.equal(player.pos, 0);
  assert.equal(player.ready, true);
  assert.equal(player.address, "127.0.0.1");
  assert.ok(player.connectedAt >= connectedAfter && player.connectedAt <= before);
  assert.ok(player.bytesRead > 0 && player.bytesWritten > 0);
  assert.equal(status.network.bytesRead, status.players.reduce((total, item) => total + item.bytesRead, 0));
  assert.equal(status.network.bytesWritten, status.players.reduce((total, item) => total + item.bytesWritten, 0));
  const searching = status.players.find(candidate => candidate.uid === guest.uid)!;
  assert.ok(searching);
  assert.equal(searching.queued, true);
  assert.equal(searching.roomId, 0);
  assert.equal(searching.camp, null);
  assert.equal(searching.pos, null);
  assert.equal(status.rooms.length, 1);
  const details = status.rooms[0]!;
  assert.equal(details.id, room.room_id);
  assert.equal(details.hostUid, profile.uid);
  assert.equal(details.kind, "custom");
  assert.equal(details.phase, "lobby");
  assert.equal(details.mapId, 7);
  assert.equal(details.mapType, 2);
  assert.equal(details.maxPerCamp, 1);
  assert.equal(details.capacity, 2);
  assert.equal(details.aiLevel, 3);
  assert.equal(details.players, 1);
  assert.equal(details.bots, 1);
  assert.equal(details.frame, 0);
  assert.equal(details.loaded, 0);
  assert.equal(details.pendingCommands, 0);
  assert.equal(details.members.length, 2);
  assert.deepEqual(details.members.find(member => member.uid === profile.uid), {
    uid: profile.uid, name, camp: 1, pos: 0, heroId: 133, skinId: 2,
    isBot: false, ready: true, loaded: false, online: true,
  });
  assert.deepEqual(details.members.find(member => member.uid === bot.uid), {
    uid: bot.uid, name: bot.name, camp: 2, pos: 0, heroId: bot.hero_id, skinId: bot.skin_id,
    isBot: true, ready: true, loaded: false, online: false,
  });
  assert.deepEqual(status.queues, [{
    key: "9:3:2", groups: 1, players: 1, mapId: 9, mapType: 3, maxPerCamp: 2,
    members: [{ uid: guest.uid, name: "Đang tìm trận", groupIndex: 0 }],
  }]);
  assert.doesNotMatch(serialized, /"(?:password(?:_?hash)?|token(?:_?hash)?|salt|username)"\s*:/i);
  for (const secret of [username, password, String(profile.token)]) assert.ok(!serialized.includes(secret));

  owner.send(Message.RoomStart);
  await owner.json(Message.MatchPick);
  owner.send(Message.RoomPick, { hero_id: 133, skin_id: 2, ready: true });
  await owner.json(Message.MatchLoad);
  owner.send(Message.FrameCommand, Buffer.from([1, 9]));
  owner.send(Message.Ping);
  await owner.json(Message.Pong);
  const loading = await (await fetch(url + "/api/status")).json() as DashboardStatus;
  assert.equal(loading.rooms[0]!.phase, "load");
  assert.equal(loading.rooms[0]!.pendingCommands, 1);
  owner.send(Message.LoadDone);
  await owner.json(Message.MatchFight);
  const fighting = await (await fetch(url + "/api/status")).json() as DashboardStatus;
  assert.equal(fighting.rooms[0]!.phase, "fight");
  assert.equal(fighting.rooms[0]!.loaded, 1);
  assert.equal(fighting.rooms[0]!.members.find(member => member.uid === profile.uid)!.loaded, true);
});
