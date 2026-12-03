/**
 * Authentifizierung der Lehrkräfte: serverseitige Sessions (nur Token-Hash im RAM),
 * httpOnly-Cookies, Idle- und absolute Laufzeit, Login-Sperre nach Fehlversuchen.
 */
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MINUTE } from "@/lib/phases";
import { config } from "./config";
import { sha256 } from "./lessons";
import { getDummyHash, verifyPassword } from "./passwords";
import { getRoom, getTeacherById, getTeacherByUsername, type RoomRecord, type TeacherRecord } from "./persistent-store";
import { hit, resetKey } from "./rate-limit";
import { logSecurityEvent } from "./security-log";
import { runtime } from "./runtime-store";

export const TEACHER_COOKIE = "df_t";
export const PARTICIPANT_COOKIE = "df_p";

export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: config().cookieSecure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function createTeacherSession(teacherId: string, now = Date.now()): string {
  const token = randomBytes(32).toString("base64url");
  runtime().teacherSessions.set(sha256(token), { teacherId, createdAt: now, lastSeen: now });
  return token;
}

export function getTeacherFromToken(token: string | undefined, now = Date.now()): TeacherRecord | null {
  if (!token || token.length < 20 || token.length > 100) return null;
  const rt = runtime();
  const hash = sha256(token);
  const s = rt.teacherSessions.get(hash);
  if (!s) return null;
  const cfg = config();
  if (now - s.lastSeen > cfg.teacherIdleMinutes * MINUTE || now - s.createdAt > cfg.teacherAbsoluteHours * 60 * MINUTE) {
    rt.teacherSessions.delete(hash);
    return null;
  }
  const teacher = getTeacherById(s.teacherId);
  if (!teacher || !teacher.active || teacher.passwordChangedAt > s.createdAt + 1000) {
    rt.teacherSessions.delete(hash);
    return null;
  }
  s.lastSeen = now;
  return teacher;
}

export function destroyTeacherSession(token: string | undefined) {
  if (token) runtime().teacherSessions.delete(sha256(token));
}

export function destroyAllSessionsFor(teacherId: string, exceptToken?: string) {
  const keep = exceptToken ? sha256(exceptToken) : null;
  for (const [hash, s] of runtime().teacherSessions) if (s.teacherId === teacherId && hash !== keep) runtime().teacherSessions.delete(hash);
}

export type LoginResult = { ok: true; teacher: TeacherRecord } | { ok: false; locked: boolean };

/**
 * Login mit Schutz gegen Brute Force: max. 5 Fehlversuche pro Benutzername in 15 min.
 * Einheitliche Fehlermeldung und Laufzeit (Dummy-Hash) gegen Nutzer-Enumeration.
 */
export async function attemptLogin(username: string, password: string): Promise<LoginResult> {
  const u = username.trim().toLowerCase().slice(0, 60);
  const key = `login-user:${u}`;
  if (!hit(key, 5, 15 * MINUTE)) {
    logSecurityEvent("login.locked", u);
    return { ok: false, locked: true };
  }
  const teacher = getTeacherByUsername(u);
  const ok = await verifyPassword(password, teacher?.passwordHash ?? (await getDummyHash()));
  if (!teacher || !ok || !teacher.active) {
    logSecurityEvent("login.failure", teacher ? u : undefined);
    return { ok: false, locked: false };
  }
  resetKey(key);
  logSecurityEvent("login.success", u);
  return { ok: true, teacher };
}

/** Rechte: Zugriff auf einen Raum nur für Eigentümer:in und eingetragene Mitglieder. */
export function canAccessRoom(teacher: TeacherRecord, room: RoomRecord): boolean {
  return room.ownerId === teacher.id || room.memberIds.includes(teacher.id);
}

export function canManageRoom(teacher: TeacherRecord, room: RoomRecord): boolean {
  return room.ownerId === teacher.id;
}

// ───────────── Für Server Components (Seiten) ─────────────

export async function currentTeacher(): Promise<TeacherRecord | null> {
  const jar = await cookies();
  return getTeacherFromToken(jar.get(TEACHER_COOKIE)?.value);
}

export async function requireTeacherPage(): Promise<TeacherRecord> {
  const t = await currentTeacher();
  if (!t) redirect("/lehrkraft/login");
  return t;
}

export async function requireRoomPage(roomId: string): Promise<{ teacher: TeacherRecord; room: RoomRecord }> {
  const teacher = await requireTeacherPage();
  const room = getRoom(roomId);
  if (!room || !canAccessRoom(teacher, room)) redirect("/lehrkraft?fehler=raum");
  return { teacher, room };
}
