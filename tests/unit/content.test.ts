import { describe, expect, it } from "vitest";
import { SEGMENTS, isSegmentId, deriveStatus } from "@/lib/compass";
import { CATEGORIES, STRATEGIES, STRATEGY_BY_ID, strategiesForSegment, strategyOfDay } from "@/lib/strategies";
import { SITUATIONS, situationsForSegment } from "@/lib/recommend";
import { SOURCES } from "@/lib/sources";
import { TRAININGS } from "@/lib/trainings";
import { SUPPORT_TYPES } from "@/lib/types";
import { coachHint } from "@/lib/coach";

describe("Dalton-Kompass", () => {
  it("[T16] hat genau vier Segmente in der richtigen Reihenfolge und mit Leitfragen", () => {
    expect(SEGMENTS.map((s) => s.title)).toEqual(["Ziel setzen", "Planen und handeln", "Lernen steuern", "Reflektieren"]);
    expect(SEGMENTS.map((s) => s.question)).toEqual([
      "Was möchte ich erreichen?",
      "Wie gehe ich vor?",
      "Was hilft mir, wenn es schwierig wird?",
      "Was nehme ich für das nächste Mal mit?",
    ]);
    for (const s of SEGMENTS) {
      expect(s.route).toMatch(/^\/lernen\//);
      expect(s.selfQuestions.length).toBeGreaterThanOrEqual(2);
    }
  });
  it("leitet den Status für das Dashboard korrekt ab", () => {
    expect(deriveStatus({ hasGoal: false, planConfirmed: false, supportStatus: "none", reflectionDone: false })).toBe("ziel-offen");
    expect(deriveStatus({ hasGoal: true, planConfirmed: false, supportStatus: "none", reflectionDone: false })).toBe("plant");
    expect(deriveStatus({ hasGoal: true, planConfirmed: true, supportStatus: "none", reflectionDone: false })).toBe("arbeitet");
    expect(deriveStatus({ hasGoal: true, planConfirmed: true, supportStatus: "requested", reflectionDone: false })).toBe("braucht-unterstuetzung");
    expect(deriveStatus({ hasGoal: true, planConfirmed: true, supportStatus: "acknowledged", reflectionDone: false })).toBe("unterstuetzung-aufgenommen");
    expect(deriveStatus({ hasGoal: true, planConfirmed: true, supportStatus: "none", reflectionDone: true })).toBe("reflexion-abgeschlossen");
  });
});

describe("[T17] Lernstrategien sind korrekt den Kompasssegmenten zugeordnet", () => {
  it("jede Strategie hat gültige Segmente, Kategorie, Quellen und die Abschnitte 1–5 (Abschnitt 6 Reflexion ist eine gemeinsame Komponente)", () => {
    const ids = new Set<string>();
    for (const s of STRATEGIES) {
      expect(ids.has(s.id), `doppelte ID ${s.id}`).toBe(false);
      ids.add(s.id);
      expect(s.segments.length).toBeGreaterThan(0);
      for (const seg of s.segments) expect(isSegmentId(seg), `${s.id}: ${seg}`).toBe(true);
      expect(s.categories.length).toBeGreaterThan(0);
      for (const c of s.categories) expect(CATEGORIES.some((x) => x.id === c)).toBe(true);
      for (const src of s.sources) expect(src in SOURCES, `${s.id}: Quelle ${src}`).toBe(true);
      expect(s.what.length).toBeGreaterThan(10);
      expect(s.why.length).toBeGreaterThan(10);
      expect(s.when.length).toBeGreaterThan(0);
      expect(s.how.length).toBeGreaterThan(0);
      expect(s.practice).toBeTruthy();
      expect(["hoch", "mittel", "begrenzt", "gestaltung"]).toContain(s.evidence);
    }
  });
  it("jedes Segment und jede Kategorie A–F hat Strategien", () => {
    for (const seg of SEGMENTS) expect(strategiesForSegment(seg.id).length, seg.id).toBeGreaterThanOrEqual(5);
    for (const c of CATEGORIES) expect(STRATEGIES.filter((s) => s.categories.includes(c.id)).length, c.id).toBeGreaterThan(0);
  });
  it("Kategorie-Segment-Zuordnung ist inhaltlich plausibel", () => {
    const has = (id: string, seg: string) => STRATEGY_BY_ID[id].segments.includes(seg as never);
    expect(has("smart-ziele", "ziel")).toBe(true);
    expect(has("wenn-dann-plaene", "planen")).toBe(true);
    expect(has("aufgaben-zerlegen", "planen")).toBe(true);
    expect(has("hilfekette", "steuern")).toBe(true);
    expect(has("zielerreichung-reflektieren", "reflexion")).toBe(true);
  });
  it("Empfehlungen, Hilfe-Typen und Trainings verweisen nur auf existierende Strategien", () => {
    for (const sit of SITUATIONS) for (const id of sit.strategyIds) expect(STRATEGY_BY_ID[id], `${sit.id} → ${id}`).toBeTruthy();
    for (const t of SUPPORT_TYPES) for (const id of t.selfHelp) expect(STRATEGY_BY_ID[id], `${t.id} → ${id}`).toBeTruthy();
    for (const t of TRAININGS) {
      for (const id of t.strategyIds) expect(STRATEGY_BY_ID[id], `${t.id} → ${id}`).toBeTruthy();
      for (const src of t.sources) expect(src in SOURCES).toBe(true);
    }
    for (const seg of SEGMENTS) expect(situationsForSegment(seg.id).length).toBeGreaterThan(0);
  });
  it("es gibt die sechs geforderten Trainings", () => {
    expect(TRAININGS).toHaveLength(6);
  });
  it("Strategie des Tages ist deterministisch und gültig", () => {
    const d = new Date("2026-03-02T08:00:00Z");
    expect(strategyOfDay(d)).toBe(strategyOfDay(d));
    expect(STRATEGY_BY_ID[strategyOfDay(d)]).toBeTruthy();
  });
});

describe("Lerncoach – Fading", () => {
  const base = { stage: "steuern" as const, remainingMs: 25 * 60_000, hasGoal: true, planConfirmed: true, stepsDone: 1, stepsTotal: 4, nextStep: "Aufgabe 3" };
  it("gibt auf Stufe „angeleitet“ mehr Hinweise als auf „selbstständig“", () => {
    expect(coachHint({ ...base, supportLevel: "angeleitet" })).not.toBeNull();
    expect(coachHint({ ...base, supportLevel: "selbststaendig" })).toBeNull();
  });
});
