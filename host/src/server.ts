import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { createServer, type Server, type Socket } from "node:net";
import {
  base64Field, encodePacket, MAX_BOOT_COMMANDS, MAX_PAYLOAD, Message,
  numberField, QUICK_HEROES, readObject, RequestError, stringField, type JsonObject,
} from "./protocol.js";
import { AccountStore, defaultProfile, type Profile } from "./store.js";

interface Selection {
  hero_id: number;
  skin_id: number;
  skill_id: number;
  symbol_page: number;
  symbols: number[];
  ready: boolean;
}

interface Fighter extends Profile, Selection {
  camp: number;
  pos: number;
  obj_type: number;
}

interface RoomSpec {
  map_id: number;
  map_type: number;
  max_per_camp: number;
}

interface QueueGroup {
  key: string;
  members: Peer[];
}

interface Room extends RoomSpec {
  aiLevel?: number;
  id: number;
  hostUid: number;
  kind: "custom" | "party" | "match";
  phase: "lobby" | "pick" | "load" | "fight" | "finished";
  players: Map<number, Fighter>;
  bots: Fighter[];
  loaded: Set<number>;
  commands: Buffer[];
  hashes: Map<number, Map<number, bigint>>;
  timer?: NodeJS.Timeout;
  frame: number;
}

export interface HostOptions {
  database: string;
  tickMs?: number;
  pickSeconds?: number;
  loadSeconds?: number;
  log?: (message: string) => void;
}

function selection(data: JsonObject): Selection {
  const symbols = data.symbols ?? [];
  if (!Array.isArray(symbols) || symbols.length > 30 ||
      symbols.some(value => typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 0xffff_ffff)) {
    throw new RequestError("Danh sach ngoc khong hop le");
  }
  const ready = data.ready ?? false;
  if (typeof ready !== "boolean") throw new RequestError("ready phai la boolean");
  return {
    hero_id: numberField(data, "hero_id", 166, 1, 1_000_000),
    skin_id: numberField(data, "skin_id", 0, 0, 65535),
    skill_id: numberField(data, "skill_id", 80102),
    symbol_page: numberField(data, "symbol_page", 0, 0, 255),
    symbols: [...symbols, ...Array<number>(30 - symbols.length).fill(0)], ready,
  };
}

function derivePassword(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (error, hash) => {
      if (error) reject(error);
      else resolve(hash);
    });
  });
}

function tokenHash(token: string): Buffer {
  return createHash("sha256").update(token).digest();
}

function sameSecret(left: Buffer, right: Buffer | null): boolean {
  return right !== null && left.length === right.length && timingSafeEqual(left, right);
}

class Peer {
  readonly connectedAt = Date.now();
  profile?: Profile;
  roomId = 0;
  queueGroup?: QueueGroup;
  selected = selection({});

  constructor(readonly socket: Socket) {}

  get uid(): number {
    return this.profile?.uid ?? 0;
  }

  send(type: Message, payload: unknown = {}): void {
    if (this.socket.destroyed || !this.socket.writable) return;
    const packet = encodePacket(type, payload);
    if (this.socket.writableLength + packet.length > MAX_PAYLOAD * 2) {
      this.socket.destroy();
      return;
    }
    // One write per packet preserves packet boundaries in the outgoing byte stream.
    this.socket.write(packet);
  }
}

export class AovHost {
  private readonly store: AccountStore;
  private readonly peers = new Set<Peer>();
  private readonly online = new Map<number, Peer>();
  private readonly rooms = new Map<number, Room>();
  private readonly queues = new Map<string, QueueGroup[]>();
  private readonly connections = new Set<Promise<void>>();
  private readonly chat: JsonObject[] = [];
  private readonly tickMs: number;
  private readonly pickSeconds: number;
  private readonly loadSeconds: number;
  private readonly logger: (message: string) => void;
  private nextRoomId = 1000;
  private nextGuestId = 0x7000_0000;
  private server?: Server;
  private stopping = false;

  constructor(options: HostOptions) {
    this.tickMs = options.tickMs ?? 66;
    this.pickSeconds = options.pickSeconds ?? 60;
    this.loadSeconds = options.loadSeconds ?? 120;
    if (!Number.isInteger(this.tickMs) || this.tickMs < 20 || this.tickMs > 1000 ||
        !Number.isFinite(this.pickSeconds) || this.pickSeconds <= 0 ||
        !Number.isFinite(this.loadSeconds) || this.loadSeconds <= 0) {
      throw new Error("Invalid tick interval or phase timeout");
    }
    this.logger = options.log ?? (message => console.log(`${new Date().toISOString()} ${message}`));
    this.store = new AccountStore(options.database);
  }

  getStatus() {
    const memory = process.memoryUsage();
    return {
      tickMs: this.tickMs,
      connections: this.peers.size,
      online: this.online.size,
      players: [...this.online.values()].map(peer => {
        const fighter = this.rooms.get(peer.roomId)?.players.get(peer.uid);
        return {
          uid: peer.uid, name: peer.profile?.name ?? "", roomId: peer.roomId,
          queued: peer.queueGroup !== undefined,
          level: peer.profile?.level ?? 0, rankGrade: peer.profile?.rank_grade ?? 0,
          rankStar: peer.profile?.rank_star ?? 0,
          heroId: fighter?.hero_id ?? peer.selected.hero_id,
          skinId: fighter?.skin_id ?? peer.selected.skin_id,
          camp: fighter?.camp ?? null, pos: fighter?.pos ?? null,
          ready: fighter?.ready ?? peer.selected.ready,
          address: peer.socket.remoteAddress ?? "", connectedAt: peer.connectedAt,
          bytesRead: peer.socket.bytesRead, bytesWritten: peer.socket.bytesWritten,
        };
      }),
      rooms: [...this.rooms.values()].map(room => ({
        id: room.id, kind: room.kind, phase: room.phase, mapId: room.map_id,
        maxPerCamp: room.max_per_camp, players: room.players.size,
        bots: room.bots.length, frame: room.frame, hostUid: room.hostUid,
        mapType: room.map_type,
        capacity: room.max_per_camp * (room.kind === "party" ? 1 : 2),
        aiLevel: room.aiLevel ?? 2, loaded: room.loaded.size, pendingCommands: room.commands.length,
        members: [...room.players.values(), ...room.bots]
          .sort((left, right) => left.camp - right.camp || left.pos - right.pos)
          .map(fighter => ({
            uid: fighter.uid, name: fighter.name, camp: fighter.camp, pos: fighter.pos,
            heroId: fighter.hero_id, skinId: fighter.skin_id, isBot: fighter.obj_type === 2,
            ready: fighter.ready, loaded: room.loaded.has(fighter.uid),
            online: this.online.get(fighter.uid)?.roomId === room.id,
          })),
      })),
      queues: [...this.queues].map(([key, groups]) => {
        const [mapId = 0, mapType = 0, maxPerCamp = 0] = key.split(":").map(Number);
        return {
          key, groups: groups.length, mapId, mapType, maxPerCamp,
          players: groups.reduce((count, group) => count + group.members.length, 0),
          members: groups.flatMap((group, groupIndex) => group.members.map(peer => ({
            uid: peer.uid, name: peer.profile?.name ?? "", groupIndex,
          }))),
        };
      }),
      network: [...this.peers].reduce((totals, peer) => ({
        bytesRead: totals.bytesRead + peer.socket.bytesRead,
        bytesWritten: totals.bytesWritten + peer.socket.bytesWritten,
      }), { bytesRead: 0, bytesWritten: 0 }),
      runtime: {
        nodeVersion: process.version, platform: process.platform, pid: process.pid,
        memoryRss: memory.rss, memoryHeapUsed: memory.heapUsed, uptime: process.uptime(),
      },
      limits: { connections: 128, pickSeconds: this.pickSeconds, loadSeconds: this.loadSeconds },
      generatedAt: new Date().toISOString(),
    };
  }

  async start(bind = "0.0.0.0", port = 6629): Promise<number> {
    if (this.server) throw new Error("Host already started");
    const server = createServer(socket => {
      if (this.stopping || this.peers.size >= 128) {
        socket.destroy();
        return;
      }
      const task = this.accept(socket).catch(error => this.logger(`Connection failure ${String(error)}`));
      this.connections.add(task);
      void task.then(() => this.connections.delete(task));
    });
    this.server = server;
    await new Promise<void>((resolve, reject) => {
      const startupError = (error: Error) => reject(error);
      server.once("error", startupError);
      server.listen(port, bind, () => {
        server.off("error", startupError);
        server.on("error", error => this.logger(`Listener error ${error.message}`));
        resolve();
      });
    });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing listener address");
    this.logger(`Listening ${bind}:${address.port}, tick=${this.tickMs}ms`);
    return address.port;
  }

  async stop(): Promise<void> {
    if (this.stopping) return;
    this.stopping = true;
    for (const room of this.rooms.values()) clearTimeout(room.timer);
    const closed = new Promise<void>(resolve => {
      if (this.server?.listening) this.server.close(() => resolve());
      else resolve();
    });
    for (const peer of this.peers) peer.socket.destroy();
    await Promise.all([...this.connections]);
    await closed;
    this.store.close();
    this.logger("Host stopped");
  }

  private async accept(socket: Socket): Promise<void> {
    const peer = new Peer(socket);
    this.peers.add(peer);
    socket.setNoDelay(true);
    socket.setTimeout(30_000, () => socket.destroy());
    this.logger(`Connected ${socket.remoteAddress}:${socket.remotePort}`);
    let pending: Buffer = Buffer.alloc(0);
    try {
      for await (const value of socket) {
        const chunk = value as Buffer;
        pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
        while (pending.length >= 5) {
          const length = pending.readInt32LE(0);
          if (length < 0 || length > MAX_PAYLOAD) throw new RequestError("Invalid packet length");
          if (pending.length < 5 + length) break;
          const type = pending.readUInt8(4);
          const payload = pending.subarray(5, 5 + length);
          pending = pending.subarray(5 + length);
          try {
            await this.dispatch(peer, type, payload);
          } catch (error) {
            if (!(error instanceof RequestError || error instanceof SyntaxError)) throw error;
            peer.send(type === Message.AuthRegister || type === Message.AuthLogin ? Message.AuthFail : Message.Error, {
              msg: error.message, code: error instanceof RequestError ? error.code : 400,
            });
          }
          if (socket.destroyed) break;
        }
      }
    } catch (error) {
      if (!socket.destroyed && !(error instanceof RequestError)) this.logger(`Socket uid=${peer.uid} ${String(error)}`);
    } finally {
      this.detach(peer);
      socket.destroy();
      this.peers.delete(peer);
      this.logger(`Disconnected uid=${peer.uid}`);
    }
  }

  private detach(peer: Peer): void {
    this.removeQueueGroup(peer);
    this.leaveRoom(peer);
    if (this.online.get(peer.uid) === peer) {
      this.online.delete(peer.uid);
      if (!this.stopping) this.presence();
    }
  }

  private async dispatch(peer: Peer, type: number, payload: Buffer): Promise<void> {
    if (type === Message.Ping) {
      peer.send(Message.Pong, payload);
      return;
    }
    if (type === Message.FrameCommand || type === Message.FrameHash) {
      this.requireLogin(peer);
      this.framePacket(peer, type, payload);
      return;
    }
    const data = readObject(payload);
    if (type === Message.Hello || type === Message.AuthRegister || type === Message.AuthLogin) {
      if (peer.uid) throw new RequestError("Ket noi da dang nhap");
      await this.authenticate(peer, type, data);
      return;
    }
    this.requireLogin(peer);
    switch (type) {
      case Message.ProfileUpdate: this.profileUpdate(peer, data); break;
      case Message.RoomCreate: this.createRoom(peer, data); break;
      case Message.RoomList: peer.send(Message.RoomListResponse, { rooms: this.roomList() }); break;
      case Message.RoomJoin: this.joinRoom(peer, data); break;
      case Message.RoomPick: this.heroPick(peer, data); break;
      case Message.RoomStart: this.beginPick(this.currentRoom(peer, "lobby", true)); break;
      case Message.RoomLeave: this.removeQueueGroup(peer); this.leaveRoom(peer); break;
      case Message.MatchQueue: this.queueMatch(peer, data); break;
      case Message.MatchCancel: this.removeQueueGroup(peer); break;
      case Message.WorldChat: this.worldChat(peer, data); break;
      case Message.RoomMove: this.moveSeat(peer, data); break;
      case Message.RoomAddBot: this.addBot(peer, data); break;
      case Message.RoomKick: this.kickSlot(peer, data); break;
      case Message.LoadDone: this.loadDone(peer); break;
      case Message.MatchFinish: this.finishMatch(peer, data); break;
      case Message.RankingRequest: this.ranking(peer, data); break;
      case Message.FriendSearch: this.friendSearch(peer, data); break;
      case Message.FriendListRequest: this.friendList(peer); break;
      case Message.FriendAdd:
      case Message.FriendAccept:
      case Message.FriendDelete: this.friendAction(peer, type, data); break;
      case Message.BattleChat: this.battleChat(peer, data); break;
      case Message.HistorySave: this.historySave(peer, data); break;
      case Message.HistoryRequest: {
        const uid = numberField(data, "uid", peer.uid) || peer.uid;
        peer.send(Message.HistoryResponse, { uid, records: this.store.history(uid) });
        break;
      }
      case Message.SymbolSync: this.symbolSync(peer, data); break;
      default: throw new RequestError(`Ma lenh chua duoc ho tro ${type}`);
    }
  }

  private requireLogin(peer: Peer): void {
    if (!peer.profile || this.online.get(peer.uid) !== peer) throw new RequestError("Can dang nhap", 401);
  }

  private async authenticate(peer: Peer, type: Message, data: JsonObject): Promise<void> {
    let token = "";
    let profile: Profile;
    if (type === Message.Hello) {
      profile = defaultProfile(++this.nextGuestId, stringField(data, "name", "Guest", 32));
    } else {
      const username = stringField(data, "username", "", 20).trim();
      if (!/^[A-Za-z0-9_.-]{3,20}$/.test(username)) throw new RequestError("Tai khoan phai tu 3-20 ky tu");
      let account = this.store.byUsername(username);
      const password = stringField(data, "password", "", 64);
      if (type === Message.AuthRegister) {
        if (account) throw new RequestError("Tai khoan da ton tai", 409);
        if (password.length < 4) throw new RequestError("Mat khau phai tu 4-64 ky tu");
        const name = stringField(data, "display_name", username, 32).trim() || username;
        const salt = randomBytes(16);
        const hash = await derivePassword(password, salt);
        // Scrypt yields to the event loop. Recheck uniqueness after it returns.
        if (this.store.byUsername(username)) throw new RequestError("Tai khoan da ton tai", 409);
        account = this.store.register(username, name, salt, hash);
      } else {
        if (!account) throw new RequestError("Tai khoan hoac mat khau khong dung", 401);
        const suppliedToken = stringField(data, "token", "", 128);
        const valid = suppliedToken
          ? sameSecret(tokenHash(suppliedToken), account.tokenHash)
          : sameSecret(await derivePassword(password, account.salt), account.passwordHash);
        if (!valid) throw new RequestError("Tai khoan hoac mat khau khong dung", 401);
        // Pick up profile changes made while the password operation was running.
        account = this.store.byUid(account.profile.uid)!;
      }
      profile = account.profile;
      token = randomBytes(32).toString("base64url");
      this.store.setToken(profile.uid, tokenHash(token));
    }
    if (peer.socket.destroyed || this.stopping) return;
    const previous = this.online.get(profile.uid);
    if (previous) {
      this.detach(previous);
      previous.socket.destroy();
    }
    peer.profile = profile;
    peer.socket.setTimeout(90_000);
    this.online.set(peer.uid, peer);
    peer.send(type === Message.Hello ? Message.Welcome : Message.AuthOk, {
      ...profile, token, online: this.online.size, rooms: this.roomList(), chat_history: this.chat,
    });
    this.logger(`Authenticated uid=${profile.uid} name=${profile.name}`);
    this.presence();
  }

  private roomList(): unknown[] {
    return [...this.rooms.values()].filter(room => room.phase === "lobby").map(room => ({
      room_id: room.id, room_name: `Room ${room.id}`, host_uid: room.hostUid,
      map_id: room.map_id, map_type: room.map_type, max_per_camp: room.max_per_camp,
      room_kind: room.kind, players: room.players.size,
    }));
  }

  private presence(): void {
    for (const peer of this.online.values()) {
      peer.send(Message.OnlineStatus, { online: this.online.size, rooms: this.roomList() });
    }
  }

  private members(room: Room): Peer[] {
    return [...room.players.keys()].map(uid => this.online.get(uid))
      .filter((peer): peer is Peer => peer !== undefined && peer.roomId === room.id);
  }

  private roomEvent(room: Room, type: Message, data: unknown): void {
    for (const peer of this.members(room)) peer.send(type, data);
  }

  private roomState(room: Room): void {
    this.roomEvent(room, Message.RoomState, {
      room_id: room.id, host_uid: room.hostUid, room_name: `Room ${room.id}`,
      map_id: room.map_id, map_type: room.map_type, max_per_camp: room.max_per_camp,
      room_kind: room.kind, players: [...room.players.values()], bots: room.bots,
    });
  }

  private currentRoom(peer: Peer, phase?: Room["phase"], owner = false): Room {
    const room = this.rooms.get(peer.roomId);
    if (!room || !room.players.has(peer.uid)) throw new RequestError("Ban chua o trong phong", 410);
    if (phase && room.phase !== phase) throw new RequestError("Trang thai phong khong phu hop");
    if (owner && room.hostUid !== peer.uid) throw new RequestError("Chi chu phong duoc thao tac", 403);
    return room;
  }

  private roomSpec(data: JsonObject): RoomSpec {
    return {
      map_id: numberField(data, "map_id", 1, 1, 1_000_000),
      map_type: numberField(data, "map_type", 1, 1, 255),
      max_per_camp: numberField(data, "max_per_camp", 5, 1, 5),
    };
  }

  private newRoom(peer: Peer, spec: RoomSpec, kind: Room["kind"]): Room {
    return {
      ...spec, id: ++this.nextRoomId, hostUid: peer.uid, kind, phase: "lobby",
      players: new Map(), bots: [], loaded: new Set(), commands: [], hashes: new Map(), frame: 0,
    };
  }

  private fighter(profile: Profile, picked: Selection, camp: number, pos: number, bot = false): Fighter {
    return { ...profile, ...picked, camp, pos, obj_type: bot ? 2 : 1, ready: bot };
  }

  private freeSlot(room: Room, requestedCamp = 0): [number, number] {
    const occupied = new Set([...room.players.values(), ...room.bots].map(p => `${p.camp}:${p.pos}`));
    const camps = room.kind === "party" ? [1] : requestedCamp ? [requestedCamp] : [1, 2];
    for (const camp of camps) {
      for (let pos = 0; pos < room.max_per_camp; pos++) {
        if (!occupied.has(`${camp}:${pos}`)) return [camp, pos];
      }
    }
    throw new RequestError("Phong da day");
  }

  private createRoom(peer: Peer, data: JsonObject): void {
    if (peer.roomId) throw new RequestError("Hay roi phong hien tai truoc");
    const kind = stringField(data, "room_kind", "custom", 10);
    if (kind !== "custom" && kind !== "party") throw new RequestError("Loai phong khong hop le");
    const room = this.newRoom(peer, this.roomSpec(data), kind);
    room.aiLevel = numberField(data, "ai_level", 2, 1, 255);
    this.removeQueueGroup(peer);
    room.players.set(peer.uid, this.fighter(peer.profile!, peer.selected, 1, 0));
    peer.roomId = room.id;
    this.rooms.set(room.id, room);
    this.roomState(room);
    this.presence();
  }

  private joinRoom(peer: Peer, data: JsonObject): void {
    const room = this.rooms.get(numberField(data, "room_id"));
    if (!room || room.phase !== "lobby") throw new RequestError("Phong khong ton tai hoac da bat dau");
    if (peer.roomId === room.id) { this.roomState(room); return; }
    if (peer.roomId) throw new RequestError("Hay roi phong hien tai truoc");
    if (this.members(room).some(member => member.queueGroup)) throw new RequestError("To doi dang tim tran");
    const [camp, pos] = this.freeSlot(room, numberField(data, "camp", 0, 0, 2));
    this.removeQueueGroup(peer);
    room.players.set(peer.uid, this.fighter(peer.profile!, peer.selected, camp, pos));
    peer.roomId = room.id;
    this.roomState(room);
    this.presence();
  }

  private leaveRoom(peer: Peer): void {
    const room = this.rooms.get(peer.roomId);
    if (!room || !room.players.has(peer.uid)) { peer.roomId = 0; return; }
    if (room.phase !== "lobby" && room.phase !== "finished") {
      if (this.stopping) {
        clearTimeout(room.timer);
        room.phase = "finished";
        this.rooms.delete(room.id);
      } else {
        this.settle(room, 3 - room.players.get(peer.uid)!.camp);
      }
      peer.roomId = 0;
      return;
    }
    peer.roomId = 0;
    room.players.delete(peer.uid);
    if (!room.players.size) this.rooms.delete(room.id);
    else {
      if (room.hostUid === peer.uid) room.hostUid = room.players.keys().next().value!;
      this.roomState(room);
    }
    if (!this.stopping) this.presence();
  }

  private moveSeat(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer, "lobby");
    if (peer.queueGroup) throw new RequestError("Hay huy tim tran truoc");
    const camp = numberField(data, "camp", 1, 1, room.kind === "party" ? 1 : 2);
    const pos = numberField(data, "pos", 0, 0, room.max_per_camp - 1);
    if ([...room.players.values(), ...room.bots].some(p => p.camp === camp && p.pos === pos && p.uid !== peer.uid)) {
      throw new RequestError("Vi tri da co nguoi");
    }
    Object.assign(room.players.get(peer.uid)!, { camp, pos });
    this.roomState(room);
  }

  private insertBot(room: Room, camp: number): void {
    const [side, pos] = this.freeSlot(room, camp);
    const uid = 100_000_000 + room.id * 10 + (side - 1) * 5 + pos;
    const profile = { ...defaultProfile(uid, `Bot_${side}_${pos + 1}`), level: 30, pvp_level: 30 };
    const picked = selection({ hero_id: QUICK_HEROES[((side - 1) * 5 + pos) % QUICK_HEROES.length]! });
    room.bots.push(this.fighter(profile, picked, side, pos, true));
  }

  private addBot(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer, "lobby", true);
    if (room.kind === "party") throw new RequestError("Hay tao phong tuy chon de them may");
    this.insertBot(room, numberField(data, "camp", 2, 1, 2));
    this.roomState(room);
  }

  private kickSlot(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer, "lobby", true);
    if (peer.queueGroup) throw new RequestError("Hay huy tim tran truoc");
    const camp = numberField(data, "camp", 1, 1, 2);
    const pos = numberField(data, "pos", 0, 0, room.max_per_camp - 1);
    const target = [...room.players.values()].find(p => p.camp === camp && p.pos === pos);
    if (target?.uid === peer.uid) throw new RequestError("Chu phong dung nut roi phong");
    if (target) {
      room.players.delete(target.uid);
      const kicked = this.online.get(target.uid);
      if (kicked) {
        kicked.roomId = 0;
        kicked.send(Message.Error, { code: 410, msg: "Ban da bi moi roi phong" });
      }
    } else {
      room.bots = room.bots.filter(bot => bot.camp !== camp || bot.pos !== pos);
    }
    this.roomState(room);
  }

  private heroPick(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer);
    if (room.phase !== "lobby" && room.phase !== "pick") throw new RequestError("Da het thoi gian chon tuong");
    peer.selected = selection(data);
    const fighter = room.players.get(peer.uid)!;
    Object.assign(fighter, peer.selected);
    this.roomEvent(room, Message.HeroPickNotification, fighter);
    if (room.phase === "pick" && [...room.players.values()].every(player => player.ready)) this.beginLoad(room);
  }

  private matchData(room: Room): JsonObject {
    const fighters = [...room.players.values(), ...room.bots].sort((a, b) => a.camp - b.camp || a.pos - b.pos);
    return {
      map_id: room.map_id, map_type: room.map_type, game_type: room.kind === "match" ? 5 : 6,
      ai_level: room.aiLevel ?? 2,
      camp1: fighters.filter(p => p.camp === 1), camp2: fighters.filter(p => p.camp === 2),
    };
  }

  private beginPick(room: Room): void {
    for (const member of this.members(room)) this.removeQueueGroup(member);
    // Local reconstruction choice. Fill vacant slots so one client can test with bots.
    room.kind = room.kind === "match" ? "match" : "custom";
    for (const camp of [1, 2]) {
      while ([...room.players.values(), ...room.bots].filter(p => p.camp === camp).length < room.max_per_camp) {
        this.insertBot(room, camp);
      }
    }
    room.phase = "pick";
    for (const player of room.players.values()) player.ready = false;
    room.timer = setTimeout(() => {
      if (room.phase === "pick") this.beginLoad(room);
    }, this.pickSeconds * 1000);
    this.roomEvent(room, Message.MatchPick, this.matchData(room));
    this.presence();
    this.logger(`Room ${room.id} picking humans=${room.players.size} bots=${room.bots.length}`);
  }

  private beginLoad(room: Room): void {
    if (room.phase !== "pick") return;
    clearTimeout(room.timer);
    room.phase = "load";
    room.loaded.clear();
    room.timer = setTimeout(() => {
      if (room.phase !== "load") return;
      this.roomEvent(room, Message.Error, { msg: "Het thoi gian tai tran", code: 408 });
      this.settle(room, 0);
    }, this.loadSeconds * 1000);
    this.roomEvent(room, Message.MatchLoad, {
      ...this.matchData(room), desk_id: room.id, desk_seq: 1,
      seed: randomBytes(4).readUInt32LE(0) & 0x7fff_ffff, freq_ms: this.tickMs,
    });
    this.logger(`Room ${room.id} loading`);
  }

  private loadDone(peer: Peer): void {
    const room = this.currentRoom(peer);
    if (room.phase === "fight") return;
    if (room.phase !== "load") throw new RequestError("Tran dau chua tai");
    room.loaded.add(peer.uid);
    if (room.loaded.size !== room.players.size) return;
    clearTimeout(room.timer);
    room.phase = "fight";
    this.roomEvent(room, Message.MatchFight, { start_time: Math.floor(Date.now() / 1000) });
    this.scheduleTick(room, performance.now() + this.tickMs);
    this.logger(`Room ${room.id} fighting`);
  }

  private scheduleTick(room: Room, deadline: number): void {
    room.timer = setTimeout(() => {
      if (room.phase !== "fight" || this.stopping) return;
      const commands = room.commands.splice(0, MAX_BOOT_COMMANDS);
      const header = Buffer.allocUnsafe(5);
      header.writeUInt32LE(++room.frame, 0);
      header.writeUInt8(commands.length, 4);
      this.roomEvent(room, Message.FrameTick, Buffer.concat([header, ...commands]));
      this.scheduleTick(room, Math.max(deadline + this.tickMs, performance.now()));
    }, Math.max(0, deadline - performance.now()));
  }

  private framePacket(peer: Peer, type: Message, payload: Buffer): void {
    const room = this.currentRoom(peer);
    if (room.phase !== "load" && room.phase !== "fight") return;
    if (type === Message.FrameCommand) {
      if (payload.length < 2 || payload.length > 513 || (payload[0] !== 1 && payload[0] !== 2)) {
        throw new RequestError("Lenh frame khong hop le");
      }
      if (room.commands.length >= 3000) throw new RequestError("Hang doi lenh frame da day");
      const command = Buffer.allocUnsafe(7 + payload.length - 1);
      command.writeUInt8(payload[0], 0);
      command.writeUInt32LE(peer.profile!.obj_id, 1);
      command.writeUInt16LE(payload.length - 1, 5);
      payload.copy(command, 7, 1);
      room.commands.push(command);
    } else {
      if (payload.length !== 12) throw new RequestError("Frame hash phai dai 12 byte");
      const frame = payload.readUInt32LE(0);
      const hashes = room.hashes.get(frame) ?? new Map<number, bigint>();
      hashes.set(peer.uid, payload.readBigUInt64LE(4));
      room.hashes.set(frame, hashes);
      if (new Set(hashes.values()).size > 1) this.logger(`Simulation desync room=${room.id} frame=${frame}`);
      if (room.hashes.size > 128) room.hashes.delete(room.hashes.keys().next().value!);
    }
  }

  private finishMatch(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer, "fight");
    const result = numberField(data, "result", 2, 1, 2);
    const camp = room.players.get(peer.uid)!.camp;
    const winner = numberField(data, "win_camp", 0, 0, 2) || (result === 1 ? camp : 3 - camp);
    this.settle(room, winner);
  }

  private settle(room: Room, winner: number): void {
    if (room.phase === "finished") return;
    clearTimeout(room.timer);
    room.phase = "finished";
    this.rooms.delete(room.id);
    for (const peer of this.members(room)) {
      const result = room.players.get(peer.uid)!.camp === winner ? 1 : 2;
      peer.roomId = 0;
      if (winner && result === 1) this.store.addWin(peer.uid);
      peer.send(Message.MatchSettle, { result, map_id: room.map_id, game_type: room.kind === "match" ? 5 : 6 });
    }
    if (!this.stopping) this.presence();
    this.logger(`Room ${room.id} finished winner=${winner}`);
  }

  private removeQueueGroup(peer: Peer): void {
    const group = peer.queueGroup;
    if (!group) return;
    for (const member of group.members) member.queueGroup = undefined;
    const groups = this.queues.get(group.key)?.filter(candidate => candidate !== group) ?? [];
    if (groups.length) this.queues.set(group.key, groups);
    else this.queues.delete(group.key);
  }

  private queueTeams(groups: QueueGroup[], size: number): [Peer[], Peer[]] | undefined {
    // At most 36 states for two teams of at most five. Each group is used once.
    const states = new Map<string, [Peer[], Peer[]]>([["0:0", [[], []]]]);
    for (const group of groups) {
      for (const [left, right] of [...states.values()]) {
        for (const camp of [0, 1]) {
          const first = camp === 0 ? [...left, ...group.members] : left;
          const second = camp === 1 ? [...right, ...group.members] : right;
          if (first.length > size || second.length > size) continue;
          if (first.length === size && second.length === size) return [first, second];
          const key = `${first.length}:${second.length}`;
          if (!states.has(key)) states.set(key, [first, second]);
        }
      }
    }
    return undefined;
  }

  private queueMatch(peer: Peer, data: JsonObject): void {
    const party = this.rooms.get(peer.roomId);
    let members = [peer];
    let spec = this.roomSpec(data);
    if (party) {
      this.currentRoom(peer, "lobby", true);
      if (party.kind !== "party") throw new RequestError("Hay bat dau phong tuy chon bang nut Bat dau");
      members = this.members(party);
      spec = { map_id: party.map_id, map_type: party.map_type, max_per_camp: party.max_per_camp };
    }
    const picked = selection(data);
    for (const member of members) this.removeQueueGroup(member);
    peer.selected = picked;
    const key = `${spec.map_id}:${spec.map_type}:${spec.max_per_camp}`;
    const group: QueueGroup = { key, members };
    for (const member of members) member.queueGroup = group;
    const groups = this.queues.get(key) ?? [];
    groups.push(group);
    this.queues.set(key, groups);
    const teams = this.queueTeams(groups, spec.max_per_camp);
    if (!teams) return;
    const room = this.newRoom(teams[0][0]!, spec, "match");
    for (const [side, team] of teams.entries()) {
      for (const [pos, member] of team.entries()) {
        this.removeQueueGroup(member);
        if (member.roomId) this.rooms.delete(member.roomId);
        member.roomId = room.id;
        room.players.set(member.uid, this.fighter(member.profile!, member.selected, side + 1, pos));
      }
    }
    this.rooms.set(room.id, room);
    this.beginPick(room);
  }

  private profileUpdate(peer: Peer, data: JsonObject): void {
    const values: Partial<Pick<Profile, "name" | "head_img" | "head_icon_id">> = {};
    if (data.name !== undefined) {
      values.name = stringField(data, "name", "", 32).trim();
      if (!values.name) throw new RequestError("Ten nhan vat khong duoc trong");
    }
    if (data.head_img !== undefined) values.head_img = numberField(data, "head_img", 0, 0, 0x7fff_ffff);
    if (data.head_icon_id !== undefined) values.head_icon_id = numberField(data, "head_icon_id", 1, 1, 0x7fff_ffff);
    this.store.update(peer.uid, values);
    Object.assign(peer.profile!, values);
    const room = this.rooms.get(peer.roomId);
    if (room) Object.assign(room.players.get(peer.uid)!, values);
    peer.send(Message.ProfileSync, peer.profile);
  }

  private worldChat(peer: Peer, data: JsonObject): void {
    const content = stringField(data, "text", "", 256).trim();
    if (!content) return;
    const profile = peer.profile!;
    const message = {
      uid: peer.uid, name: profile.name, level: profile.level, head_img: profile.head_img,
      text: content, ts: Math.floor(Date.now() / 1000), channel: numberField(data, "channel", 1, 0, 255),
    };
    this.chat.push(message);
    if (this.chat.length > 30) this.chat.shift();
    for (const member of this.online.values()) member.send(Message.WorldChatNotification, message);
  }

  private battleChat(peer: Peer, data: JsonObject): void {
    const room = this.currentRoom(peer);
    const sender = room.players.get(peer.uid)!;
    const campLimit = numberField(data, "camp_limit", 0, 0, 1);
    const message = {
      uid: peer.uid, name: sender.name, hero_id: sender.hero_id,
      chat_type: numberField(data, "chat_type", 3, 1, 3), text: stringField(data, "text", "", 256),
      text_id: numberField(data, "text_id"), camp_limit: campLimit,
    };
    for (const member of this.members(room)) {
      if (!campLimit || room.players.get(member.uid)!.camp === sender.camp) member.send(Message.BattleChatNotification, message);
    }
  }

  private publicProfile(profile: Profile): JsonObject {
    return {
      uid: profile.uid, username: profile.username, name: profile.name, level: profile.level,
      head_img: profile.head_img, head_icon_id: profile.head_icon_id, avatar_url: profile.avatar_url,
      rank_grade: profile.rank_grade, rank_star: profile.rank_star, wins: profile.wins,
      online: this.online.has(profile.uid),
    };
  }

  private ranking(peer: Peer, data: JsonObject): void {
    const numberType = numberField(data, "number_type", 7, 0, 255);
    peer.send(Message.RankingResponse, {
      number_type: numberType, items: this.store.ranking(numberType).map(profile => this.publicProfile(profile)),
    });
  }

  private friendSearch(peer: Peer, data: JsonObject): void {
    const query = stringField(data, "query", "", 32).trim();
    peer.send(Message.FriendSearchResponse, { items: this.store.search(query).map(profile => this.publicProfile(profile)) });
  }

  private friendList(peer: Peer): void {
    const lists = this.store.friendLists(peer.uid);
    peer.send(Message.FriendListResponse, Object.fromEntries(
      Object.entries(lists).map(([name, profiles]) => [name, profiles.map(profile => this.publicProfile(profile))]),
    ));
  }

  private friendAction(peer: Peer, type: Message, data: JsonObject): void {
    const uid = numberField(data, "uid", 0, 1);
    if (uid === peer.uid || !this.store.byUid(uid)) throw new RequestError("Tai khoan ban be khong hop le");
    switch (type) {
      case Message.FriendAdd: this.store.requestFriend(peer.uid, uid); break;
      case Message.FriendAccept:
        if (!this.store.acceptFriend(peer.uid, uid)) throw new RequestError("Khong co loi moi ket ban");
        break;
      case Message.FriendDelete: this.store.deleteFriend(peer.uid, uid); break;
    }
    this.friendList(peer);
    const other = this.online.get(uid);
    if (other) this.friendList(other);
  }

  private historySave(peer: Peer, data: JsonObject): void {
    const record = base64Field(data, "record_b64", 32768);
    const stats = base64Field(data, "stats_b64", 65536);
    this.store.saveHistory(peer.uid, record, stats);
    peer.profile!.stats_b64 = stats;
  }

  private symbolSync(peer: Peer, data: JsonObject): void {
    const symbols = JSON.stringify(data);
    if (Buffer.byteLength(symbols) > 131072) throw new RequestError("Du lieu ngoc qua lon");
    this.store.update(peer.uid, { symbol_data: symbols });
    peer.profile!.symbol_data = symbols;
  }
}
