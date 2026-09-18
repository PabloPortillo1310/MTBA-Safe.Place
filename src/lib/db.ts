import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { DEFAULT_THRESHOLDS, type DailyHistory, type SensorData, type ThresholdConfiguration } from './types';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'safeplace.db');

let db: Database.Database | null = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

function migrate(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      device_token TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS thresholds (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      payload TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sensor_latest (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      payload TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sensor_daily (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date_key TEXT NOT NULL,
      weekday_label TEXT NOT NULL,
      sound_score REAL NOT NULL DEFAULT 0,
      light_score REAL NOT NULL DEFAULT 0,
      sample_count INTEGER NOT NULL DEFAULT 0,
      total_orange_sound INTEGER NOT NULL DEFAULT 0,
      total_red_sound INTEGER NOT NULL DEFAULT 0,
      total_orange_light INTEGER NOT NULL DEFAULT 0,
      total_red_light INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, date_key)
    );

    CREATE INDEX IF NOT EXISTS idx_users_device_token ON users(device_token);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);
}

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  device_token: string;
  created_at: number;
};

export function createUser(input: { id: string; email: string; passwordHash: string; deviceToken: string }) {
  getDb()
    .prepare(
      `INSERT INTO users (id, email, password_hash, device_token, created_at)
       VALUES (@id, @email, @passwordHash, @deviceToken, @createdAt)`
    )
    .run({
      id: input.id,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      deviceToken: input.deviceToken,
      createdAt: Date.now(),
    });
  setThresholds(input.id, DEFAULT_THRESHOLDS);
}

export function findUserByEmail(email: string): UserRow | undefined {
  return getDb()
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email.toLowerCase()) as UserRow | undefined;
}

export function findUserById(id: string): UserRow | undefined {
  return getDb().prepare(`SELECT * FROM users WHERE id = ?`).get(id) as UserRow | undefined;
}

export function findUserByDeviceToken(token: string): UserRow | undefined {
  return getDb().prepare(`SELECT * FROM users WHERE device_token = ?`).get(token) as UserRow | undefined;
}

export function rotateDeviceToken(userId: string, deviceToken: string) {
  getDb().prepare(`UPDATE users SET device_token = ? WHERE id = ?`).run(deviceToken, userId);
}

export function listUsers(): Array<Pick<UserRow, 'id' | 'email' | 'created_at'>> {
  return getDb()
    .prepare(`SELECT id, email, created_at FROM users ORDER BY created_at DESC`)
    .all() as Array<Pick<UserRow, 'id' | 'email' | 'created_at'>>;
}

export function getThresholds(userId: string): ThresholdConfiguration {
  const row = getDb().prepare(`SELECT payload FROM thresholds WHERE user_id = ?`).get(userId) as
    | { payload: string }
    | undefined;
  if (!row) return { ...DEFAULT_THRESHOLDS };
  return { ...DEFAULT_THRESHOLDS, ...JSON.parse(row.payload) };
}

export function setThresholds(userId: string, config: ThresholdConfiguration) {
  getDb()
    .prepare(
      `INSERT INTO thresholds (user_id, payload) VALUES (?, ?)
       ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload`
    )
    .run(userId, JSON.stringify(config));
}

export function getLatestSensor(userId: string): SensorData | null {
  const row = getDb().prepare(`SELECT payload FROM sensor_latest WHERE user_id = ?`).get(userId) as
    | { payload: string }
    | undefined;
  if (!row) return null;
  return JSON.parse(row.payload) as SensorData;
}

function weekdayLabel(date: Date, locale = 'es-ES') {
  return date.toLocaleDateString(locale, { weekday: 'short' });
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function upsertLatestSensor(userId: string, incoming: SensorData) {
  const previous = getLatestSensor(userId);
  const now = new Date();
  const payload: SensorData = {
    temperature: incoming.temperature,
    humidity: incoming.humidity,
    soundLevel: incoming.soundLevel,
    lightLevel: incoming.lightLevel,
    ledStatus: incoming.ledStatus,
    orangeSoundEvents: incoming.orangeSoundEvents ?? 0,
    redSoundEvents: incoming.redSoundEvents ?? 0,
    orangeLightEvents: incoming.orangeLightEvents ?? 0,
    redLightEvents: incoming.redLightEvents ?? 0,
    blockTimeRemaining: incoming.blockTimeRemaining ?? 0,
    timestamp: incoming.timestamp || now.toISOString(),
  };

  getDb()
    .prepare(
      `INSERT INTO sensor_latest (user_id, payload, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
    )
    .run(userId, JSON.stringify(payload), Date.now());

  const incOrangeSound =
    previous && payload.orangeSoundEvents > previous.orangeSoundEvents
      ? payload.orangeSoundEvents - previous.orangeSoundEvents
      : 0;
  const incRedSound =
    previous && payload.redSoundEvents > previous.redSoundEvents
      ? payload.redSoundEvents - previous.redSoundEvents
      : 0;
  const incOrangeLight =
    previous && payload.orangeLightEvents > previous.orangeLightEvents
      ? payload.orangeLightEvents - previous.orangeLightEvents
      : 0;
  const incRedLight =
    previous && payload.redLightEvents > previous.redLightEvents
      ? payload.redLightEvents - previous.redLightEvents
      : 0;

  const key = dateKey(now);
  const label = weekdayLabel(now);
  const existing = getDb()
    .prepare(`SELECT * FROM sensor_daily WHERE user_id = ? AND date_key = ?`)
    .get(userId, key) as
    | {
        sound_score: number;
        light_score: number;
        sample_count: number;
        total_orange_sound: number;
        total_red_sound: number;
        total_orange_light: number;
        total_red_light: number;
      }
    | undefined;

  const sampleCount = (existing?.sample_count ?? 0) + 1;
  const soundScore = Math.round(
    (((existing?.sound_score ?? 0) * (existing?.sample_count ?? 0)) + payload.soundLevel) / sampleCount
  );
  const lightScore = Math.round(
    (((existing?.light_score ?? 0) * (existing?.sample_count ?? 0)) + payload.lightLevel) / sampleCount
  );

  getDb()
    .prepare(
      `INSERT INTO sensor_daily (
        user_id, date_key, weekday_label, sound_score, light_score, sample_count,
        total_orange_sound, total_red_sound, total_orange_light, total_red_light
      ) VALUES (
        @userId, @dateKey, @weekdayLabel, @soundScore, @lightScore, @sampleCount,
        @totalOrangeSound, @totalRedSound, @totalOrangeLight, @totalRedLight
      )
      ON CONFLICT(user_id, date_key) DO UPDATE SET
        weekday_label = excluded.weekday_label,
        sound_score = excluded.sound_score,
        light_score = excluded.light_score,
        sample_count = excluded.sample_count,
        total_orange_sound = excluded.total_orange_sound,
        total_red_sound = excluded.total_red_sound,
        total_orange_light = excluded.total_orange_light,
        total_red_light = excluded.total_red_light`
    )
    .run({
      userId,
      dateKey: key,
      weekdayLabel: label,
      soundScore,
      lightScore,
      sampleCount,
      totalOrangeSound: (existing?.total_orange_sound ?? 0) + incOrangeSound,
      totalRedSound: (existing?.total_red_sound ?? 0) + incRedSound,
      totalOrangeLight: (existing?.total_orange_light ?? 0) + incOrangeLight,
      totalRedLight: (existing?.total_red_light ?? 0) + incRedLight,
    });

  return payload;
}

export function getWeeklyHistory(userId: string): DailyHistory[] {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return {
      dateKey: dateKey(d),
      date: weekdayLabel(d),
    };
  });

  const rows = getDb()
    .prepare(
      `SELECT * FROM sensor_daily
       WHERE user_id = ? AND date_key >= ?
       ORDER BY date_key ASC`
    )
    .all(userId, days[0].dateKey) as Array<{
    date_key: string;
    weekday_label: string;
    sound_score: number;
    light_score: number;
    sample_count: number;
    total_orange_sound: number;
    total_red_sound: number;
    total_orange_light: number;
    total_red_light: number;
  }>;

  return days.map((day) => {
    const existing = rows.find((r) => r.date_key === day.dateKey);
    return {
      date: day.date,
      dateKey: day.dateKey,
      soundScore: existing?.sound_score ?? 0,
      lightScore: existing?.light_score ?? 0,
      count: existing?.sample_count ?? 0,
      totalOrangeSound: existing?.total_orange_sound ?? 0,
      totalRedSound: existing?.total_red_sound ?? 0,
      totalOrangeLight: existing?.total_orange_light ?? 0,
      totalRedLight: existing?.total_red_light ?? 0,
    };
  });
}
