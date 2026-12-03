"use client";
/** Gemeinsamer Kontext für die Schülerstunde (Server- und lokale Variante). */
import { createContext, useContext, useEffect, useState } from "react";
import { getStage, type StageInfo } from "@/lib/phases";
import type { StudentSnapshot } from "@/lib/types";
import type { StudentAction } from "@/server/lessons";

export type Status = "loading" | "ready" | "no-session" | "ended";
export type EndReason = "ended" | "reset" | "removed" | "left";

export interface StudentCtx {
  status: Status;
  snap: StudentSnapshot | null;
  endReason: EndReason | null;
  online: boolean;
  pending: number;
  serverNow: () => number;
  act: (a: StudentAction) => Promise<string | null>;
  leave: () => Promise<void>;
  refresh: () => Promise<void>;
  /** Nur lokale Version: eigene Stunde auf diesem Gerät starten */
  start?: (startedAt: number, durationMin: number) => void;
  /** Nur lokale Version: anderen Codenamen auslosen */
  newCodename?: () => void;
  /** Nur lokale Version: nach Stundenende zurück zum Startbildschirm */
  restart?: () => void;
}

export const Ctx = createContext<StudentCtx | null>(null);

export function useStudent(): StudentCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStudent außerhalb des StudentProvider");
  return c;
}

/** Sekundengenauer Takt (nur für Anzeigen). */
export function useTick(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}

export function useLessonStage(): StageInfo | null {
  const { snap, serverNow } = useStudent();
  useTick(1000);
  if (!snap) return null;
  return getStage(serverNow() - snap.lesson.startedAt, snap.lesson.durationMs, snap.lesson.reflectionForcedAtMs);
}

