import { describe, expect, it } from "vitest";
import { formatClock, getStage, MINUTE, phasePlan } from "@/lib/phases";
import { SEGMENTS } from "@/lib/compass";

const D = 55 * MINUTE;

describe("Phasensteuerung der 55-Minuten-Stunde", () => {
  it.each([
    [0, "ziel"],
    [4.9, "ziel"],
    [5, "planen"],
    [9.9, "planen"],
    [10, "steuern"],
    [44.9, "steuern"],
    [45, "reflexion"],
    [54.9, "reflexion"],
    [55, "nachlauf"],
    [70, "nachlauf"],
  ])("Minute %s → %s", (min, stage) => {
    expect(getStage(min * MINUTE, D).stage).toBe(stage);
  });

  it("[T16] jedes der vier Kompasssegmente wird im Stundenverlauf aktiv", () => {
    const seen = new Set<string>();
    for (let m = 0; m < 55; m += 0.5) seen.add(getStage(m * MINUTE, D).stage);
    expect([...seen].sort()).toEqual(SEGMENTS.map((s) => s.id).sort());
  });

  it("Restzeit und Fortschritt sind konsistent", () => {
    const s = getStage(20 * MINUTE, D);
    expect(s.remainingMs).toBe(35 * MINUTE);
    expect(s.progress).toBeGreaterThan(0);
    expect(s.progress).toBeLessThan(1);
  });

  it("[T09] die Phase hängt nur vom Startzeitpunkt ab (Neuladen ändert nichts)", () => {
    const startedAt = 1_700_000_000_000;
    const now = startedAt + 23 * MINUTE + 17_000;
    const a = getStage(now - startedAt, D);
    const b = getStage(now - startedAt, D); // „nach dem Neuladen“: gleiche Eingaben → gleiches Ergebnis
    expect(a).toEqual(b);
    expect(formatClock(a.remainingMs)).toBe("31:43");
  });

  it("Lehrkraft kann die Reflexion vorziehen", () => {
    expect(getStage(30 * MINUTE, D, 30 * MINUTE).stage).toBe("reflexion");
    expect(getStage(29 * MINUTE, D, 30 * MINUTE).stage).toBe("steuern");
  });

  it("kürzere Stunden werden proportional geplant", () => {
    const p = phasePlan(30 * MINUTE);
    expect(p.zielEnd).toBeLessThan(p.planenEnd);
    expect(p.planenEnd).toBeLessThan(p.reflexionStart);
    expect(p.end).toBe(30 * MINUTE);
  });

  it("negative Zeit (Uhrabweichung) wird abgefangen", () => {
    expect(getStage(-5000, D).stage).toBe("ziel");
  });
});
