"use client";
/**
 * Lokale Daltonstunde (statische Version ohne Server).
 * Die Stunde liegt nur im localStorage dieses Geräts und wird nach Stundenende + Nachlauf gelöscht.
 * Die Aktionslogik entspricht der Serverlogik (src/server/lessons.ts), ohne Übermittlung.
 */
import { MINUTE } from "./phases";
import { STRATEGY_BY_ID, strategyOfDay } from "./strategies";
import type { ParticipantSelf, StudentSnapshot } from "./types";
import type { StudentAction } from "@/server/lessons";
import { localGet, localRemove, localSet } from "./local";
import { makeCodename } from "./codenames";

const KEY = "df.lesson";
export const LOCAL_GRACE_MS = 10 * MINUTE;

const LIMITS = { goalText: 300, criterion: 200, stepText: 200, steps: 15, ifThen: 5, ifThenText: 200, strategies: 10 };

export interface LocalLesson {
  id: string;
  startedAt: number;
  durationMs: number;
  me: ParticipantSelf;
}

const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

/** Zufallszahl in [0, n) aus dem Krypto-Zufall des Browsers */
function browserRandomInt(n: number): number {
  const a = new Uint32Array(1);
  const limit = Math.floor(0x1_0000_0000 / n) * n;
  do crypto.getRandomValues(a);
  while (a[0] >= limit);
  return a[0] % n;
}

/** Zufälliger Codename für diese Stunde (z. B. „Fokusstern-84“) – neu bei jeder Stunde. */
export function newLocalCodename(avoid?: string): string {
  return makeCodename(browserRandomInt, new Set(avoid ? [avoid] : []));
}

function newId(): string {
  try {
    const a = new Uint8Array(6);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return Math.random().toString(16).slice(2, 14);
  }
}

export class LocalLessonError extends Error {}

export function emptySelf(codename: string): ParticipantSelf {
  return {
    codename,
    supportLevel: null,
    goal: null,
    steps: [],
    ifThen: [],
    strategyIds: [],
    planConfirmed: false,
    support: { status: "none", type: null, note: "", requestedAt: null, acknowledgedAt: null },
    reflection: { done: false, goalAchieved: null, wantsSupportNext: false },
    teacherMessage: null,
  };
}

export function isExpired(l: LocalLesson, now = Date.now()): boolean {
  return now - l.startedAt >= l.durationMs + LOCAL_GRACE_MS;
}

export function loadLocalLesson(now = Date.now()): LocalLesson | null {
  const l = localGet<LocalLesson>(KEY);
  if (!l || typeof l.startedAt !== "number" || typeof l.durationMs !== "number" || !l.me) return null;
  if (isExpired(l, now)) {
    localRemove(KEY);
    return null;
  }
  return l;
}

export function saveLocalLesson(l: LocalLesson) {
  localSet(KEY, l);
}

export function clearLocalLesson() {
  localRemove(KEY);
}

export function createLocalLesson(startedAt: number, durationMin: number): LocalLesson {
  const l: LocalLesson = { id: newId(), startedAt, durationMs: Math.round(Math.min(120, Math.max(20, durationMin)) * MINUTE), me: emptySelf(newLocalCodename()) };
  saveLocalLesson(l);
  return l;
}

export function toLocalSnapshot(l: LocalLesson, now = Date.now()): StudentSnapshot {
  return {
    serverNow: now,
    lesson: {
      id: l.id,
      roomName: "DALTON FLOW",
      roomPublicId: `local-${l.id}`,
      startedAt: l.startedAt,
      durationMs: l.durationMs,
      graceMs: LOCAL_GRACE_MS,
      reflectionForcedAtMs: null,
      broadcast: null,
      strategyOfDayId: strategyOfDay(new Date(l.startedAt)),
    },
    me: l.me,
  };
}

/** Anderen Codenamen auslosen (z. B. wenn zwei in der Klasse denselben haben). */
export function rerollCodename(l: LocalLesson): LocalLesson {
  return { ...l, me: { ...l.me, codename: newLocalCodename(l.me.codename) } };
}

/** Wendet eine Aktion auf eine Kopie an (wirft LocalLessonError bei ungültigen Eingaben). */
export function applyLocalAction(l: LocalLesson, a: StudentAction): LocalLesson {
  const p: ParticipantSelf = structuredClone(l.me);
  switch (a.type) {
    case "setSupportLevel":
      p.supportLevel = a.level;
      break;
    case "setGoal": {
      const text = clean(a.goal.text, LIMITS.goalText);
      if (!text) throw new LocalLessonError("Bitte formuliere ein Ziel.");
      p.goal = { ...a.goal, text, criterion: clean(a.goal.criterion, LIMITS.criterion), shareConcentration: false };
      break;
    }
    case "setPlan": {
      const byId = new Map(p.steps.map((s) => [s.id, s]));
      p.steps = a.steps
        .map((s) => ({ ...s, text: clean(s.text, LIMITS.stepText) }))
        .filter((s) => s.text)
        .slice(0, LIMITS.steps)
        .map((s) => {
          const existing = s.id ? byId.get(s.id) : undefined;
          return { id: existing?.id ?? newId(), text: s.text, done: s.done ?? existing?.done ?? false, minutes: s.minutes ?? null };
        });
      p.ifThen = a.ifThen
        .map((x) => ({ when: clean(x.when, LIMITS.ifThenText), then: clean(x.then, LIMITS.ifThenText) }))
        .filter((x) => x.when && x.then)
        .slice(0, LIMITS.ifThen)
        .map((x) => ({ id: newId(), ...x }));
      p.strategyIds = [...new Set(a.strategyIds.filter((id) => id in STRATEGY_BY_ID))].slice(0, LIMITS.strategies);
      if (a.confirm) {
        if (p.steps.length === 0) throw new LocalLessonError("Lege mindestens einen Arbeitsschritt an.");
        p.planConfirmed = true;
      }
      break;
    }
    case "toggleStep": {
      const step = p.steps.find((s) => s.id === a.stepId);
      if (!step) throw new LocalLessonError("Arbeitsschritt nicht gefunden.");
      step.done = a.done;
      break;
    }
    case "addStep": {
      const text = clean(a.text, LIMITS.stepText);
      if (!text) throw new LocalLessonError("Bitte beschreibe den Schritt.");
      if (p.steps.length >= LIMITS.steps) throw new LocalLessonError(`Maximal ${LIMITS.steps} Schritte.`);
      p.steps.push({ id: newId(), text, done: false, minutes: null });
      break;
    }
    case "requestSupport":
      // Ohne Server: nur Merkhilfe auf dem Gerät („Ich melde mich“) – die Notiz wird nicht gespeichert.
      p.support = { status: "requested", type: a.supportType, note: "", requestedAt: Date.now(), acknowledgedAt: null };
      break;
    case "cancelSupport":
      p.support = { status: "none", type: null, note: "", requestedAt: null, acknowledgedAt: null };
      break;
    case "completeReflection":
      p.reflection = { done: true, goalAchieved: a.goalAchieved, wantsSupportNext: a.wantsSupportNext };
      break;
    case "dismissTeacherMessage":
      p.teacherMessage = null;
      break;
    case "setShareConcentration":
      break;
  }
  return { ...l, me: p };
}
