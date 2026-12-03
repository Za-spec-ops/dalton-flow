/**
 * Sicherheitsprotokoll – getrennt von Lerninhalten, zeitlich begrenzt.
 * Enthält ausschließlich Ereignisse zu Lehrkraftkonten und Räumen (z. B. Login-Fehlversuche,
 * Raum angelegt). KEINE Schülerdaten, KEINE IP-Adressen, KEINE Lerninhalte.
 */
import fs from "node:fs";
import path from "node:path";
import { dataDir } from "./persistent-store.ts";

export type SecurityEventType =
  | "login.success"
  | "login.failure"
  | "login.locked"
  | "logout"
  | "password.changed"
  | "teacher.created"
  | "teacher.updated"
  | "teacher.deleted"
  | "room.created"
  | "room.updated"
  | "room.deleted"
  | "lesson.started"
  | "lesson.ended"
  | "lesson.reset"
  | "join.ratelimited";

export interface SecurityEvent {
  at: number;
  type: SecurityEventType;
  /** Benutzername der Lehrkraft, sofern bekannt (nie Schülerdaten) */
  actor?: string;
  detail?: string;
}

const g = globalThis as unknown as { __daltonSecLog?: { file: string; events: SecurityEvent[] } };

function file(): string {
  return path.join(dataDir(), "security-log.json");
}

function retentionMs(): number {
  const days = Number(process.env.SECURITY_LOG_RETENTION_DAYS || 14);
  return Math.max(1, days) * 86_400_000;
}

function load(): SecurityEvent[] {
  const f = file();
  if (g.__daltonSecLog?.file === f) return g.__daltonSecLog.events;
  let events: SecurityEvent[] = [];
  try {
    events = JSON.parse(fs.readFileSync(f, "utf8")) as SecurityEvent[];
  } catch {
    events = [];
  }
  g.__daltonSecLog = { file: f, events };
  return events;
}

export function logSecurityEvent(type: SecurityEventType, actor?: string, detail?: string): void {
  const cutoff = Date.now() - retentionMs();
  const events = load().filter((e) => e.at >= cutoff);
  events.push({ at: Date.now(), type, actor, detail: detail?.slice(0, 200) });
  const trimmed = events.slice(-5000);
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true, mode: 0o700 });
    const tmp = `${file()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(trimmed), { mode: 0o600 });
    fs.renameSync(tmp, file());
  } catch {
    // Protokollierung darf den Betrieb nicht stören
  }
  g.__daltonSecLog = { file: file(), events: trimmed };
}

export function readSecurityLog(limit = 200): SecurityEvent[] {
  const cutoff = Date.now() - retentionMs();
  return load()
    .filter((e) => e.at >= cutoff)
    .slice(-limit)
    .reverse();
}
