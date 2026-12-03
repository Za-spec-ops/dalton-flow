"use client";
/**
 * Stundenuhr für den Beamer (statische Version): zeigt der Klasse Kompassphase und Restzeit.
 * Läuft nur im Browser der Lehrkraft; gespeichert wird lediglich Startzeit und Länge (localStorage).
 */
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Maximize, RotateCcw } from "lucide-react";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { formatClock, getStage, MINUTE } from "@/lib/phases";
import { localGet, localRemove, localSet } from "@/lib/local";
import { BASE_PATH } from "@/lib/base-path";
import { CompassDial } from "@/components/compass/compass-dial";
import { Button, LogoMark, Notice, cx, inputClass } from "@/components/ui";
import { parseStartTime } from "@/components/student/local-start";
import { useTick } from "@/components/student/student-provider";

const KEY = "df.clock";
interface Clock {
  startedAt: number;
  durationMs: number;
}

export function LessonClock() {
  const [clock, setClock] = useState<Clock | null>(null);
  const [ready, setReady] = useState(false);
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  useTick(1000);

  useEffect(() => {
    const c = localGet<Clock>(KEY);
    if (c && Date.now() - c.startedAt < c.durationMs + 30 * MINUTE) setClock(c);
    const u = `${window.location.origin}${BASE_PATH}/lernen`;
    setUrl(u.replace(/^https?:\/\//, ""));
    QRCode.toString(u, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#343B52", light: "#FFFFFF" } }).then(setQr, () => setQr(""));
    setReady(true);
  }, []);

  if (!ready) return <main className="min-h-dvh bg-navy" />;
  if (!clock)
    return (
      <ClockSetup
        onStart={(c) => {
          localSet(KEY, c);
          setClock(c);
        }}
      />
    );

  const now = Date.now();
  const stage = getStage(now - clock.startedAt, clock.durationMs);
  const seg = stage.stage !== "nachlauf" ? SEGMENT_BY_ID[stage.stage] : null;
  const phaseLeft = Math.max(0, clock.startedAt + stage.phaseEndMs - now);

  return (
    <main className="flex min-h-dvh flex-col bg-navy p-6 text-white sm:p-10">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-white p-1.5">
            <LogoMark className="h-9 w-9" />
          </span>
          <p className="text-xl font-extrabold tracking-wide">DALTON FLOW</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-navy-200 hover:bg-white/10"
          >
            <Maximize className="h-4 w-4" aria-hidden="true" /> Vollbild
          </button>
          <button
            onClick={() => {
              localRemove(KEY);
              setClock(null);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-navy-200 hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Neue Stunde
          </button>
        </div>
      </div>
      <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {seg ? (
            <>
              <p className="text-2xl font-semibold" style={{ color: seg.color.tint }}>
                Jetzt: {seg.title}
              </p>
              <p className="mt-3 text-[clamp(2rem,5vw,3.5rem)] leading-tight font-extrabold">{seg.question}</p>
              <p className="mt-6 text-2xl text-navy-200">
                Diese Phase noch <span className="tabular font-bold text-white">{formatClock(phaseLeft)}</span>
              </p>
            </>
          ) : (
            <p className="text-4xl font-bold">Die Daltonstunde ist zu Ende.</p>
          )}
          <div className="mt-10 flex items-center gap-5">
            {qr && <div className="w-36 shrink-0 rounded-2xl bg-white p-2" role="img" aria-label={`QR-Code für ${url}`} dangerouslySetInnerHTML={{ __html: qr }} />}
            <div>
              <p className="text-lg text-navy-200">App öffnen und „Daltonstunde starten“:</p>
              <p className="text-xl font-bold break-all">{url}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-6">
          <div className="w-full max-w-[420px] rounded-full bg-white p-3">
            <CompassDial
              className="w-full"
              href="none"
              active={seg?.id ?? null}
              phaseFraction={(stage.elapsedMs - stage.phaseStartMs) / Math.max(1, stage.phaseEndMs - stage.phaseStartMs)}
              finished={stage.stage === "nachlauf"}
              center={seg ? { eyebrow: "Stunde noch", title: seg.shortTitle, value: formatClock(stage.remainingMs) } : { title: "Ende" }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function hhmm(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function ClockSetup({ onStart }: { onStart: (c: Clock) => void }) {
  const [time, setTime] = useState(() => hhmm(new Date()));
  const [duration, setDuration] = useState(55);
  const [error, setError] = useState<string | null>(null);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy p-4">
      <form
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-soft"
        onSubmit={(e) => {
          e.preventDefault();
          const t = parseStartTime(time);
          if (t === null) return setError("Bitte die Uhrzeit als HH:MM eingeben.");
          if (t > Date.now() + 60 * MINUTE) return setError("Die Startzeit liegt zu weit in der Zukunft.");
          onStart({ startedAt: t, durationMs: duration * MINUTE });
        }}
      >
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Stundenuhr für den Beamer</h1>
        <p className="mt-2 text-sm text-muted">
          Zeigt der Klasse die aktuelle Kompass-Phase und die verbleibende Zeit. Es werden keine Daten von Schüler:innen erfasst.
        </p>
        <label htmlFor="clock-start" className="mt-5 block text-sm font-semibold text-navy">
          Beginn der Stunde
        </label>
        <input id="clock-start" type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
        <fieldset className="mt-3">
          <legend className="text-sm font-semibold text-navy">Länge der Stunde</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {[45, 55, 60, 90].map((m) => (
              <label key={m} className={cx("flex min-h-11 cursor-pointer items-center rounded-xl border-2 px-4 text-sm font-semibold text-navy has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", duration === m ? "border-navy bg-navy-50" : "border-navy-100")}>
                <input type="radio" name="clock-duration" className="sr-only" checked={duration === m} onChange={() => setDuration(m)} />
                {m} Min.
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <Notice tone="error" className="mt-3" role="alert">
            {error}
          </Notice>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full">
          Stundenuhr starten
        </Button>
      </form>
    </main>
  );
}
