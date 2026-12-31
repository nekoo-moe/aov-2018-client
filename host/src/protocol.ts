export const MAX_PAYLOAD = 1_048_576;
export const MAX_BOOT_COMMANDS = 30;
export const QUICK_HEROES = [166, 133, 116, 106, 111, 150, 131, 126, 169, 105] as const;

export enum Message {
  Hello = 1,
  Welcome = 2,
  Ping = 3,
  Pong = 4,
  AuthRegister = 5,
  AuthLogin = 6,
  AuthOk = 7,
  AuthFail = 8,
  ProfileUpdate = 9,
  RoomCreate = 16,
  RoomList = 17,
  RoomJoin = 18,
  RoomPick = 19,
  RoomStart = 20,
  RoomLeave = 21,
  RoomState = 22,
  RoomListResponse = 23,
  Error = 24,
  MatchQueue = 25,
  MatchCancel = 26,
  OnlineStatus = 27,
  WorldChat = 28,
  WorldChatNotification = 29,
  RoomMove = 30,
  RoomAddBot = 31,
  MatchLoad = 32,
  LoadDone = 33,
  MatchFight = 34,
  MatchFinish = 35,
  MatchSettle = 36,
  RoomKick = 37,
  ProfileSync = 38,
  MatchPick = 39,
  HeroPickNotification = 40,
  RankingRequest = 41,
  RankingResponse = 42,
  FriendSearch = 43,
  FriendSearchResponse = 44,
  FriendAdd = 45,
  FriendAccept = 46,
  FriendDelete = 47,
  FrameCommand = 48,
  FrameTick = 49,
  FriendListRequest = 50,
  FriendListResponse = 51,
  BattleChat = 52,
  BattleChatNotification = 53,
  HistorySave = 54,
  HistoryRequest = 55,
  HistoryResponse = 56,
  SymbolSync = 57,
  FrameHash = 58,
}

export type JsonObject = Record<string, unknown>;

export class RequestError extends Error {
  constructor(message: string, public readonly code = 400) {
    super(message);
  }
}

export function readObject(payload: Buffer): JsonObject {
  const value: unknown = payload.length ? JSON.parse(payload.toString("utf8")) : {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new RequestError("Payload JSON phai la object");
  }
  return value as JsonObject;
}

export function numberField(data: JsonObject, key: string, fallback = 0, minimum = 0, maximum = 0xffff_ffff): number {
  const value = data[key] ?? fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < minimum || value > maximum) {
    throw new RequestError(`${key} phai la so nguyen trong khoang ${minimum}-${maximum}`);
  }
  return value;
}

export function stringField(data: JsonObject, key: string, fallback = "", limit = 256): string {
  const value = data[key] ?? fallback;
  if (typeof value !== "string" || value.length > limit) {
    throw new RequestError(`${key} khong hop le`);
  }
  return value;
}

export function base64Field(data: JsonObject, key: string, limit: number): string {
  const value = stringField(data, key, "", limit);
  if (Buffer.from(value, "base64").toString("base64") !== value) {
    throw new RequestError(`${key} khong dung Base64`);
  }
  return value;
}

export function encodePacket(type: Message, value: unknown = {}): Buffer {
  const payload = Buffer.isBuffer(value) ? value : Buffer.from(JSON.stringify(value), "utf8");
  if (payload.length > MAX_PAYLOAD) {
    throw new RequestError("Goi tin vuot gioi han client");
  }
  const packet = Buffer.allocUnsafe(5 + payload.length);
  packet.writeInt32LE(payload.length, 0);
  packet.writeUInt8(type, 4);
  payload.copy(packet, 5);
  return packet;
}
