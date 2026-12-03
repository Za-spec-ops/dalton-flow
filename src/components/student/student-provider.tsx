"use client";
/**
 * Zustand der Schülerin/des Schülers während der Stunde.
 * - Quelle der Wahrheit: Server (RAM). Synchronisation per SSE.
 * - Uhr: Server-Zeitstempel + Offset → Timer überlebt Neuladen und läuft auf allen Geräten synchron.
 * - Verbindungsabbruch: Aktionen werden in einer Warteschlange gehalten und automatisch erneut gesendet.
 * - Stundenende: lokale Entwürfe werden gelöscht.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getStage, type StageInfo } from "@/lib/phases";
import type { StudentSnapshot } from "@/lib/types";
import type { StudentAction } from "@/server/lessons";
import { clearAllDrafts, sweepExpiredLocalData } from "@/lib/local";

type Status = "loading" | "ready" | "no-session" | "ended";
export type EndReason = "ended" | "reset" | "removed" | "left";

interface StudentCtx {
  status: Status;
  snap: StudentSnapshot | null;
  endReason: EndReason | null;
  online: boolean;
  pending: number;
  serverNow: () => number;
  act: (a: StudentAction) => Promise<string | null>;
  leave: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<StudentCtx | null>(null);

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

function applyOptimistic(snap: StudentSnapshot, a: StudentAction): StudentSnapshot {
  if (a.type === "toggleStep") {
    return { ...snap, me: { ...snap.me, steps: snap.me.steps.map((s) => (s.id === a.stepId ? { ...s, done: a.done } : s)) } };
  }
  return snap;
}

export function StudentProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [snap, setSnap] = useState<StudentSnapshot | null>(null);
  const [endReason, setEndReason] = useState<EndReason | null>(null);
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const offset = useRef(0);
  const queue = useRef<StudentAction[]>([]);
  const flushing = useRef(false);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backoff = useRef(1000);

  const receive = useCallback((s: StudentSnapshot) => {
    offset.current = s.serverNow - Date.now();
    setSnap(s);
    setStatus("ready");
  }, []);

  const end = useCallback((reason: EndReason) => {
    clearAllDrafts();
    queue.current = [];
    setPending(0);
    setEndReason(reason);
    setStatus("ended");
  }, []);

  const statusRef = useRef(status);
  statusRef.current = status;

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.status === 204 || res.status === 404) {
        if (statusRef.current === "ready") end("ended");
        else setStatus("no-session");
        return;
      }
      if (res.status === 200) {
        receive(await res.json());
        setOnline(true);
      }
    } catch {
      setOnline(false);
    }
  }, [receive, end]);

  // Erstes Laden
  useEffect(() => {
    sweepExpiredLocalData();
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        if (!alive) return;
        if (res.status === 200) receive(await res.json());
        else setStatus("no-session");
      } catch {
        if (alive) {
          setOnline(false);
          setStatus("no-session");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [receive]);

  // Echtzeitverbindung (SSE) mit automatischem Wiederverbinden
  useEffect(() => {
    if (status !== "ready") return;
    let es: EventSource | null = null;
    let closed = false;
    let reconnect: ReturnType<typeof setTimeout> | null = null;
    let delay = 1500;

    const connect = () => {
      es = new EventSource("/api/me/events");
      es.addEventListener("snapshot", (e) => {
        delay = 1500;
        setOnline(true);
        receive(JSON.parse((e as MessageEvent).data));
      });
      es.addEventListener("ended", (e) => {
        closed = true;
        es?.close();
        const r = JSON.parse((e as MessageEvent).data).reason as EndReason;
        end(r);
      });
      es.onerror = () => {
        if (closed) return;
        setOnline(false);
        if (es?.readyState === EventSource.CLOSED) {
          // Server hat die Verbindung abgelehnt (z. B. Stunde vorbei) oder ist nicht erreichbar → Zustand prüfen
          reconnect = setTimeout(async () => {
            try {
              const res = await fetch("/api/me", { cache: "no-store" });
              if (res.status === 204 || res.status === 404 || res.status === 401) {
                closed = true;
                end("ended");
                return;
              }
            } catch {
              /* offline */
            }
            delay = Math.min(delay * 2, 20_000);
            if (!closed) connect();
          }, delay);
        }
      };
    };
    connect();
    return () => {
      closed = true;
      es?.close();
      if (reconnect) clearTimeout(reconnect);
    };
  }, [status, receive, end]);

  const flush = useCallback(async () => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      while (queue.current.length > 0) {
        const a = queue.current[0];
        let res: Response;
        try {
          res = await fetch("/api/me/action", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(a),
          });
        } catch {
          setOnline(false);
          retryTimer.current = setTimeout(() => {
            flush();
          }, backoff.current);
          backoff.current = Math.min(backoff.current * 2, 15_000);
          return;
        }
        queue.current.shift();
        setPending(queue.current.length);
        backoff.current = 1000;
        setOnline(true);
        if (res.ok) receive(await res.json());
        else if (res.status === 401) {
          end("ended");
          return;
        }
      }
    } finally {
      flushing.current = false;
    }
  }, [receive, end]);

  const act = useCallback(
    async (a: StudentAction): Promise<string | null> => {
      setSnap((s) => (s ? applyOptimistic(s, a) : s));
      if (queue.current.length > 0) {
        queue.current.push(a);
        setPending(queue.current.length);
        flush();
        return null;
      }
      try {
        const res = await fetch("/api/me/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(a),
        });
        setOnline(true);
        if (res.ok) {
          receive(await res.json());
          return null;
        }
        if (res.status === 401) {
          end("ended");
          return "Die Stunde ist beendet.";
        }
        const body = await res.json().catch(() => ({}));
        return body.error ?? "Speichern fehlgeschlagen.";
      } catch {
        // Offline: in die Warteschlange, später automatisch senden
        setOnline(false);
        queue.current.push(a);
        setPending(queue.current.length);
        retryTimer.current = setTimeout(() => flush(), backoff.current);
        return null;
      }
    },
    [receive, end, flush],
  );

  useEffect(() => {
    const onOnline = () => flush();
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("online", onOnline);
      if (retryTimer.current) clearTimeout(retryTimer.current);
    };
  }, [flush]);

  const leave = useCallback(async () => {
    try {
      await fetch("/api/me", { method: "DELETE", headers: { "Content-Type": "application/json" } });
    } catch {
      /* Daten werden spätestens mit Stundenende gelöscht */
    }
    end("left");
  }, [end]);

  const value = useMemo<StudentCtx>(
    () => ({ status, snap, endReason, online, pending, serverNow: () => Date.now() + offset.current, act, leave, refresh }),
    [status, snap, endReason, online, pending, act, leave, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
