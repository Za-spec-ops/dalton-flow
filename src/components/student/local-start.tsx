"use client";
/** Statische Version: Stunde auf diesem Gerät starten (ohne Raum, Code oder Server). */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, ShieldCheck } from "lucide-react";
import { MINUTE } from "@/lib/phases";
import { LOCAL_GRACE_MS } from "@/lib/local-lesson";
import { Button, Card, LogoMark, Notice, cx, inputClass } from "@/components/ui";
import { useStudent } from "./student-provider";

const DURATIONS = [45, 55, 60, 90];

function hhmm(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** „HH:MM“ heute → Zeitstempel; null bei ungültiger Eingabe */
export function parseStartTime(value: string, now = new Date()): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  const d = new Date(now);
  d.setHours(h, min, 0, 0);
  return d.getTime();
}

export function LocalStart() {
  const { start } = useStudent();
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(55);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setTime(hhmm(new Date())), []);

  function go(startedAt: number) {
    const now = Date.now();
    if (startedAt > now + 10 * MINUTE) return setError("Die Startzeit liegt zu weit in der Zukunft.");
    if (now - startedAt >= duration * MINUTE + LOCAL_GRACE_MS) return setError("Diese Stunde ist schon vorbei. Prüfe die Uhrzeit.");
    start?.(Math.min(startedAt, now), duration);
  }

  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Daltonstunde starten</h1>
        <p className="mt-2 text-muted">Der Kompass führt dich durch die Stunde: Ziel setzen, planen, Lernen steuern, reflektieren.</p>

        <Button size="lg" className="mt-5 w-full" onClick={() => go(Date.now())}>
          Jetzt starten
        </Button>

        <form
          className="mt-6 border-t border-navy-100 pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            const t = parseStartTime(time);
            if (t === null) return setError("Bitte gib die Uhrzeit als HH:MM ein, z. B. 08:00.");
            go(t);
          }}
        >
          <p className="flex items-center gap-2 text-[15px] font-semibold text-navy">
            <Clock className="h-4 w-4" aria-hidden="true" /> Die Stunde hat schon begonnen?
          </p>
          <label htmlFor="start" className="mt-3 block text-sm font-semibold text-navy">
            Beginn der Stunde
          </label>
          <input id="start" type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
          <fieldset className="mt-3">
            <legend className="text-sm font-semibold text-navy">Länge der Stunde</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {DURATIONS.map((m) => (
                <label key={m} className={cx("flex min-h-11 cursor-pointer items-center rounded-xl border-2 px-4 text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", duration === m ? "border-navy bg-navy-50 text-navy" : "border-navy-100 text-navy")}>
                  <input type="radio" name="duration" className="sr-only" checked={duration === m} onChange={() => setDuration(m)} />
                  {m} Min.
                </label>
              ))}
            </div>
          </fieldset>
          <Button type="submit" variant="secondary" className="mt-4 w-full">
            Mit dieser Startzeit beginnen
          </Button>
        </form>
        {error && (
          <Notice tone="error" className="mt-3" role="alert">
            {error}
          </Notice>
        )}

        <p className="mt-5 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-planen" aria-hidden="true" />
          <span>
            Ohne Konto, ohne Namen. Alles bleibt auf diesem Gerät.{" "}
            <Link href="/datenschutz" className="font-semibold text-navy underline">Datenschutz</Link>
          </span>
        </p>
      </Card>
    </main>
  );
}
