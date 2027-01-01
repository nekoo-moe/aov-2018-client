import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type SQLOutputValue } from "node:sqlite";

import { ALL_HEROES, ALL_SKINS, DEFAULT_TALENT_UNLOCK_LEVEL } from "./catalog.js";

type Row = Record<string, SQLOutputValue>;

export interface Profile {
  uid: number;
  obj_id: number;
  username: string;
  name: string;
  level: number;
  exp: number;
  pvp_level: number;
  talent_unlock_level: number;
  pvp_exp: number;
  gold: number;
  diamond: number;
  dian_quan: number;
  owned_heroes: number[];
  owned_skins: number[];
  head_img: number;
  head_icon_id: number;
  avatar_url: string;
  rank_grade: number;
  rank_star: number;
  rank_max_grade: number;
  wins: number;
  stats_b64: string;
  symbol_data: string;
}

export interface Account {
  profile: Profile;
  salt: Buffer;
  passwordHash: Buffer;
  tokenHash: Buffer | null;
}

type ProfileChanges = Partial<Pick<Profile, "name" | "head_img" | "head_icon_id" | "stats_b64" | "symbol_data">>;

// Valhein, Arthur, Triệu Vân (Zanis), Yorn, Veera, Krixi.
export const STARTER_HEROES = [133, 166, 129, 112, 109, 106] as const;

export function defaultProfile(uid: number, name: string, username = ""): Profile {
  return {
    uid, obj_id: uid, username, name, level: 1, exp: 0, pvp_level: 1, pvp_exp: 0,
    talent_unlock_level: DEFAULT_TALENT_UNLOCK_LEVEL,
    gold: 0, diamond: 0, dian_quan: 0, owned_heroes: [...ALL_HEROES], owned_skins: [...ALL_SKINS],
    head_img: 0, head_icon_id: 1, avatar_url: "",
    rank_grade: 1, rank_star: 0, rank_max_grade: 1, wins: 0,
    stats_b64: "", symbol_data: "",
  };
}

export class AccountStore {
  private readonly db: DatabaseSync;

  constructor(path: string) {
    mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode=WAL;
      PRAGMA busy_timeout=5000;
    `);
    try {
      this.migrate();
    } catch (error) {
      this.db.close();
      throw error;
    }
  }

  private migrate(): void {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS accounts (
          uid INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL COLLATE NOCASE UNIQUE,
          salt BLOB NOT NULL, password_hash BLOB NOT NULL, token_hash BLOB,
          name TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 1,
          head_img INTEGER NOT NULL DEFAULT 0, head_icon_id INTEGER NOT NULL DEFAULT 1,
          avatar_url TEXT NOT NULL DEFAULT '', rank_grade INTEGER NOT NULL DEFAULT 1,
          rank_star INTEGER NOT NULL DEFAULT 0, rank_max_grade INTEGER NOT NULL DEFAULT 1,
          wins INTEGER NOT NULL DEFAULT 0, stats_b64 TEXT NOT NULL DEFAULT '',
          symbol_data TEXT NOT NULL DEFAULT ''
        );
        CREATE TABLE IF NOT EXISTS history (
          id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL,
          record_b64 TEXT NOT NULL, UNIQUE(uid, record_b64)
        );
        CREATE TABLE IF NOT EXISTS friends (
          uid INTEGER NOT NULL, other_uid INTEGER NOT NULL,
          accepted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(uid, other_uid)
        );
        CREATE TABLE IF NOT EXISTS schema_migrations (
          name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        INSERT INTO sqlite_sequence(name,seq)
          SELECT 'accounts',10000 WHERE NOT EXISTS
          (SELECT 1 FROM sqlite_sequence WHERE name='accounts');
      `);
      const columns = new Set(this.db.prepare("PRAGMA table_info(accounts)").all().map(row => String(row.name)));
      const additions = {
        exp: "INTEGER NOT NULL DEFAULT 0",
        pvp_level: "INTEGER NOT NULL DEFAULT 1",
        talent_unlock_level: "INTEGER NOT NULL DEFAULT " + DEFAULT_TALENT_UNLOCK_LEVEL,
        pvp_exp: "INTEGER NOT NULL DEFAULT 0",
        gold: "INTEGER NOT NULL DEFAULT 0",
        diamond: "INTEGER NOT NULL DEFAULT 0",
        dian_quan: "INTEGER NOT NULL DEFAULT 0",
        owned_heroes: "TEXT NOT NULL DEFAULT '" + JSON.stringify(ALL_HEROES) + "'",
        owned_skins: "TEXT NOT NULL DEFAULT '" + JSON.stringify(ALL_SKINS) + "'",
      };
      for (const [name, definition] of Object.entries(additions)) {
        if (!columns.has(name)) this.db.exec(`ALTER TABLE accounts ADD COLUMN ${name} ${definition}`);
      }
      if (!this.db.prepare("SELECT 1 FROM schema_migrations WHERE name=?").get("player_defaults_v1")) {
        this.db.exec(`
          UPDATE accounts SET level=1, exp=0, pvp_level=1, pvp_exp=0, gold=0, diamond=0, dian_quan=0,
            owned_heroes='[]', owned_skins='[]', head_img=0, head_icon_id=1, avatar_url='',
            rank_grade=1, rank_star=0, rank_max_grade=1, wins=0, stats_b64='', symbol_data='';
          DELETE FROM history;
          INSERT INTO schema_migrations(name) VALUES('player_defaults_v1');
        `);
      }
      if (!this.db.prepare("SELECT 1 FROM schema_migrations WHERE name=?").get("starter_heroes_v1")) {
        const grant = this.db.prepare("UPDATE accounts SET owned_heroes=? WHERE uid=?");
        for (const account of this.db.prepare("SELECT uid,owned_heroes FROM accounts").all()) {
          const owned = JSON.parse(String(account.owned_heroes)) as number[];
          grant.run(JSON.stringify([...new Set([...STARTER_HEROES, ...owned])]), Number(account.uid));
        }
        this.db.prepare("INSERT INTO schema_migrations(name) VALUES(?)").run("starter_heroes_v1");
      }
      if (!this.db.prepare("SELECT 1 FROM schema_migrations WHERE name=?").get("full_ownership_v1")) {
        const grant = this.db.prepare("UPDATE accounts SET owned_heroes=?,owned_skins=? WHERE uid=?");
        for (const account of this.db.prepare("SELECT uid,owned_heroes,owned_skins FROM accounts").all()) {
          const heroes = JSON.parse(String(account.owned_heroes)) as number[];
          const skins = JSON.parse(String(account.owned_skins)) as number[];
          grant.run(
            JSON.stringify([...new Set([...ALL_HEROES, ...heroes])]),
            JSON.stringify([...new Set([...ALL_SKINS, ...skins])]), Number(account.uid),
          );
        }
        this.db.prepare("INSERT INTO schema_migrations(name) VALUES(?)").run("full_ownership_v1");
      }
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  close(): void {
    this.db.close();
  }

  private account(row: Row | undefined): Account | undefined {
    if (!row) return undefined;
    const profile: Profile = {
      uid: Number(row.uid), obj_id: Number(row.uid),
      username: String(row.username), name: String(row.name), level: Number(row.level),
      exp: Number(row.exp), pvp_level: Number(row.pvp_level), pvp_exp: Number(row.pvp_exp),
      talent_unlock_level: Number(row.talent_unlock_level),
      gold: Number(row.gold), diamond: Number(row.diamond), dian_quan: Number(row.dian_quan),
      owned_heroes: JSON.parse(String(row.owned_heroes)) as number[],
      owned_skins: JSON.parse(String(row.owned_skins)) as number[],
      head_img: Number(row.head_img), head_icon_id: Number(row.head_icon_id),
      avatar_url: String(row.avatar_url), rank_grade: Number(row.rank_grade),
      rank_star: Number(row.rank_star), rank_max_grade: Number(row.rank_max_grade),
      wins: Number(row.wins), stats_b64: String(row.stats_b64), symbol_data: String(row.symbol_data),
    };
    return {
      profile, salt: Buffer.from(row.salt as Uint8Array),
      passwordHash: Buffer.from(row.password_hash as Uint8Array),
      tokenHash: row.token_hash ? Buffer.from(row.token_hash as Uint8Array) : null,
    };
  }

  byUsername(username: string): Account | undefined {
    return this.account(this.db.prepare("SELECT * FROM accounts WHERE username=?").get(username));
  }

  byUid(uid: number): Account | undefined {
    return this.account(this.db.prepare("SELECT * FROM accounts WHERE uid=?").get(uid));
  }

  register(username: string, name: string, salt: Buffer, hash: Buffer): Account {
    this.db.prepare(
      "INSERT INTO accounts(username,name,salt,password_hash,level,owned_heroes,owned_skins,talent_unlock_level) " +
      "VALUES(?,?,?,?,1,?,?,?)",
    ).run(username, name, salt, hash, JSON.stringify(ALL_HEROES), JSON.stringify(ALL_SKINS), DEFAULT_TALENT_UNLOCK_LEVEL);
    return this.byUsername(username)!;
  }

  setToken(uid: number, hash: Buffer): void {
    this.db.prepare("UPDATE accounts SET token_hash=? WHERE uid=?").run(hash, uid);
  }

  update(uid: number, values: ProfileChanges): void {
    const keys = Object.keys(values) as (keyof ProfileChanges)[];
    if (!keys.length) return;
    const allowed = new Set(["name", "head_img", "head_icon_id", "stats_b64", "symbol_data"]);
    if (keys.some(key => !allowed.has(key))) throw new Error("Invalid profile column");
    const assignments = keys.map(key => `${key}=?`).join(",");
    this.db.prepare(`UPDATE accounts SET ${assignments} WHERE uid=?`)
      .run(...keys.map(key => values[key]!), uid);
  }

  addWin(uid: number): void {
    this.db.prepare("UPDATE accounts SET wins=wins+1 WHERE uid=?").run(uid);
  }

  ranking(numberType: number): Profile[] {
    const order = numberType === 9 ? "wins DESC,uid" : "rank_grade DESC,rank_star DESC,uid";
    return this.db.prepare(`SELECT * FROM accounts ORDER BY ${order} LIMIT 100`).all()
      .map(row => this.account(row)!.profile);
  }

  search(query: string): Profile[] {
    return this.db.prepare(
      "SELECT * FROM accounts WHERE username=? OR name=? OR CAST(uid AS TEXT)=? LIMIT 20",
    ).all(query, query, query).map(row => this.account(row)!.profile);
  }

  friendLists(uid: number): { friends: Profile[]; requests: Profile[]; recommend: Profile[] } {
    const profiles = (rows: Row[]) => rows.map(row => this.account(row)!.profile);
    return {
      friends: profiles(this.db.prepare(`
        SELECT a.* FROM friends f JOIN accounts a ON a.uid=f.other_uid
        WHERE f.uid=? AND f.accepted=1 LIMIT 100
      `).all(uid)),
      requests: profiles(this.db.prepare(`
        SELECT a.* FROM friends f JOIN accounts a ON a.uid=f.uid
        WHERE f.other_uid=? AND f.accepted=0 LIMIT 100
      `).all(uid)),
      recommend: profiles(this.db.prepare(`
        SELECT * FROM accounts WHERE uid<>? AND uid NOT IN
        (SELECT other_uid FROM friends WHERE uid=?) LIMIT 20
      `).all(uid, uid)),
    };
  }

  requestFriend(uid: number, otherUid: number): void {
    this.db.prepare("INSERT OR IGNORE INTO friends(uid,other_uid) VALUES(?,?)").run(uid, otherUid);
  }

  acceptFriend(uid: number, otherUid: number): boolean {
    if (!this.db.prepare("SELECT 1 FROM friends WHERE uid=? AND other_uid=?").get(otherUid, uid)) return false;
    this.db.exec("BEGIN");
    try {
      const insert = this.db.prepare("INSERT OR REPLACE INTO friends VALUES(?,?,1)");
      insert.run(uid, otherUid);
      insert.run(otherUid, uid);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
    return true;
  }

  deleteFriend(uid: number, otherUid: number): void {
    this.db.prepare("DELETE FROM friends WHERE (uid=? AND other_uid=?) OR (uid=? AND other_uid=?)")
      .run(uid, otherUid, otherUid, uid);
  }

  saveHistory(uid: number, record: string, stats: string): void {
    this.db.exec("BEGIN");
    try {
      if (record) {
        this.db.prepare("INSERT OR IGNORE INTO history(uid,record_b64) VALUES(?,?)").run(uid, record);
        this.db.prepare(`DELETE FROM history WHERE uid=? AND id NOT IN
          (SELECT id FROM history WHERE uid=? ORDER BY id DESC LIMIT 20)`).run(uid, uid);
      }
      this.update(uid, { stats_b64: stats });
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  history(uid: number): string[] {
    return this.db.prepare("SELECT record_b64 FROM history WHERE uid=? ORDER BY id DESC LIMIT 20")
      .all(uid).map(row => String(row.record_b64));
  }
}
