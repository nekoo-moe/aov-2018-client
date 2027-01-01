import assert from "node:assert/strict";
import { createHash, scryptSync } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createConnection, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { AovHost } from "./server.js";
import { Message } from "./protocol.js";
import { ALL_HEROES, ALL_SKINS } from "./catalog.js";
import { AccountStore } from "./store.js";

interface Packet { type: number; payload: Buffer }
interface Waiting {
  type: number;
  predicate: (packet: Packet) => boolean;
  resolve: (packet: Packet) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}
type ObjectData = Record<string, unknown>;

// The test client builds framing independently of the host encoder.
function packet(type: number, data: unknown = Buffer.alloc(0)): Buffer {
  const body = Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data));
  const header = Buffer.alloc(5);
  header.writeInt32LE(body.length, 0);
  header[4] = type;
  return Buffer.concat([header, body]);
}

function object(value: Packet): ObjectData {
  return JSON.parse(value.payload.toString()) as ObjectData;
}

class Client {
  private pending: Buffer = Buffer.alloc(0);
  private packets: Packet[] = [];
  private waiting: Waiting[] = [];

  constructor(readonly socket: Socket) {
    socket.on("data", (chunk: Buffer) => {
      this.pending = Buffer.concat([this.pending, chunk]);
      while (this.pending.length >= 5) {
        const length = this.pending.readInt32LE(0);
        assert.ok(length >= 0 && length <= 1_048_576);
        if (this.pending.length < length + 5) return;
        const item = { type: this.pending[4]!, payload: Buffer.from(this.pending.subarray(5, 5 + length)) };
        this.pending = this.pending.subarray(5 + length);
        const index = this.waiting.findIndex(waiter => waiter.type === item.type && waiter.predicate(item));
        if (index >= 0) {
          const waiter = this.waiting.splice(index, 1)[0]!;
          clearTimeout(waiter.timer);
          waiter.resolve(item);
        } else {
          this.packets.push(item);
        }
      }
    });
    socket.on("error", () => {});
    socket.on("close", () => {
      for (const waiter of this.waiting.splice(0)) {
        clearTimeout(waiter.timer);
        waiter.reject(new Error(`Socket closed waiting for message ${waiter.type}`));
      }
    });
  }

  send(type: number, data: unknown = Buffer.alloc(0)): void {
    this.socket.write(packet(type, data));
  }

  take(type: number, predicate: (packet: Packet) => boolean = () => true): Promise<Packet> {
    const index = this.packets.findIndex(item => item.type === type && predicate(item));
    if (index >= 0) return Promise.resolve(this.packets.splice(index, 1)[0]!);
    return new Promise((resolve, reject) => {
      const waiter: Waiting = {
        type, predicate, resolve, reject,
        timer: setTimeout(() => {
          this.waiting = this.waiting.filter(candidate => candidate !== waiter);
          reject(new Error(`Timed out waiting for message ${type}`));
        }, 3000),
      };
      this.waiting.push(waiter);
    });
  }

  async json(type: number, predicate: (data: ObjectData) => boolean = () => true): Promise<ObjectData> {
    return object(await this.take(type, item => predicate(object(item))));
  }

  async register(username: string): Promise<ObjectData> {
    this.send(5, { username, password: "test-password", display_name: username });
    return this.json(7);
  }

  async ping(): Promise<void> {
    const value = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]);
    this.send(3, value);
    assert.deepEqual((await this.take(4)).payload, value);
  }
}

async function fixture(
  context: TestContext,
  overrides: Partial<ConstructorParameters<typeof AovHost>[0]> = {},
  initialize?: (database: string) => void,
) {
  const directory = await mkdtemp(join(tmpdir(), "aov-host-"));
  const database = join(directory, "test.sqlite3");
  const clients: Client[] = [];
  let host: AovHost | undefined;
  context.after(async () => {
    for (const client of clients) client.socket.destroy();
    await host?.stop();
    await rm(directory, { recursive: true, force: true });
  });
  initialize?.(database);
  host = new AovHost({ database, log: () => {}, ...overrides });
  const port = await host.start("127.0.0.1", 0);
  const connect = async (): Promise<Client> => {
    const socket = createConnection({ host: "127.0.0.1", port });
    const client = new Client(socket);
    clients.push(client);
    await once(socket, "connect");
    return client;
  };
  return { host, connect, database };
}

function assertDefaultAccount(profile: ObjectData): void {
  for (const [field, expected] of Object.entries({
    level: 1, pvp_level: 1, talent_unlock_level: 19, exp: 0, pvp_exp: 0, gold: 0, diamond: 0, dian_quan: 0,
    owned_heroes: [...ALL_HEROES], owned_skins: [...ALL_SKINS], head_img: 0, head_icon_id: 1, avatar_url: "",
    rank_grade: 1, rank_star: 0, rank_max_grade: 1, wins: 0, stats_b64: "", symbol_data: "",
  })) {
    assert.deepEqual(profile[field], expected, field);
  }
}

test("message IDs agree with captured APK constants", async () => {
  const source = await readFile(new URL("../fixtures/vps-message-ids.json", import.meta.url), "utf8");
  const ids = Object.values(JSON.parse(source) as Record<string, number>);
  assert.equal(ids.length, 52);
  const serverIds = Object.values(Message).filter(value => typeof value === "number");
  assert.deepEqual(new Set(serverIds), new Set(ids));
});

test("new registered and guest accounts start with full heroes, skins and talents", async context => {
  const { connect } = await fixture(context);
  const registered = await connect();
  const profile = await registered.register("new_account");
  assertDefaultAccount(profile);
  assert.equal(profile.uid, 10001);
  assert.equal(profile.obj_id, profile.uid);
  assert.equal(profile.username, "new_account");
  assert.equal(profile.name, "new_account");
  const guest = await connect();
  guest.send(Message.Hello, { name: "New guest" });
  const welcome = await guest.json(Message.Welcome);
  assertDefaultAccount(welcome);
  assert.equal(welcome.name, "New guest");
  assert.equal(welcome.username, "");
  registered.send(Message.HistoryRequest);
  assert.deepEqual((await registered.json(Message.HistoryResponse)).records, []);
});

test("existing accounts gain all talents while preserving saved progression across restart", async context => {
  const password = "talent-upgrade-password";
  const salt = Buffer.alloc(16, 7);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const { host, connect, database } = await fixture(context, {}, path => {
    const store = new AccountStore(path);
    store.register("talent_upgrade", "Existing player", salt, hash);
    store.close();
    const previous = new DatabaseSync(path);
    try {
      const columns = previous.prepare("PRAGMA table_info(accounts)").all();
      if (columns.some(column => column.name === "talent_unlock_level")) {
        previous.exec("ALTER TABLE accounts DROP COLUMN talent_unlock_level");
      }
      previous.exec("UPDATE accounts SET level=4,pvp_level=3,gold=250,diamond=3,dian_quan=5,wins=2");
    } finally {
      previous.close();
    }
  });
  const client = await connect();
  client.send(Message.AuthLogin, { username: "talent_upgrade", password });
  const profile = await client.json(Message.AuthOk);
  for (const [field, expected] of Object.entries({
    talent_unlock_level: 19, level: 4, pvp_level: 3, gold: 250, diamond: 3, dian_quan: 5, wins: 2,
    owned_heroes: [...ALL_HEROES], owned_skins: [...ALL_SKINS],
  })) {
    assert.deepEqual(profile[field], expected, field);
  }
  await host.stop();
  const persisted = new DatabaseSync(database);
  persisted.prepare("UPDATE accounts SET talent_unlock_level=0").run();
  persisted.close();
  const restarted = new AccountStore(database);
  try {
    assert.equal(restarted.byUsername("talent_upgrade")!.profile.talent_unlock_level, 0);
  } finally {
    restarted.close();
  }
});

test("legacy account migration resets progression once and preserves login, identity and friends", async context => {
  const schema = await readFile(new URL("../fixtures/legacy-accounts.sql", import.meta.url), "utf8");
  const uid = 4242;
  const friendUid = 4243;
  const username = "legacy_player";
  const name = "Tên tài khoản cũ";
  const password = "legacy-test-password";
  const token = "legacy-session-token";
  const salt = Buffer.from("00112233445566778899aabbccddeeff", "hex");
  const passwordHash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const tokenHash = createHash("sha256").update(token).digest();
  const oldRecord = Buffer.from("legacy match").toString("base64");
  const oldStats = Buffer.from("legacy full progression").toString("base64");
  const { host, connect, database } = await fixture(context, {}, path => {
    const legacy = new DatabaseSync(path);
    try {
      legacy.exec(schema);
      const insert = legacy.prepare(
        "INSERT INTO accounts(uid,username,salt,password_hash,token_hash,name,head_img,head_icon_id," +
        "avatar_url,rank_grade,rank_star,rank_max_grade,wins,stats_b64,symbol_data) " +
        "VALUES(?,?,?,?,?,?,9,7,'legacy-avatar',8,12,9,250,?,?)",
      );
      insert.run(uid, username, salt, passwordHash, tokenHash, name, oldStats, '{"pages":[{"symbols":[1,2,3]}]}');
      insert.run(friendUid, "legacy_friend", salt, passwordHash, null, "Bạn cũ", oldStats, '{"pages":[1]}');
      legacy.prepare("INSERT INTO history(uid,record_b64) VALUES(?,?)").run(uid, oldRecord);
      legacy.prepare("INSERT INTO history(uid,record_b64) VALUES(?,?)").run(friendUid, oldRecord);
      legacy.exec("INSERT INTO friends(uid,other_uid,accepted) VALUES(4242,4243,1),(4243,4242,1)");
      assert.equal(legacy.prepare("SELECT level FROM accounts WHERE uid=?").get(uid)!.level, 30);
    } finally {
      legacy.close();
    }
  });
  const client = await connect();
  client.send(Message.AuthLogin, { username, token });
  const migrated = await client.json(Message.AuthOk);
  assertDefaultAccount(migrated);
  assert.equal(migrated.uid, uid);
  assert.equal(migrated.obj_id, uid);
  assert.equal(migrated.username, username);
  assert.equal(migrated.name, name);
  client.send(Message.FriendListRequest);
  const friends = (await client.json(Message.FriendListResponse)).friends as ObjectData[];
  assert.equal(friends.length, 1);
  assert.equal(friends[0]!.uid, friendUid);
  assert.equal(friends[0]!.name, "Bạn cũ");
  assert.equal(friends[0]!.level, 1);
  assert.equal(friends[0]!.rank_grade, 1);
  assert.equal(friends[0]!.rank_star, 0);
  assert.equal(friends[0]!.wins, 0);
  client.send(Message.HistoryRequest);
  assert.deepEqual((await client.json(Message.HistoryResponse)).records, []);
  client.send(Message.HistoryRequest, { uid: friendUid });
  assert.deepEqual((await client.json(Message.HistoryResponse)).records, []);
  const newcomer = await connect();
  assertDefaultAccount(await newcomer.register("after_migration"));

  const record = Buffer.from("new match after reset").toString("base64");
  const stats = Buffer.from("new stats after reset").toString("base64");
  const symbols = { pages: [{ id: 1, symbols: [10] }] };
  client.send(Message.HistorySave, { record_b64: record, stats_b64: stats });
  client.send(Message.SymbolSync, symbols);
  await client.ping();
  await host.stop();
  const persisted = new DatabaseSync(database);
  try {
    const credentials = persisted.prepare("SELECT salt,password_hash FROM accounts WHERE uid=?").get(uid)!;
    assert.deepEqual(Buffer.from(credentials.salt as Uint8Array), salt);
    assert.deepEqual(Buffer.from(credentials.password_hash as Uint8Array), passwordHash);
    persisted.prepare(
      "UPDATE accounts SET level=4,pvp_level=3,exp=120,pvp_exp=30,gold=250,diamond=3,dian_quan=5," +
      "owned_heroes='[133]',owned_skins='[13301]',rank_grade=2,rank_star=1,rank_max_grade=2,wins=3 WHERE uid=?",
    ).run(uid);
  } finally {
    persisted.close();
  }

  const restarted = new AovHost({ database, log: () => {} });
  let restored: Client | undefined;
  try {
    const port = await restarted.start("127.0.0.1", 0);
    restored = new Client(createConnection({ host: "127.0.0.1", port }));
    await once(restored.socket, "connect");
    restored.send(Message.AuthLogin, { username, password });
    const profile = await restored.json(Message.AuthOk);
    for (const [field, expected] of Object.entries({
      uid, obj_id: uid, username, name, level: 4, pvp_level: 3, exp: 120, pvp_exp: 30,
      gold: 250, diamond: 3, dian_quan: 5, owned_heroes: [133], owned_skins: [13301],
      rank_grade: 2, rank_star: 1, rank_max_grade: 2, wins: 3, stats_b64: stats,
    })) {
      assert.deepEqual(profile[field], expected, field);
    }
    assert.deepEqual(JSON.parse(String(profile.symbol_data)), symbols);
    restored.send(Message.HistoryRequest);
    assert.deepEqual((await restored.json(Message.HistoryResponse)).records, [record]);
    restored.send(Message.FriendListRequest);
    assert.deepEqual(((await restored.json(Message.FriendListResponse)).friends as ObjectData[]).map(friend => friend.uid), [friendUid]);
  } finally {
    restored?.socket.destroy();
    await restarted.stop();
  }
});

test("TCP handles fragmented and combined packets and rejects invalid lengths", async context => {
  const { connect } = await fixture(context);
  const client = await connect();
  const bytes = packet(5, { username: "fragmented", password: "test-password" });
  client.socket.write(bytes.subarray(0, 2));
  client.socket.write(bytes.subarray(2, 7));
  client.socket.write(bytes.subarray(7));
  const profile = await client.json(7);
  assert.equal(profile.uid, 10001);
  client.socket.write(Buffer.concat([packet(3, Buffer.from("one")), packet(3, Buffer.from("two"))]));
  assert.equal((await client.take(4)).payload.toString(), "one");
  assert.equal((await client.take(4)).payload.toString(), "two");
  const malformed = await connect();
  const closed = once(malformed.socket, "close");
  const invalid = Buffer.alloc(5);
  invalid.writeInt32LE(1_048_577);
  malformed.socket.write(invalid);
  await closed;
  await client.ping();
});

test("registration, rejection, password login, token login and account replacement", async context => {
  const { connect } = await fixture(context);
  const first = await connect();
  const original = await first.register("account_one");
  const duplicate = await connect();
  duplicate.send(5, { username: "ACCOUNT_ONE", password: "test-password" });
  assert.equal((await duplicate.json(8)).code, 409);
  duplicate.send(6, { username: "account_one", password: "wrong" });
  assert.equal((await duplicate.json(8)).code, 401);
  const firstClosed = once(first.socket, "close");
  duplicate.send(6, { username: "account_one", password: "test-password" });
  const secondProfile = await duplicate.json(7);
  await firstClosed;
  assert.equal(secondProfile.uid, original.uid);
  const third = await connect();
  third.send(6, { username: "account_one", token: secondProfile.token });
  const thirdProfile = await third.json(7);
  assert.equal(thirdProfile.uid, original.uid);
  assert.notEqual(thirdProfile.token, secondProfile.token);
  const stale = await connect();
  stale.send(6, { username: "account_one", token: original.token });
  assert.equal((await stale.json(8)).code, 401);
  await third.ping();
});

test("concurrent registration creates one account", async context => {
  const { connect } = await fixture(context);
  const [left, right] = await Promise.all([connect(), connect()]);
  left.send(5, { username: "same_name", password: "test-password" });
  right.send(5, { username: "same_name", password: "test-password" });
  // A third connection observes exactly one account independently of the race winner.
  await Promise.all([left.ping(), right.ping()]);
  const observer = await connect();
  await observer.register("observer");
  observer.send(43, { query: "same_name" });
  const response = await observer.json(44);
  assert.equal((response.items as unknown[]).length, 1);
});

test("room ownership, seats, bots, host transfer and malformed JSON", async context => {
  const { connect } = await fixture(context);
  const left = await connect();
  const right = await connect();
  const a = await left.register("room_owner");
  const b = await right.register("room_guest");
  left.send(16, { map_id: 1, map_type: 1, max_per_camp: 1, room_kind: "custom" });
  const created = await left.json(22);
  right.send(18, { room_id: created.room_id, camp: 2 });
  await right.json(22);
  right.send(31, { camp: 1 });
  assert.equal((await right.json(24)).code, 403);
  right.send(30, { camp: 1, pos: 0 });
  await right.json(24);
  left.send(21);
  const transferred = await right.json(22, data => data.host_uid === b.uid);
  assert.notEqual(transferred.host_uid, a.uid);
  right.send(31, { camp: 1 });
  const withBot = await right.json(22, data => (data.bots as unknown[]).length === 1);
  assert.equal((withBot.bots as ObjectData[])[0]!.obj_type, 2);
  right.send(37, { camp: 1, pos: 0 });
  await right.json(22, data => (data.bots as unknown[]).length === 0);
  right.send(17, Buffer.from("{"));
  await right.json(24);
  await right.ping();
});

test("two clients complete picking, loading, shared frame relay and settlement", async context => {
  const { connect } = await fixture(context);
  const left = await connect();
  const right = await connect();
  const a = await left.register("battle_one");
  await right.register("battle_two");
  left.send(16, { map_id: 1, map_type: 1, max_per_camp: 1 });
  const room = await left.json(22);
  right.send(18, { room_id: room.room_id, camp: 2 });
  await right.json(22);
  left.send(20);
  const [pickA, pickB] = await Promise.all([left.json(39), right.json(39)]);
  assert.deepEqual(pickA, pickB);
  left.send(19, { hero_id: 166, skin_id: 0, skill_id: 80102, ready: true });
  right.send(19, { hero_id: 133, skin_id: 0, skill_id: 80102, ready: true });
  const [loadA, loadB] = await Promise.all([left.json(32), right.json(32)]);
  assert.deepEqual(loadA, loadB);
  assert.equal(loadA.freq_ms, 66);
  for (const fighter of [...loadA.camp1 as ObjectData[], ...loadA.camp2 as ObjectData[]]) {
    for (const key of ["obj_type", "obj_id", "camp", "pos", "level", "name", "uid", "hero_id", "skin_id", "skill_id"]) {
      assert.ok(key in fighter, `Missing FillCamp field ${key}`);
    }
    assert.equal((fighter.symbols as unknown[]).length, 30);
  }
  // Queue 35 opaque commands while loading, before the first tick can run.
  const commands = Array.from({ length: 35 }, (_, index) => packet(48, Buffer.from([1, index])));
  left.socket.write(Buffer.concat(commands));
  await left.ping();
  left.send(33);
  right.send(33);
  await Promise.all([left.json(34), right.json(34)]);
  const [tickA, tickB] = await Promise.all([left.take(49), right.take(49)]);
  assert.deepEqual(tickA.payload, tickB.payload);
  assert.equal(tickA.payload.readUInt32LE(0), 1);
  assert.equal(tickA.payload[4], 30);
  assert.equal(tickA.payload[5], 1);
  assert.equal(tickA.payload.readUInt32LE(6), a.obj_id);
  assert.equal(tickA.payload.readUInt16LE(10), 1);
  assert.equal(tickA.payload[12], 0);
  const secondTick = await left.take(49);
  assert.equal(secondTick.payload[4], 5);
  assert.equal(secondTick.payload[12], 30);
  left.send(35, { result: 1, win_camp: 1, frame: 2 });
  assert.equal((await left.json(36)).result, 1);
  assert.equal((await right.json(36)).result, 2);
  left.send(41, { number_type: 9 });
  const ranking = await left.json(42);
  assert.equal((ranking.items as ObjectData[])[0]!.wins, 1);
});

test("solo custom room fills bots, preserves AI difficulty and recovers after load timeout", async context => {
  const { connect } = await fixture(context, { pickSeconds: 0.05, loadSeconds: 0.05 });
  const client = await connect();
  await client.register("solo_test");
  client.send(16, { max_per_camp: 5, ai_level: 3 });
  await client.json(22);
  client.send(20);
  const pick = await client.json(39);
  assert.equal((pick.camp1 as unknown[]).length, 5);
  assert.equal((pick.camp2 as unknown[]).length, 5);
  assert.equal(pick.ai_level, 3);
  assert.equal((await client.json(32)).ai_level, 3);
  assert.equal((await client.json(24)).code, 408);
  await client.json(36);
  client.send(16, { max_per_camp: 1 });
  await client.json(22);
});

test("match queue pairs two solo clients and honors cancellation", async context => {
  const { connect } = await fixture(context);
  const left = await connect();
  const right = await connect();
  await left.register("queue_one");
  await right.register("queue_two");
  left.send(25, { map_id: 1, map_type: 1, max_per_camp: 1 });
  left.send(26);
  await left.ping();
  right.send(25, { map_id: 1, map_type: 1, max_per_camp: 1 });
  await right.ping();
  left.send(25, { map_id: 1, map_type: 1, max_per_camp: 1 });
  const [first, second] = await Promise.all([left.json(39), right.json(39)]);
  assert.deepEqual(first, second);
  assert.equal(first.game_type, 5);
});

test("matchmaking keeps parties together when packing groups of 3, 2, 2 and 3", async context => {
  const { connect } = await fixture(context);
  const groups: { clients: Client[]; uids: number[] }[] = [];
  for (const size of [3, 2, 2, 3]) {
    const clients: Client[] = [];
    const uids: number[] = [];
    for (let index = 0; index < size; index++) {
      const client = await connect();
      client.send(1, { name: `guest_${groups.length}_${index}` });
      uids.push(Number((await client.json(2)).uid));
      clients.push(client);
    }
    const leader = clients[0]!;
    leader.send(16, { map_id: 1, map_type: 1, max_per_camp: 5, room_kind: "party" });
    const room = await leader.json(22);
    for (const client of clients.slice(1)) {
      client.send(18, { room_id: room.room_id });
      await client.json(22);
    }
    groups.push({ clients, uids });
  }
  for (const group of groups) {
    group.clients[0]!.send(25, { map_id: 1, map_type: 1, max_per_camp: 5 });
    await group.clients[0]!.ping();
  }
  const picked = await groups[0]!.clients[0]!.json(39);
  const camps = [picked.camp1 as ObjectData[], picked.camp2 as ObjectData[]];
  assert.deepEqual(camps.map(camp => camp.length), [5, 5]);
  for (const group of groups) {
    assert.ok(camps.some(camp => group.uids.every(uid => camp.some(player => player.uid === uid))));
  }
});

test("friends, chat, profile, history and symbols persist across host restart", async context => {
  const { host, connect, database } = await fixture(context);
  const left = await connect();
  const right = await connect();
  const a = await left.register("persist_one");
  const b = await right.register("persist_two");
  left.send(45, { uid: b.uid });
  await right.json(51, data => (data.requests as ObjectData[]).some(p => p.uid === a.uid));
  right.send(46, { uid: a.uid });
  await left.json(51, data => (data.friends as ObjectData[]).some(p => p.uid === b.uid));
  left.send(28, { text: "Xin chào", channel: 1 });
  assert.equal((await right.json(29)).text, "Xin chào");
  left.send(9, { name: "Tên mới", head_img: 2, head_icon_id: 3 });
  assert.equal((await left.json(38)).name, "Tên mới");
  const record = Buffer.from("opaque match record").toString("base64");
  const stats = Buffer.from("opaque stats").toString("base64");
  left.send(54, { record_b64: record, stats_b64: stats });
  left.send(54, { record_b64: record, stats_b64: stats });
  left.send(57, { pages: [{ id: 1, symbols: [10, 20] }] });
  left.send(55, { uid: a.uid });
  assert.deepEqual((await left.json(56)).records, [record]);
  await host.stop();
  const restarted = new AovHost({ database, log: () => {} });
  const port = await restarted.start("127.0.0.1", 0);
  context.after(() => restarted.stop());
  const socket = createConnection({ host: "127.0.0.1", port });
  const client = new Client(socket);
  await once(socket, "connect");
  client.send(6, { username: "persist_one", token: a.token });
  const restored = await client.json(7);
  assert.equal(restored.name, "Tên mới");
  assert.equal(restored.stats_b64, stats);
  assert.deepEqual(JSON.parse(String(restored.symbol_data)), { pages: [{ id: 1, symbols: [10, 20] }] });
  client.send(50);
  assert.ok(((await client.json(51)).friends as ObjectData[]).some(p => p.uid === b.uid));
  client.send(55, { uid: a.uid });
  assert.deepEqual((await client.json(56)).records, [record]);
  socket.destroy();
  await restarted.stop();
});
