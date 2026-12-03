/**
 * Persistenter Speicher – AUSSCHLIESSLICH für Lehrkraftkonten und Räume.
 * Schülerdaten werden hier niemals gespeichert (siehe runtime-store.ts).
 *
 * Umsetzung: eine JSON-Datei mit atomarem Schreiben (temp-Datei + rename, Dateirechte 0600).
 * Für Mehrserverbetrieb ist ein PostgreSQL-Adapter mit identischer Schnittstelle vorgesehen
 * (Schema: docs/schema.sql).
 *
 * Nur Node-Builtins importieren – wird auch von CLI-Skripten genutzt.
 */
import fs from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";

export type TeacherRole = "admin" | "teacher";

export interface TeacherRecord {
  id: string;
  username: string;
  displayName: string;
  role: TeacherRole;
  passwordHash: string;
  active: boolean;
  createdAt: number;
  passwordChangedAt: number;
}

export interface RoomRecord {
  id: string;
  /** Öffentliche, nicht geheime Raumkennung für den QR-Code */
  publicId: string;
  name: string;
  ownerId: string;
  /** Weitere berechtigte Lehrkräfte (z. B. Teamteaching) */
  memberIds: string[];
  createdAt: number;
}

interface AppData {
  version: 1;
  teachers: TeacherRecord[];
  rooms: RoomRecord[];
}

const EMPTY: AppData = { version: 1, teachers: [], rooms: [] };

export function dataDir(): string {
  return path.resolve(process.env.DATA_DIR || "./data");
}

function dataFile(): string {
  return path.join(dataDir(), "app-data.json");
}

// Cache auf globalThis: Next.js kann Module pro Route mehrfach instanziieren.
type Cache = { file: string; data: AppData };
const g = globalThis as unknown as { __daltonPersistent?: Cache };

function load(): AppData {
  const file = dataFile();
  if (g.__daltonPersistent && g.__daltonPersistent.file === file) return g.__daltonPersistent.data;
  let data: AppData;
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw) as AppData;
    data = { version: 1, teachers: parsed.teachers ?? [], rooms: parsed.rooms ?? [] };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    data = structuredClone(EMPTY);
  }
  g.__daltonPersistent = { file, data };
  return data;
}

function save(data: AppData): void {
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file);
  g.__daltonPersistent = { file, data };
}

/** Nur für Tests/CLI: Cache verwerfen, damit Datei neu gelesen wird. */
export function resetPersistentCache(): void {
  g.__daltonPersistent = undefined;
}

// ───────────── Lehrkräfte ─────────────

export function listTeachers(): TeacherRecord[] {
  return [...load().teachers];
}

export function getTeacherById(id: string): TeacherRecord | undefined {
  return load().teachers.find((t) => t.id === id);
}

export function getTeacherByUsername(username: string): TeacherRecord | undefined {
  const u = username.trim().toLowerCase();
  return load().teachers.find((t) => t.username === u);
}

export function createTeacher(input: { username: string; displayName: string; role: TeacherRole; passwordHash: string }): TeacherRecord {
  const data = load();
  const username = input.username.trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) throw new Error("Ungültiger Benutzername (3–40 Zeichen: a–z, 0–9, . _ -).");
  if (data.teachers.some((t) => t.username === username)) throw new Error("Benutzername ist bereits vergeben.");
  const now = Date.now();
  const rec: TeacherRecord = {
    id: randomUUID(),
    username,
    displayName: input.displayName.trim().slice(0, 80) || username,
    role: input.role,
    passwordHash: input.passwordHash,
    active: true,
    createdAt: now,
    passwordChangedAt: now,
  };
  save({ ...data, teachers: [...data.teachers, rec] });
  return rec;
}

export function updateTeacher(id: string, patch: Partial<Pick<TeacherRecord, "displayName" | "role" | "active" | "passwordHash">>): TeacherRecord {
  const data = load();
  const idx = data.teachers.findIndex((t) => t.id === id);
  if (idx < 0) throw new Error("Lehrkraft nicht gefunden.");
  const next = { ...data.teachers[idx], ...patch };
  if (patch.passwordHash) next.passwordChangedAt = Date.now();
  const teachers = [...data.teachers];
  teachers[idx] = next;
  save({ ...data, teachers });
  return next;
}

/** Löscht eine Lehrkraft. Eigene Räume werden mitgelöscht, Mitgliedschaften entfernt. */
export function deleteTeacher(id: string): void {
  const data = load();
  save({
    ...data,
    teachers: data.teachers.filter((t) => t.id !== id),
    rooms: data.rooms
      .filter((r) => r.ownerId !== id)
      .map((r) => ({ ...r, memberIds: r.memberIds.filter((m) => m !== id) })),
  });
}

// ───────────── Räume ─────────────

const PUBLIC_ID_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // ohne 0/O, 1/I/L

export function generatePublicRoomId(): string {
  const bytes = randomBytes(8);
  let out = "";
  for (const b of bytes) out += PUBLIC_ID_ALPHABET[b % PUBLIC_ID_ALPHABET.length];
  return out;
}

export function listRooms(): RoomRecord[] {
  return [...load().rooms];
}

export function listRoomsForTeacher(teacherId: string): RoomRecord[] {
  return load().rooms.filter((r) => r.ownerId === teacherId || r.memberIds.includes(teacherId));
}

export function getRoom(id: string): RoomRecord | undefined {
  return load().rooms.find((r) => r.id === id);
}

export function getRoomByPublicId(publicId: string): RoomRecord | undefined {
  const p = publicId.trim().toUpperCase();
  return load().rooms.find((r) => r.publicId === p);
}

export function createRoom(ownerId: string, name: string): RoomRecord {
  const data = load();
  const clean = name.trim().slice(0, 60);
  if (!clean) throw new Error("Bitte einen Raumnamen angeben.");
  let publicId = generatePublicRoomId();
  while (data.rooms.some((r) => r.publicId === publicId)) publicId = generatePublicRoomId();
  const rec: RoomRecord = { id: randomUUID(), publicId, name: clean, ownerId, memberIds: [], createdAt: Date.now() };
  save({ ...data, rooms: [...data.rooms, rec] });
  return rec;
}

export function updateRoom(id: string, patch: Partial<Pick<RoomRecord, "name" | "memberIds" | "publicId">>): RoomRecord {
  const data = load();
  const idx = data.rooms.findIndex((r) => r.id === id);
  if (idx < 0) throw new Error("Raum nicht gefunden.");
  const rooms = [...data.rooms];
  rooms[idx] = { ...rooms[idx], ...patch };
  save({ ...data, rooms });
  return rooms[idx];
}

export function deleteRoom(id: string): void {
  const data = load();
  save({ ...data, rooms: data.rooms.filter((r) => r.id !== id) });
}
