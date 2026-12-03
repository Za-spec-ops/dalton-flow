import { afterEach, describe, expect, it } from "vitest";
import { ensureBootstrapAdmin } from "@/server/bootstrap";
import { listTeachers } from "@/server/persistent-store";
import { verifyPassword } from "@/server/passwords";
import { freshEnvironment, makeTeacher } from "./helpers";

describe("Erstes Administrationskonto über Umgebungsvariablen", () => {
  afterEach(() => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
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
