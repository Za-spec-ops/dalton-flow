import { afterEach, describe, expect, it } from "vitest";
import { ensureBootstrapAdmin, ensureBootstrapRoom, roomIdFromSeed } from "@/server/bootstrap";
import { listRooms, listTeachers } from "@/server/persistent-store";
import { verifyPassword } from "@/server/passwords";
import { freshEnvironment, makeTeacher } from "./helpers";

describe("Erstes Administrationskonto über Umgebungsvariablen", () => {
  afterEach(() => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
    delete process.env.DEFAULT_ROOM_NAME;
    delete process.env.ROOM_SEED;
  });

  it("legt das Konto nur an, wenn noch keines existiert", async () => {
    freshEnvironment();
    process.env.ADMIN_USERNAME = "Schulleitung";
    process.env.ADMIN_PASSWORD = "Herbstlaub-im-Wind-42";
    await ensureBootstrapAdmin();
    const all = listTeachers();
    expect(all).toHaveLength(1);
    expect(all[0].username).toBe("schulleitung");
    expect(all[0].role).toBe("admin");
    expect(await verifyPassword("Herbstlaub-im-Wind-42", all[0].passwordHash)).toBe(true);
    await ensureBootstrapAdmin(); // zweiter Start: keine Änderung
    expect(listTeachers()).toHaveLength(1);
  }, 20_000);

  it("überschreibt nie bestehende Konten und ignoriert schwache Passwörter", async () => {
    freshEnvironment();
    process.env.ADMIN_USERNAME = "admin";
    process.env.ADMIN_PASSWORD = "kurz";
    await ensureBootstrapAdmin();
    expect(listTeachers()).toHaveLength(0);
    makeTeacher();
    process.env.ADMIN_PASSWORD = "Herbstlaub-im-Wind-42";
    await ensureBootstrapAdmin();
    expect(listTeachers().map((t) => t.role)).toEqual(["teacher"]);
  });
});

describe("Standardraum für Hosting ohne Festplatte (Render Free)", () => {
  afterEach(() => {
    for (const k of ["ADMIN_USERNAME", "ADMIN_PASSWORD", "DEFAULT_ROOM_NAME", "ROOM_SEED"]) delete process.env[k];
  });

  it("legt nach jedem (simulierten) Neustart denselben Raumcode an – QR-Plakate bleiben gültig", async () => {
    process.env.ADMIN_USERNAME = "lehrkraft";
    process.env.ADMIN_PASSWORD = "Herbstlaub-im-Wind-42";
    process.env.DEFAULT_ROOM_NAME = "Daltonstunde";
    process.env.ROOM_SEED = "ein-langer-geheimer-startwert-123";
    const codes: string[] = [];
    for (let i = 0; i < 2; i++) {
      freshEnvironment(); // leerer Datenordner wie nach einem Neustart im Free-Plan
      await ensureBootstrapAdmin();
      ensureBootstrapRoom();
      ensureBootstrapRoom(); // idempotent
      const rooms = listRooms();
      expect(rooms).toHaveLength(1);
      expect(rooms[0].name).toBe("Daltonstunde");
      expect(rooms[0].ownerId).toBe(listTeachers()[0].id);
      codes.push(rooms[0].publicId);
    }
    expect(codes[0]).toBe(codes[1]);
    expect(codes[0]).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    expect(roomIdFromSeed("anderer-startwert-0000")).not.toBe(codes[0]);
  }, 30_000);

  it("ohne ausreichend langen ROOM_SEED wird kein Raum angelegt", async () => {
    freshEnvironment();
    process.env.ADMIN_USERNAME = "lehrkraft";
    process.env.ADMIN_PASSWORD = "Herbstlaub-im-Wind-42";
    process.env.DEFAULT_ROOM_NAME = "Daltonstunde";
    process.env.ROOM_SEED = "kurz";
    await ensureBootstrapAdmin();
    ensureBootstrapRoom();
    expect(listRooms()).toHaveLength(0);
  }, 20_000);
});
