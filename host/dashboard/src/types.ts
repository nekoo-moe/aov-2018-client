export type RoomPhase = "lobby" | "pick" | "load" | "fight" | "finished";
export type RoomKind = "custom" | "party" | "match";

export interface Player {
  uid: number;
  name: string;
  roomId: number | null;
  queued: boolean;
  level?: number;
  rankGrade?: number;
  rankStar?: number;
  heroId?: number;
  skinId?: number;
  camp?: number | null;
  pos?: number | null;
  ready?: boolean;
  address?: string;
  connectedAt?: number;
  bytesRead?: number;
  bytesWritten?: number;
}

export interface RoomMember {
  uid: number;
  name: string;
  camp: number;
  pos: number;
  heroId: number;
  skinId: number;
  isBot: boolean;
  ready: boolean;
  loaded: boolean;
  online: boolean;
}

export interface Room {
  id: number;
  kind: RoomKind;
  phase: RoomPhase;
  mapId: number;
  maxPerCamp: number;
  players: number;
  bots: number;
  frame: number;
  hostUid: number;
  mapType?: number;
  capacity?: number;
  aiLevel?: number;
  loaded?: number;
  pendingCommands?: number;
  members?: RoomMember[];
}

export interface Queue {
  key: string;
  groups: number;
  players: number;
  mapId?: number;
  mapType?: number;
  maxPerCamp?: number;
  members?: { uid: number; name: string; groupIndex: number }[];
}

export interface ServerStatus {
  tickMs: number;
  connections: number;
  online: number;
  players: Player[];
  rooms: Room[];
  queues: Queue[];
  addresses: string[];
  tcpPort: number;
  uptime: number;
  network?: { bytesRead: number; bytesWritten: number };
  runtime?: {
    nodeVersion: string;
    platform: string;
    pid: number;
    memoryRss: number;
    memoryHeapUsed: number;
    uptime: number;
  };
  limits?: { connections: number; pickSeconds: number; loadSeconds: number };
  generatedAt?: string;
}

export interface Sample {
  time: number;
  connections: number;
  online: number;
}
