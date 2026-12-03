/**
 * FLÜCHTIGER Laufzeitspeicher (nur Arbeitsspeicher).
 *
 * Hier – und nur hier – liegen Schülerdaten: Codenamen, Ziele, Schritte, Hilfeanfragen.
 * Sie werden nie auf Datenträger geschrieben und mit dem Stundenende gelöscht.
 * Liegt auf globalThis, weil Next.js Route-Module mehrfach instanziieren kann.
 */
import { EventEmitter } from "node:events";
import type { ParticipantSelf, TimedMessage } from "@/lib/types";

export interface Participant extends ParticipantSelf {
  id: string;
  tokenHash: string;
  joinedAt: number;
  updatedAt: number;
}

export interface Lesson {
  id: string;
  roomId: string;
  roomPublicId: string;
  roomName: string;
  startedBy: string;
  startedAt: number;
  durationMs: number;
  graceMs: number;
  reflectionForcedAtMs: number | null;
  joinCode: string;
  previousJoinCode: string | null;
  previousValidUntil: number;
  joinCodeRotatedAt: number;
  rotationMs: number;
  broadcast: TimedMessage | null;
  strategyOfDayId: string;
  participants: Map<string, Participant>;
  /** Zeitstempel fehlgeschlagener Beitrittsversuche (nur Anzahl relevant, keine Herkunft) */
  failedJoins: number[];
  securityNotice: string | null;
}

export interface TeacherSession {
  teacherId: string;
  createdAt: number;
  lastSeen: number;
}

/** Ereignis für Echtzeit-Streams. scope: "all" = alle in der Stunde, "teacher" = nur Lehrkraft, sonst Teilnehmer-ID */
export interface LessonEvent {
  roomId: string;
  type: "changed" | "ended" | "reset" | "removed";
  scope: "all" | "teacher" | string;
}

interface RuntimeState {
  lessonsByRoom: Map<string, Lesson>;
  /** tokenHash → Zuordnung zur Stunde (keine Zuordnung zu realen Personen) */
  participantIndex: Map<string, { roomId: string; participantId: string }>;
  teacherSessions: Map<string, TeacherSession>;
  emitter: EventEmitter;
  sweeper: ReturnType<typeof setInterval> | null;
}

const g = globalThis as unknown as { __daltonRuntime?: RuntimeState };

export function runtime(): RuntimeState {
  if (!g.__daltonRuntime) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(1000);
    g.__daltonRuntime = {
      lessonsByRoom: new Map(),
      participantIndex: new Map(),
      teacherSessions: new Map(),
      emitter,
      sweeper: null,
    };
  }
  return g.__daltonRuntime;
}

export function emitLessonEvent(ev: LessonEvent) {
  runtime().emitter.emit("lesson", ev);
}

export function onLessonEvent(fn: (ev: LessonEvent) => void): () => void {
  const em = runtime().emitter;
  em.on("lesson", fn);
  return () => em.off("lesson", fn);
}

/** Nur für Tests: gesamten Laufzeitzustand verwerfen. */
export function __resetRuntimeForTests() {
  const r = g.__daltonRuntime;
  if (r?.sweeper) clearInterval(r.sweeper);
  r?.emitter.removeAllListeners();
  g.__daltonRuntime = undefined;
}
