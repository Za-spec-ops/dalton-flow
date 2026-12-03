/**
 * Erstes Administrationskonto beim Serverstart anlegen – für Hosting ohne Kommandozeile (z. B. Render).
 *
 * Nur wenn noch KEIN Lehrkraftkonto existiert und ADMIN_USERNAME + ADMIN_PASSWORD gesetzt sind.
 * Danach haben die Variablen keine Wirkung mehr (bestehende Konten werden nie überschrieben).
 * Empfehlung: ADMIN_PASSWORD nach der ersten Anmeldung in der App ändern und die Variable beim Hoster löschen.
 */
import { createHash } from "node:crypto";
import { checkPasswordPolicy, hashPassword } from "./passwords";
import { createRoom, createTeacher, getRoomByPublicId, getTeacherByUsername, listTeachers, updateRoom } from "./persistent-store";

export async function ensureBootstrapAdmin(): Promise<void> {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    if (listTeachers().length === 0)
      console.warn("[dalton-flow] Noch kein Lehrkraftkonto. ADMIN_USERNAME und ADMIN_PASSWORD setzen oder `npm run teacher:create` nutzen.");
    return;
  }
  if (listTeachers().length > 0) return;
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    console.error("[dalton-flow] ADMIN_USERNAME ungültig (3–40 Zeichen: a–z, 0–9, Punkt, Bindestrich, Unterstrich).");
    return;
  }
  const policy = checkPasswordPolicy(password, username);
  if (!policy.ok) {
    console.error(`[dalton-flow] ADMIN_PASSWORD erfüllt die Passwortrichtlinie nicht: ${policy.message ?? "mind. 10 Zeichen"}`);
    return;
  }
  createTeacher({ username, displayName: "Administration", role: "admin", passwordHash: await hashPassword(password) });
  console.log(`[dalton-flow] Erstes Administrationskonto „${username}“ angelegt.`);
}

const ROOM_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Stabiler Raumcode aus einem geheimen Startwert (ändert sich nur, wenn ROOM_SEED geändert wird). */
export function roomIdFromSeed(seed: string): string {
  const h = createHash("sha256").update(`dalton-flow-room\n${seed}`).digest();
  let out = "";
  for (let i = 0; out.length < 8; i++) {
    const b = h[i % h.length];
    if (b < 248) out += ROOM_ALPHABET[b % ROOM_ALPHABET.length]; // 248 = 8 × 31 → keine Verzerrung
  }
  return out;
}

/**
 * Standardraum beim Start anlegen – für Hosting ohne dauerhafte Festplatte (z. B. Render Free).
 * Nur wenn DEFAULT_ROOM_NAME, ROOM_SEED und das Bootstrap-Konto existieren. Der Raumcode wird aus ROOM_SEED
 * abgeleitet und ist deshalb nach jedem Neustart gleich → ausgedruckte QR-Plakate bleiben gültig.
 */
export function ensureBootstrapRoom(): void {
  const name = process.env.DEFAULT_ROOM_NAME?.trim();
  const seed = process.env.ROOM_SEED;
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  if (!name || !username) return;
  if (!seed || seed.length < 16) {
    console.warn("[dalton-flow] DEFAULT_ROOM_NAME gesetzt, aber ROOM_SEED fehlt oder ist zu kurz (mind. 16 Zeichen) – kein Standardraum.");
    return;
  }
  const admin = getTeacherByUsername(username);
  if (!admin) return;
  const publicId = roomIdFromSeed(seed);
  if (getRoomByPublicId(publicId)) return;
  const room = createRoom(admin.id, name);
  updateRoom(room.id, { publicId });
  console.log(`[dalton-flow] Standardraum „${name}“ angelegt (Raumcode ${publicId}).`);
}
