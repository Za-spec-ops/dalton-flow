/**
 * Erstes Administrationskonto beim Serverstart anlegen – für Hosting ohne Kommandozeile (z. B. Render).
 *
 * Nur wenn noch KEIN Lehrkraftkonto existiert und ADMIN_USERNAME + ADMIN_PASSWORD gesetzt sind.
 * Danach haben die Variablen keine Wirkung mehr (bestehende Konten werden nie überschrieben).
 * Empfehlung: ADMIN_PASSWORD nach der ersten Anmeldung in der App ändern und die Variable beim Hoster löschen.
 */
import { checkPasswordPolicy, hashPassword } from "./passwords";
import { createTeacher, listTeachers } from "./persistent-store";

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
