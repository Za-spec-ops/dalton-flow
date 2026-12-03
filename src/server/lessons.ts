/**
 * Stundenlogik: Start, Beitritt, Beitrittscodes, Schüleraktionen, Lehrkraftaktionen,
 * Snapshots und automatische Löschung. Alle Funktionen akzeptieren `now` (testbar).
 */
import { createHash, randomBytes, randomInt } from "node:crypto";
import { deriveStatus } from "@/lib/compass";
import { getStage, MINUTE } from "@/lib/phases";
import { STRATEGY_BY_ID, strategyOfDay } from "@/lib/strategies";
import type {
  Goal,
  GoalAchieved,
  StudentSnapshot,
  SupportLevel,
  SupportType,
  TeacherParticipantView,
  TeacherSnapshot,
} from "@/lib/types";
import { config } from "./config";
import { generateCodename } from "./codenames";
import type { RoomRecord, TeacherRecord } from "./persistent-store";
import { logSecurityEvent } from "./security-log";
import { sweepRateLimits } from "./rate-limit";
import { emitLessonEvent, runtime, type Lesson, type Participant } from "./runtime-store";

export const FAILED_JOIN_WINDOW_MS = 5 * MINUTE;
export const FAILED_JOIN_THRESHOLD = 60;

export const LIMITS = {
  goalText: 300,
  criterion: 200,
  stepText: 200,
  steps: 15,
  ifThen: 5,
  ifThenText: 200,
  strategies: 10,
  note: 200,
  broadcast: 200,
  message: 200,
};

export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function newId(bytes = 12): string {
  return randomBytes(bytes).toString("base64url");
}

function newJoinCode(avoid: (string | null)[]): string {
  let code: string;
  do {
    code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  } while (avoid.includes(code));
  return code;
}

// ───────────── Lebenszyklus der Stunde ─────────────

/** Löscht eine Stunde mit allen Schülerdaten vollständig aus dem Arbeitsspeicher. */
function purgeLesson(lesson: Lesson, type: "ended" | "reset") {
  const rt = runtime();
  for (const p of lesson.participants.values()) rt.participantIndex.delete(p.tokenHash);
  lesson.participants.clear();
  rt.lessonsByRoom.delete(lesson.roomId);
  emitLessonEvent({ roomId: lesson.roomId, type, scope: "all" });
}

/** Wartung einer einzelnen Stunde: Code-Rotation, Ablauf. @returns Stunde oder null (gelöscht) */
function maintainLesson(lesson: Lesson, now: number): Lesson | null {
  if (now - lesson.startedAt >= lesson.durationMs + lesson.graceMs) {
    purgeLesson(lesson, "ended");
    logSecurityEvent("lesson.ended", undefined, `Raum ${lesson.roomName}: automatisch beendet`);
    return null;
  }
  if (now - lesson.joinCodeRotatedAt >= lesson.rotationMs) {
    lesson.previousJoinCode = lesson.joinCode;
    lesson.previousValidUntil = now + lesson.rotationMs;
    lesson.joinCode = newJoinCode([lesson.joinCode]);
    lesson.joinCodeRotatedAt = now;
    emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "teacher" });
  }
  lesson.failedJoins = lesson.failedJoins.filter((t) => now - t < FAILED_JOIN_WINDOW_MS);
  return lesson;
}

/** Wartung aller Stunden + Aufräumen abgelaufener Lehrkraft-Sessions und Rate-Limit-Zähler. */
export function maintainAll(now = Date.now()) {
  const rt = runtime();
  for (const lesson of [...rt.lessonsByRoom.values()]) maintainLesson(lesson, now);
  const cfg = config();
  for (const [hash, s] of rt.teacherSessions) {
    if (now - s.lastSeen > cfg.teacherIdleMinutes * MINUTE || now - s.createdAt > cfg.teacherAbsoluteHours * 60 * MINUTE)
      rt.teacherSessions.delete(hash);
  }
  sweepRateLimits(now);
}

/** Startet den periodischen Sweeper (idempotent). */
export function ensureSweeper() {
  const rt = runtime();
  if (rt.sweeper) return;
  rt.sweeper = setInterval(() => maintainAll(), 5_000);
  rt.sweeper.unref?.();
}

export function getActiveLesson(roomId: string, now = Date.now()): Lesson | null {
  ensureSweeper();
  const l = runtime().lessonsByRoom.get(roomId);
  return l ? maintainLesson(l, now) : null;
}

export function startLesson(room: RoomRecord, teacher: TeacherRecord, now = Date.now()): Lesson {
  if (getActiveLesson(room.id, now)) throw new LessonError("Für diesen Raum läuft bereits eine Daltonstunde.", "already-running");
  const cfg = config();
  const lesson: Lesson = {
    id: newId(16),
    roomId: room.id,
    roomPublicId: room.publicId,
    roomName: room.name,
    startedBy: teacher.id,
    startedAt: now,
    durationMs: cfg.lessonMinutes * MINUTE,
    graceMs: cfg.graceMinutes * MINUTE,
    reflectionForcedAtMs: null,
    joinCode: newJoinCode([]),
    previousJoinCode: null,
    previousValidUntil: 0,
    joinCodeRotatedAt: now,
    rotationMs: cfg.joinCodeRotationMinutes * MINUTE,
    broadcast: null,
    strategyOfDayId: strategyOfDay(new Date(now)),
    participants: new Map(),
    failedJoins: [],
    securityNotice: null,
  };
  runtime().lessonsByRoom.set(room.id, lesson);
  ensureSweeper();
  logSecurityEvent("lesson.started", teacher.username, `Raum ${room.name}`);
  emitLessonEvent({ roomId: room.id, type: "changed", scope: "all" });
  return lesson;
}

export function endLesson(roomId: string, actor?: string, now = Date.now()): boolean {
  const lesson = getActiveLesson(roomId, now);
  if (!lesson) return false;
  purgeLesson(lesson, "ended");
  logSecurityEvent("lesson.ended", actor, `Raum ${lesson.roomName}: manuell beendet`);
  return true;
}

/** Zurücksetzen = alle Schülerdaten löschen und sofort eine frische Stunde mit neuen Codes starten. */
export function resetLesson(room: RoomRecord, teacher: TeacherRecord, now = Date.now()): Lesson {
  const old = getActiveLesson(room.id, now);
  if (old) purgeLesson(old, "reset");
  logSecurityEvent("lesson.reset", teacher.username, `Raum ${room.name}`);
  return startLesson(room, teacher, now);
}

export class LessonError extends Error {
  constructor(
    message: string,
    public code: string,
    public status = 400,
  ) {
    super(message);
  }
}

// ───────────── Beitritt (Schüler:innen) ─────────────

export interface JoinResult {
  lesson: Lesson;
  participant: Participant;
  token: string;
}

export function joinLesson(room: RoomRecord, code: string, now = Date.now()): JoinResult {
  const lesson = getActiveLesson(room.id, now);
  if (!lesson) throw new LessonError("In diesem Raum läuft gerade keine Daltonstunde.", "no-lesson", 404);
  if (now - lesson.startedAt >= lesson.durationMs)
    throw new LessonError("Die Daltonstunde ist bereits zu Ende.", "lesson-over", 410);

  const c = code.replace(/\s+/g, "");
  const valid =
    c === lesson.joinCode || (lesson.previousJoinCode !== null && c === lesson.previousJoinCode && now < lesson.previousValidUntil);

  if (!valid) {
    lesson.failedJoins.push(now);
    if (lesson.failedJoins.length >= FAILED_JOIN_THRESHOLD) {
      // Schutz gegen Erraten: Code sofort erneuern, alten ungültig machen, Lehrkraft informieren.
      lesson.joinCode = newJoinCode([lesson.joinCode, lesson.previousJoinCode]);
      lesson.previousJoinCode = null;
      lesson.previousValidUntil = 0;
      lesson.joinCodeRotatedAt = now;
      lesson.failedJoins = [];
      lesson.securityNotice =
        "Ungewöhnlich viele falsche Beitrittscodes – der Code wurde automatisch erneuert. Bitte den neuen Code anzeigen.";
      logSecurityEvent("join.ratelimited", undefined, `Raum ${lesson.roomName}: Code nach Fehlversuchen erneuert`);
      emitLessonEvent({ roomId: room.id, type: "changed", scope: "teacher" });
    }
    throw new LessonError("Der Code stimmt nicht. Schau noch einmal an die Tafel.", "invalid-code", 403);
  }

  if (lesson.participants.size >= config().maxParticipants)
    throw new LessonError("Die Stunde ist voll. Bitte wende dich an deine Lehrkraft.", "full", 409);

  const taken = new Set([...lesson.participants.values()].map((p) => p.codename));
  const token = randomBytes(32).toString("base64url");
  const p: Participant = {
    id: newId(9),
    tokenHash: sha256(token),
    codename: generateCodename(taken),
    joinedAt: now,
    updatedAt: now,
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
  lesson.participants.set(p.id, p);
  runtime().participantIndex.set(p.tokenHash, { roomId: room.id, participantId: p.id });
  emitLessonEvent({ roomId: room.id, type: "changed", scope: "teacher" });
  return { lesson, participant: p, token };
}

export function getParticipantByToken(token: string | undefined, now = Date.now()): { lesson: Lesson; participant: Participant } | null {
  if (!token || token.length < 20 || token.length > 100) return null;
  const rt = runtime();
  const hash = sha256(token);
  const ref = rt.participantIndex.get(hash);
  if (!ref) return null;
  const lesson = getActiveLesson(ref.roomId, now);
  const participant = lesson?.participants.get(ref.participantId);
  if (!lesson || !participant || participant.tokenHash !== hash) {
    rt.participantIndex.delete(hash);
    return null;
  }
  return { lesson, participant };
}

/** „Stunde verlassen“: Eigene Daten sofort löschen. */
export function leaveLesson(token: string | undefined): boolean {
  const found = getParticipantByToken(token);
  if (!found) return false;
  removeParticipant(found.lesson, found.participant.id);
  return true;
}

function removeParticipant(lesson: Lesson, participantId: string) {
  const p = lesson.participants.get(participantId);
  if (!p) return;
  runtime().participantIndex.delete(p.tokenHash);
  lesson.participants.delete(participantId);
  emitLessonEvent({ roomId: lesson.roomId, type: "removed", scope: participantId });
}

// ───────────── Schüleraktionen ─────────────

export type StudentAction =
  | { type: "setSupportLevel"; level: SupportLevel }
  | { type: "setGoal"; goal: Goal }
  | {
      type: "setPlan";
      steps: { id?: string; text: string; done?: boolean; minutes?: number | null }[];
      ifThen: { when: string; then: string }[];
      strategyIds: string[];
      confirm: boolean;
    }
  | { type: "toggleStep"; stepId: string; done: boolean }
  | { type: "addStep"; text: string }
  | { type: "requestSupport"; supportType: SupportType; note: string }
  | { type: "cancelSupport" }
  | { type: "completeReflection"; goalAchieved: GoalAchieved; wantsSupportNext: boolean }
  | { type: "dismissTeacherMessage" }
  | { type: "setShareConcentration"; share: boolean };

const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

export function applyStudentAction(lesson: Lesson, p: Participant, a: StudentAction, now = Date.now()) {
  switch (a.type) {
    case "setSupportLevel":
      p.supportLevel = a.level;
      break;
    case "setGoal": {
      const text = clean(a.goal.text, LIMITS.goalText);
      if (!text) throw new LessonError("Bitte formuliere ein Ziel.", "invalid");
      p.goal = {
        category: a.goal.category,
        text,
        criterion: clean(a.goal.criterion, LIMITS.criterion),
        plannedMinutes: a.goal.plannedMinutes,
        concentration: a.goal.concentration,
        shareConcentration: a.goal.shareConcentration,
      };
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
          return { id: existing?.id ?? newId(6), text: s.text, done: s.done ?? existing?.done ?? false, minutes: s.minutes ?? null };
        });
      p.ifThen = a.ifThen
        .map((x) => ({ when: clean(x.when, LIMITS.ifThenText), then: clean(x.then, LIMITS.ifThenText) }))
        .filter((x) => x.when && x.then)
        .slice(0, LIMITS.ifThen)
        .map((x) => ({ id: newId(6), ...x }));
      p.strategyIds = [...new Set(a.strategyIds.filter((id) => id in STRATEGY_BY_ID))].slice(0, LIMITS.strategies);
      if (a.confirm) {
        if (p.steps.length === 0) throw new LessonError("Lege mindestens einen Arbeitsschritt an.", "invalid");
        p.planConfirmed = true;
      }
      break;
    }
    case "toggleStep": {
      const step = p.steps.find((s) => s.id === a.stepId);
      if (!step) throw new LessonError("Arbeitsschritt nicht gefunden.", "not-found", 404);
      step.done = a.done;
      break;
    }
    case "addStep": {
      const text = clean(a.text, LIMITS.stepText);
      if (!text) throw new LessonError("Bitte beschreibe den Schritt.", "invalid");
      if (p.steps.length >= LIMITS.steps) throw new LessonError(`Maximal ${LIMITS.steps} Schritte.`, "invalid");
      p.steps.push({ id: newId(6), text, done: false, minutes: null });
      break;
    }
    case "requestSupport":
      p.support = { status: "requested", type: a.supportType, note: clean(a.note, LIMITS.note), requestedAt: now, acknowledgedAt: null };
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
      if (p.goal) p.goal.shareConcentration = a.share;
      break;
  }
  p.updatedAt = now;
  emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "teacher" });
}

// ───────────── Lehrkraftaktionen ─────────────

export type TeacherLessonAction =
  | { type: "startReflection" }
  | { type: "broadcast"; text: string }
  | { type: "clearBroadcast" }
  | { type: "rotateCode" }
  | { type: "dismissNotice" }
  | { type: "ackSupport"; participantId: string }
  | { type: "resolveSupport"; participantId: string }
  | { type: "message"; participantId: string; text: string }
  | { type: "removeParticipant"; participantId: string };

export function applyTeacherAction(lesson: Lesson, a: TeacherLessonAction, now = Date.now()) {
  const participant = "participantId" in a ? lesson.participants.get(a.participantId) : undefined;
  if ("participantId" in a && !participant) throw new LessonError("Teilnehmer:in nicht (mehr) in der Stunde.", "not-found", 404);

  switch (a.type) {
    case "startReflection": {
      const elapsed = now - lesson.startedAt;
      lesson.reflectionForcedAtMs = Math.min(elapsed, lesson.durationMs);
      emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "all" });
      return;
    }
    case "broadcast": {
      const text = clean(a.text, LIMITS.broadcast);
      if (!text) throw new LessonError("Der Impuls ist leer.", "invalid");
      lesson.broadcast = { text, at: now };
      emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "all" });
      return;
    }
    case "clearBroadcast":
      lesson.broadcast = null;
      emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "all" });
      return;
    case "rotateCode":
      lesson.previousJoinCode = null;
      lesson.previousValidUntil = 0;
      lesson.joinCode = newJoinCode([lesson.joinCode]);
      lesson.joinCodeRotatedAt = now;
      emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "teacher" });
      return;
    case "dismissNotice":
      lesson.securityNotice = null;
      emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: "teacher" });
      return;
    case "ackSupport":
      if (participant!.support.status === "none") throw new LessonError("Keine offene Anfrage.", "invalid");
      participant!.support = { ...participant!.support, status: "acknowledged", acknowledgedAt: now };
      break;
    case "resolveSupport":
      participant!.support = { status: "none", type: null, note: "", requestedAt: null, acknowledgedAt: null };
      break;
    case "message": {
      const text = clean(a.text, LIMITS.message);
      if (!text) throw new LessonError("Die Nachricht ist leer.", "invalid");
      // Keine Historie: Es existiert immer nur die jeweils letzte Nachricht.
      participant!.teacherMessage = { text, at: now };
      break;
    }
    case "removeParticipant":
      removeParticipant(lesson, participant!.id);
      return;
  }
  emitLessonEvent({ roomId: lesson.roomId, type: "changed", scope: participant!.id });
}

// ───────────── Snapshots (Datenminimierung pro Empfänger) ─────────────

export function toStudentSnapshot(lesson: Lesson, p: Participant, now = Date.now()): StudentSnapshot {
  return {
    serverNow: now,
    lesson: {
      id: lesson.id,
      roomName: lesson.roomName,
      roomPublicId: lesson.roomPublicId,
      startedAt: lesson.startedAt,
      durationMs: lesson.durationMs,
      graceMs: lesson.graceMs,
      reflectionForcedAtMs: lesson.reflectionForcedAtMs,
      broadcast: lesson.broadcast,
      strategyOfDayId: lesson.strategyOfDayId,
    },
    me: {
      codename: p.codename,
      supportLevel: p.supportLevel,
      goal: p.goal,
      steps: p.steps,
      ifThen: p.ifThen,
      strategyIds: p.strategyIds,
      planConfirmed: p.planConfirmed,
      support: p.support,
      reflection: p.reflection,
      teacherMessage: p.teacherMessage,
    },
  };
}

/** Was die Lehrkraft sieht: bewusst OHNE Wenn-dann-Pläne, Strategiewahl, Reflexionsinhalte. */
export function toTeacherParticipant(p: Participant): TeacherParticipantView {
  const next = p.steps.find((s) => !s.done);
  return {
    id: p.id,
    codename: p.codename,
    status: deriveStatus({
      hasGoal: !!p.goal,
      planConfirmed: p.planConfirmed,
      supportStatus: p.support.status,
      reflectionDone: p.reflection.done,
    }),
    goal: p.goal
      ? { category: p.goal.category, text: p.goal.text, criterion: p.goal.criterion, plannedMinutes: p.goal.plannedMinutes }
      : null,
    concentration: p.goal?.shareConcentration ? p.goal.concentration : null,
    steps: p.steps,
    currentStep: next?.text ?? null,
    stepsDone: p.steps.filter((s) => s.done).length,
    stepsTotal: p.steps.length,
    support: p.support,
    reflection: { done: p.reflection.done, wantsSupportNext: p.reflection.wantsSupportNext },
    hasMessage: !!p.teacherMessage,
    joinedAt: p.joinedAt,
    updatedAt: p.updatedAt,
  };
}

export function toTeacherSnapshot(room: RoomRecord, lesson: Lesson | null, now = Date.now()): TeacherSnapshot {
  if (!lesson) return { serverNow: now, room: { id: room.id, publicId: room.publicId, name: room.name }, lesson: null };
  const participants = [...lesson.participants.values()].map(toTeacherParticipant);
  const counts: Record<GoalAchieved, number> = { ja: 0, teilweise: 0, nein: 0 };
  for (const p of lesson.participants.values()) if (p.reflection.goalAchieved) counts[p.reflection.goalAchieved]++;
  return {
    serverNow: now,
    room: { id: room.id, publicId: room.publicId, name: room.name },
    lesson: {
      id: lesson.id,
      startedAt: lesson.startedAt,
      durationMs: lesson.durationMs,
      graceMs: lesson.graceMs,
      reflectionForcedAtMs: lesson.reflectionForcedAtMs,
      joinCode: lesson.joinCode,
      joinCodeExpiresAt: lesson.joinCodeRotatedAt + lesson.rotationMs,
      broadcast: lesson.broadcast,
      participants,
      goalAchievedCounts: counts,
      securityNotice: lesson.securityNotice,
    },
  };
}

/** Öffentlicher Raumstatus (für QR-Einstieg): nur Name und ob eine Stunde läuft. */
export function publicRoomStatus(room: RoomRecord, now = Date.now()) {
  const lesson = getActiveLesson(room.id, now);
  const stage = lesson ? getStage(now - lesson.startedAt, lesson.durationMs, lesson.reflectionForcedAtMs).stage : null;
  return { name: room.name, publicId: room.publicId, active: !!lesson && stage !== "nachlauf" };
}
