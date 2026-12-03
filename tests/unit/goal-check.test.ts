import { describe, expect, it } from "vitest";
import { checkGoal } from "@/lib/goal-check";

describe("Zielcheck", () => {
  it("leeres Ziel", () => {
    expect(checkGoal("").quality).toBe("leer");
  });
  it("vage Ziele werden erkannt und mit Hilfsfragen beantwortet", () => {
    const r = checkGoal("Ich mache Mathe");
    expect(r.quality).toBe("vage");
    expect(r.questions.length).toBeGreaterThan(0);
    expect(r.questions.length).toBeLessThanOrEqual(2);
  });
  it("konkrete, überprüfbare Ziele werden bestätigt", () => {
    const r = checkGoal("Ich bearbeite die Aufgaben 3 bis 6 auf S. 84 und vergleiche mit den Lösungen.");
    expect(r.checks.konkret).toBe(true);
    expect(r.checks.handlung).toBe(true);
    expect(r.quality === "konkret" || r.quality === "auf-dem-weg").toBe(true);
  });
  it("ein separates Erfolgskriterium macht das Ziel überprüfbar", () => {
    const r = checkGoal("Ich wiederhole die Vokabeln aus Unit 3", "wenn ich 25 von 30 ohne Nachsehen kann");
    expect(r.checks.ueberpruefbar).toBe(true);
  });
  it("die Rückmeldung bewertet nie die Person", () => {
    for (const t of ["lernen", "Ich mache was", "Aufgabe 4 rechnen und kontrollieren"]) {
      expect(checkGoal(t).message).not.toMatch(/schlecht|falsch|dumm|faul/i);
    }
  });
});
