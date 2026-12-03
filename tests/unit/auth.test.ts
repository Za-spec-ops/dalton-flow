import { beforeEach, describe, expect, it } from "vitest";
import { attemptLogin, canAccessRoom, canManageRoom, createTeacherSession, destroyTeacherSession, getTeacherFromToken } from "@/server/auth";
import { checkPasswordPolicy, hashPassword, verifyPassword } from "@/server/passwords";
import { createTeacher, updateTeacher } from "@/server/persistent-store";
import { freshEnvironment, makeRoom, makeTeacher, MIN } from "./helpers";

describe("Passwörter", () => {
  it("werden mit scrypt gesalzen gehasht und korrekt geprüft", async () => {
    const h1 = await hashPassword("ein-langes-passwort-1");
    const h2 = await hashPassword("ein-langes-passwort-1");
    expect(h1).not.toBe(h2);
    expect(h1).not.toContain("ein-langes-passwort-1");
    expect(await verifyPassword("ein-langes-passwort-1", h1)).toBe(true);
    expect(await verifyPassword("falsch-falsch-falsch", h1)).toBe(false);
    expect(await verifyPassword("x", "kaputter-hash")).toBe(false);
  });
  it("Passwortrichtlinie", () => {
    expect(checkPasswordPolicy("kurz").ok).toBe(false);
    expect(checkPasswordPolicy("mueller-passwort", "mueller").ok).toBe(false);
    expect(checkPasswordPolicy("Herbstlaub-im-Wind-42").ok).toBe(true);
  });
});

describe("Rechte und Sitzungen der Lehrkräfte", () => {
  beforeEach(() => freshEnvironment());

  it("[T13] Lehrkräfte können keine fremden Räume sehen oder verwalten", () => {
    const owner = makeTeacher();
    const other = makeTeacher();
    const admin = makeTeacher("admin");
    const room = makeRoom(owner.id);
    expect(canAccessRoom(owner, room)).toBe(true);
    expect(canManageRoom(owner, room)).toBe(true);
    expect(canAccessRoom(other, room)).toBe(false);
    expect(canManageRoom(other, room)).toBe(false);
    // Auch Administrator:innen erhalten keinen Einblick in fremde Stunden
    expect(canAccessRoom(admin, room)).toBe(false);
    // Geteilte Räume: Mitglieder dürfen Stunden durchführen, aber nicht verwalten
    const shared = { ...room, memberIds: [other.id] };
    expect(canAccessRoom(other, shared)).toBe(true);
    expect(canManageRoom(other, shared)).toBe(false);
  });

  it("Sitzungen laufen ab und werden bei Sperrung oder Passwortwechsel ungültig", () => {
    const t = makeTeacher();
    const now = Date.now();
    const tok = createTeacherSession(t.id, now);
    expect(getTeacherFromToken(tok, now + MIN)?.id).toBe(t.id);
    expect(getTeacherFromToken(tok, now + MIN + 121 * MIN)).toBeNull(); // Idle-Timeout
    const tok2 = createTeacherSession(t.id, now);
    updateTeacher(t.id, { active: false });
    expect(getTeacherFromToken(tok2, now + MIN)).toBeNull();
    updateTeacher(t.id, { active: true });
    const tok3 = createTeacherSession(t.id, now);
    destroyTeacherSession(tok3);
    expect(getTeacherFromToken(tok3, now)).toBeNull();
    expect(getTeacherFromToken("zu-kurz")).toBeNull();
  });

  it("Login sperrt nach 5 Fehlversuchen und verrät nicht, ob ein Konto existiert", async () => {
    createTeacher({ username: "frau.beispiel", displayName: "Frau Beispiel", role: "teacher", passwordHash: await hashPassword("richtiges-passwort-99") });
    const unknown = await attemptLogin("gibt.es.nicht", "irgendwas-langes");
    const wrong = await attemptLogin("frau.beispiel", "falsches-passwort");
    expect(unknown).toEqual(wrong); // identische Antwort
    expect((await attemptLogin("Frau.Beispiel", "richtiges-passwort-99")).ok).toBe(true);
    for (let i = 0; i < 5; i++) await attemptLogin("frau.beispiel", "falsch");
    const locked = await attemptLogin("frau.beispiel", "richtiges-passwort-99");
    expect(locked).toEqual({ ok: false, locked: true });
  }, 20_000);
});
