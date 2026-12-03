"use client";
/** Live-Zustand einer Stunde für die Lehrkraft (SSE + Aktionen + synchronisierte Uhr). */
import { useCallback, useEffect, useRef, useState } from "react";
import type { TeacherSnapshot } from "@/lib/types";

export function useTeacherLesson(roomId: string, initial: TeacherSnapshot) {
  const [snap, setSnap] = useState<TeacherSnapshot>(initial);
  const [online, setOnline] = useState(true);
  const offset = useRef(initial.serverNow - Date.now());

  const receive = useCallback((s: TeacherSnapshot) => {
    offset.current = s.serverNow - Date.now();
    setSnap(s);
  }, []);

  useEffect(() => {
    let es: EventSource | null = null;
    let closed = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let delay = 1500;
    const connect = () => {
      es = new EventSource(`/api/teacher/rooms/${roomId}/events`);
      es.addEventListener("snapshot", (e) => {
        delay = 1500;
        setOnline(true);
        receive(JSON.parse((e as MessageEvent).data));
      });
      es.onerror = () => {
        setOnline(false);
        if (es?.readyState === EventSource.CLOSED && !closed) {
          timer = setTimeout(async () => {
            const r = await fetch(`/api/teacher/rooms/${roomId}/lesson`, { cache: "no-store" }).catch(() => null);
            if (r?.status === 401) {
              window.location.href = "/lehrkraft/login";
              return;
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
      if (timer) clearTimeout(timer);
    };
  }, [roomId, receive]);

  // Wachhalten: Kostenlose Hoster (z. B. Render Free) legen den Dienst nach 15 min ohne eingehende Anfrage schlafen –
  // dabei ginge die laufende Stunde verloren. Solange die Lehrkraftansicht offen ist, alle 4 min kurz melden.
  useEffect(() => {
    const id = setInterval(() => {
      fetch(`/api/teacher/rooms/${roomId}/lesson`, { cache: "no-store" }).catch(() => {});
    }, 4 * 60_000);
    return () => clearInterval(id);
  }, [roomId]);

  const act = useCallback(
    async (action: Record<string, unknown>): Promise<string | null> => {
      try {
        const res = await fetch(`/api/teacher/rooms/${roomId}/lesson`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action),
        });
        if (res.ok) {
          receive(await res.json());
          return null;
        }
        if (res.status === 401) window.location.href = "/lehrkraft/login";
        return (await res.json().catch(() => ({}))).error ?? "Aktion fehlgeschlagen.";
      } catch {
        return "Keine Verbindung zum Server.";
      }
    },
    [roomId, receive],
  );

  return { snap, online, act, serverNow: () => Date.now() + offset.current };
}
