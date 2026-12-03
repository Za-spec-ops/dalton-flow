"use client";
/**
 * Beitritt zur Stunde: Raumkennung (aus QR-Code oder eingetippt) + aktueller Beitrittscode von der Tafel.
 * Es werden keine personenbezogenen Daten abgefragt.
 */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Clock, KeyRound, ShieldCheck } from "lucide-react";
import { Button, Card, LinkButton, LogoMark, Notice, Spinner, inputClass, cx } from "@/components/ui";

interface RoomStatus {
  name: string;
  publicId: string;
  active: boolean;
}

export function JoinForm({ roomPublicId }: { roomPublicId?: string }) {
  const router = useRouter();
  const [room, setRoom] = useState(roomPublicId ?? "");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<RoomStatus | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [existing, setExisting] = useState<{ codename: string; roomName: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Läuft bereits eine Teilnahme auf diesem Gerät?
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then(async (r) => (r.status === 200 ? r.json() : null))
      .then((s) => s && setExisting({ codename: s.me.codename, roomName: s.lesson.roomName }))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const loadRoom = useCallback(async (id: string) => {
    try {
      const r = await fetch(`/api/rooms/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (r.status === 404) {
        setRoomError("Diesen Raum gibt es nicht. Prüfe den Raumcode.");
        setStatus(null);
        return;
      }
      setRoomError(null);
      setStatus(await r.json());
    } catch {
      setRoomError("Keine Verbindung zum Server.");
    }
  }, []);

  // QR-Einstieg: Raumstatus laden und warten, bis die Lehrkraft die Stunde startet
  useEffect(() => {
    if (!roomPublicId) return;
    loadRoom(roomPublicId);
    const id = setInterval(() => loadRoom(roomPublicId), 8000);
    return () => clearInterval(id);
  }, [roomPublicId, loadRoom]);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const r = room.trim().toUpperCase();
    const c = code.replace(/\D/g, "");
    if (!r) return setError("Bitte gib den Raumcode ein.");
    if (c.length !== 6) return setError("Der Beitrittscode hat 6 Ziffern.");
    setBusy(true);
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room: r, code: c }),
      });
      if (res.ok) {
        router.push("/lernen");
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Beitritt nicht möglich.");
    } catch {
      setError("Keine Verbindung. Prüfe dein WLAN und versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  if (checking)
    return (
      <div className="flex justify-center py-20 text-navy" role="status">
        <Spinner className="h-8 w-8" />
        <span className="sr-only">Wird geladen …</span>
      </div>
    );

  if (existing)
    return (
      <Card>
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Du bist schon dabei</h1>
        <p className="mt-2 text-muted">
          {existing.roomName} · als <strong className="text-navy">{existing.codename}</strong>
        </p>
        <LinkButton href="/lernen" size="lg" className="mt-5">
          Weiter zu deiner Stunde <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </LinkButton>
      </Card>
    );

  const waiting = roomPublicId && status && !status.active;

  return (
    <Card>
      <LogoMark className="h-10 w-10" />
      <p className="mt-4 text-xs font-bold tracking-[0.12em] text-muted uppercase">{status?.name ?? "Daltonstunde"}</p>
      <h1 className="mt-1 text-2xl font-extrabold text-navy">{waiting ? "Gleich geht’s los" : "Zur Daltonstunde"}</h1>

      {roomError && <Notice tone="error" className="mt-4">{roomError}</Notice>}

      {waiting ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-navy-50 p-4" role="status">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
          <p className="text-[15px] text-navy">
            Deine Lehrkraft hat die Stunde noch nicht gestartet. Diese Seite aktualisiert sich automatisch.
          </p>
        </div>
      ) : (
        <form onSubmit={join} className="mt-5 space-y-4" noValidate>
          {!roomPublicId && (
            <label className="block">
              <span className="text-[15px] font-semibold text-navy">Raumcode</span>
              <span className="block text-sm text-muted">Steht unter dem QR-Code im Raum.</span>
              <input
                value={room}
                onChange={(e) => setRoom(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12))}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className={cx(inputClass, "tracking-[0.2em] uppercase")}
                placeholder="z. B. QZW9V6H6"
              />
            </label>
          )}
          <label className="block">
            <span className="flex items-center gap-1.5 text-[15px] font-semibold text-navy">
              <KeyRound className="h-4 w-4" aria-hidden="true" /> Beitrittscode
            </span>
            <span className="block text-sm text-muted">6 Ziffern – zeigt deine Lehrkraft an der Tafel oder am Beamer.</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              autoFocus={!!roomPublicId}
              className={cx(inputClass, "text-center text-3xl font-extrabold tracking-[0.4em] tabular")}
              placeholder="••••••"
              aria-describedby={error ? "join-error" : undefined}
            />
          </label>
          {error && (
            <Notice tone="error">
              <span id="join-error">{error}</span>
            </Notice>
          )}
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Beitreten <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </form>
      )}

      <p className="mt-5 flex items-start gap-2 text-sm text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-planen" aria-hidden="true" />
        Kein Name, keine E-Mail, kein Konto. Du bekommst einen zufälligen Codenamen. Alle Daten werden am Ende der Stunde gelöscht.
      </p>
    </Card>
  );
}
