import { describe, expect, it } from "vitest";
import { generateCodename } from "@/server/codenames";
import { anonymizeKey, hit, peek } from "@/server/rate-limit";
import { studentActionSchema, joinSchema, teacherLessonActionSchema } from "@/server/schemas";

describe("Codenamen", () => {
  it("[T03] sind neutral und vermeiden bereits vergebene Namen", () => {
    const taken = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const n = generateCodename(taken);
      expect(taken.has(n)).toBe(false);
      taken.add(n);
    }
    expect(taken.size).toBe(2000);
  });
});

describe("Ratenbegrenzung", () => {
  it("begrenzt Anfragen pro Zeitfenster", () => {
    const k = "test:" + Math.random();
    for (let i = 0; i < 3; i++) expect(hit(k, 3, 1000, 0)).toBe(true);
    expect(hit(k, 3, 1000, 10)).toBe(false);
    expect(hit(k, 3, 1000, 2000)).toBe(true);
    expect(peek(k, 2000)).toBe(1);
  });
  it("speichert IP-Adressen nur als gesalzenen Hash", () => {
    const h = anonymizeKey("203.0.113.7");
    expect(h).not.toContain("203.0.113.7");
    expect(h).toBe(anonymizeKey("203.0.113.7"));
  });
});

describe("Eingabevalidierung (zod)", () => {
  it("lehnt unbekannte Aktionen und überlange Eingaben ab", () => {
    expect(studentActionSchema.safeParse({ type: "deleteEverything" }).success).toBe(false);
    expect(studentActionSchema.safeParse({ type: "addStep", text: "x".repeat(5000) }).success).toBe(false);
    expect(studentActionSchema.safeParse({ type: "addStep", text: "Aufgabe 4" }).success).toBe(true);
    expect(teacherLessonActionSchema.safeParse({ type: "message", participantId: "abc", text: "Hallo" }).success).toBe(true);
  });
  it("[T01] der Beitritt akzeptiert nur einen Zifferncode und die Raum-ID – keine weiteren Felder", () => {
    expect(joinSchema.safeParse({ room: "HSXR66MU", code: "123456" }).success).toBe(true);
    expect(joinSchema.safeParse({ room: "HSXR66MU", code: "12345a" }).success).toBe(false);
    const extra = joinSchema.safeParse({ room: "HSXR66MU", code: "123456", name: "Max Mustermann" });
    expect(!extra.success || !("name" in (extra.data as object))).toBe(true);
  });
});
