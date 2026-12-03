/**
 * Zeitmodell der Daltonstunde. Reine Funktionen ohne Seiteneffekte –
 * identisch auf Server und Client nutzbar und vollständig getestet.
 *
 * Standard (55 min):  0–5 Ziel · 5–10 Planen · 10–45 Steuern · 45–55 Reflexion · danach Nachlauf
 */
import type { SegmentId } from "./compass";

export const MINUTE = 60_000;

export type LessonStage = SegmentId | "nachlauf";

export interface StageInfo {
  stage: LessonStage;
  elapsedMs: number;
  /** verbleibende Zeit bis zum regulären Stundenende (>= 0) */
  remainingMs: number;
  /** Beginn und Ende der aktuellen Phase relativ zum Stundenstart */
  phaseStartMs: number;
  phaseEndMs: number;
  /** Fortschritt 0..1 über die gesamte Stunde */
  progress: number;
}

export interface PhasePlan {
  zielEnd: number;
  planenEnd: number;
  reflexionStart: number;
  end: number;
}

/** Phasengrenzen. Bei kürzeren Stunden werden die Fenster proportional verkleinert. */
export function phasePlan(durationMs: number): PhasePlan {
  const base = 55 * MINUTE;
  const f = Math.min(1, durationMs / base);
  const zielEnd = Math.round(5 * MINUTE * f);
  const planenEnd = Math.round(10 * MINUTE * f);
  const reflexionStart = Math.max(planenEnd, durationMs - Math.round(10 * MINUTE * f));
  return { zielEnd, planenEnd, reflexionStart, end: durationMs };
}

/**
 * @param elapsedMs Zeit seit Stundenstart
 * @param durationMs reguläre Stundenlänge
 * @param reflectionForcedAtMs Falls die Lehrkraft die Reflexion vorgezogen hat: Zeitpunkt (relativ zum Start)
 */
export function getStage(elapsedMs: number, durationMs: number, reflectionForcedAtMs: number | null = null): StageInfo {
  const e = Math.max(0, elapsedMs);
  const plan = phasePlan(durationMs);
  const reflexionStart =
    reflectionForcedAtMs !== null ? Math.min(plan.reflexionStart, Math.max(0, reflectionForcedAtMs)) : plan.reflexionStart;

  let stage: LessonStage;
  let phaseStartMs: number;
  let phaseEndMs: number;

  if (e >= durationMs) {
    stage = "nachlauf";
    phaseStartMs = durationMs;
    phaseEndMs = durationMs;
  } else if (e >= reflexionStart) {
    stage = "reflexion";
    phaseStartMs = reflexionStart;
    phaseEndMs = durationMs;
  } else if (e >= plan.planenEnd) {
    stage = "steuern";
    phaseStartMs = plan.planenEnd;
    phaseEndMs = reflexionStart;
  } else if (e >= plan.zielEnd) {
    stage = "planen";
    phaseStartMs = plan.zielEnd;
    phaseEndMs = plan.planenEnd;
  } else {
    stage = "ziel";
    phaseStartMs = 0;
    phaseEndMs = plan.zielEnd;
  }

  return {
    stage,
    elapsedMs: e,
    remainingMs: Math.max(0, durationMs - e),
    phaseStartMs,
    phaseEndMs,
    progress: Math.min(1, e / durationMs),
  };
}

/** mm:ss bzw. „x Min.“ – ruhige, gut lesbare Zeitangabe */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatMinutes(ms: number): string {
  const m = Math.max(0, Math.ceil(ms / MINUTE));
  return m === 1 ? "1 Minute" : `${m} Minuten`;
}
