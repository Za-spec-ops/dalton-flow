"use client";
/**
 * Lokale Daltonstunde für die statische Version (z. B. GitHub Pages).
 * - Kein Server, keine Übermittlung: Ziel, Plan und Reflexion liegen nur im localStorage dieses Geräts.
 * - Die Uhr läuft ab der eingegebenen Startzeit; nach Stundenende + 10 min Nachlauf wird alles gelöscht.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearAllDrafts, sweepExpiredLocalData } from "@/lib/local";
import {
  applyLocalAction,
  clearLocalLesson,
  createLocalLesson,
  isExpired,
  loadLocalLesson,
  LocalLessonError,
  rerollCodename,
  saveLocalLesson,
  toLocalSnapshot,
  type LocalLesson,
} from "@/lib/local-lesson";
import type { StudentAction } from "@/server/lessons";
import { Ctx, type EndReason, type Status, type StudentCtx } from "./student-context";

export function LocalStudentProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [lesson, setLesson] = useState<LocalLesson | null>(null);
  const [endReason, setEndReason] = useState<EndReason | null>(null);

  const end = useCallback((reason: EndReason) => {
    clearLocalLesson();
    clearAllDrafts();
    setLesson(null);
    setEndReason(reason);
    setStatus("ended");
  }, []);

  // Erstes Laden: vorhandene Stunde auf diesem Gerät fortsetzen
  useEffect(() => {
    sweepExpiredLocalData();
    const l = loadLocalLesson();
    setLesson(l);
    setStatus(l ? "ready" : "no-session");
  }, []);

  // Automatisches Löschen nach Stundenende + Nachlauf
  useEffect(() => {
    if (status !== "ready" || !lesson) return;
    const id = setInterval(() => {
      if (isExpired(lesson)) end("ended");
    }, 15_000);
    return () => clearInterval(id);
  }, [status, lesson, end]);

  // Mehrere Tabs auf demselben Gerät synchron halten
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "df.lesson") return;
      const l = loadLocalLesson();
      setLesson(l);
      setStatus(l ? "ready" : "no-session");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const start = useCallback((startedAt: number, durationMin: number) => {
    clearAllDrafts();
    const l = createLocalLesson(startedAt, durationMin);
    setEndReason(null);
    setLesson(l);
    setStatus("ready");
  }, []);

  const act = useCallback(
    async (a: StudentAction): Promise<string | null> => {
      const current = loadLocalLesson();
      if (!current) {
        end("ended");
        return "Die Stunde ist beendet.";
      }
      try {
        const next = applyLocalAction(current, a);
        saveLocalLesson(next);
        setLesson(next);
        return null;
      } catch (e) {
        return e instanceof LocalLessonError ? e.message : "Speichern fehlgeschlagen.";
      }
    },
    [end],
  );

  const newCodename = useCallback(() => {
    const current = loadLocalLesson();
    if (!current) return;
    const next = rerollCodename(current);
    saveLocalLesson(next);
    setLesson(next);
  }, []);

  const restart = useCallback(() => {
    setEndReason(null);
    setStatus(loadLocalLesson() ? "ready" : "no-session");
  }, []);

  const leave = useCallback(async () => end("left"), [end]);
  const refresh = useCallback(async () => {
    const l = loadLocalLesson();
    if (l) setLesson(l);
  }, []);

  const snap = useMemo(() => (lesson ? toLocalSnapshot(lesson) : null), [lesson]);

  const value = useMemo<StudentCtx>(
    () => ({ status, snap, endReason, online: true, pending: 0, serverNow: () => Date.now(), act, leave, refresh, start, newCodename, restart }),
    [status, snap, endReason, act, leave, refresh, start, newCodename, restart],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
