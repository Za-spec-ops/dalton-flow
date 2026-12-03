"use client";
/** Projektionsansicht: Beitrittscode, QR-Code, Zeit und Kompassphase – ohne Teilnehmerdaten. */
import { formatClock, getStage } from "@/lib/phases";
import { SEGMENT_BY_ID } from "@/lib/compass";
import type { TeacherSnapshot } from "@/lib/types";
import { CompassDial } from "@/components/compass/compass-dial";
import { LogoMark } from "@/components/ui";
import { useTick } from "@/components/student/student-provider";
import { useTeacherLesson } from "./use-teacher-lesson";

export function BeamerView({ roomId, initial, qr, url }: { roomId: string; initial: TeacherSnapshot; qr: string; url: string }) {
  const { snap, serverNow } = useTeacherLesson(roomId, initial);
  useTick(1000);
  const l = snap.lesson;
  const now = serverNow();
  const stage = l ? getStage(now - l.startedAt, l.durationMs, l.reflectionForcedAtMs) : null;
  const seg = stage && stage.stage !== "nachlauf" ? SEGMENT_BY_ID[stage.stage] : null;

  return (
    <main className="flex min-h-dvh flex-col bg-navy p-6 text-white sm:p-10">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-white p-1.5">
          <LogoMark className="h-9 w-9" />
        </span>
        <div>
          <p className="text-xl font-extrabold tracking-wide">DALTON FLOW</p>
          <p className="text-sm text-navy-200">{snap.room.name}</p>
        </div>
      </div>
      <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {l ? (
            <>
              <p className="text-2xl font-semibold text-navy-200">1. QR-Code scannen oder öffnen:</p>
              <p className="mt-1 text-2xl font-bold break-all">{url}</p>
              <p className="mt-8 text-2xl font-semibold text-navy-200">2. Beitrittscode eingeben:</p>
              <p className="tabular mt-2 text-[clamp(4rem,12vw,9rem)] leading-none font-extrabold tracking-[0.15em] text-gold">
                {l.joinCode.slice(0, 3)} {l.joinCode.slice(3)}
              </p>
              <p className="mt-3 text-lg text-navy-200">Neuer Code in {formatClock(Math.max(0, l.joinCodeExpiresAt - now))}</p>
              {l.broadcast && <p className="mt-8 rounded-2xl bg-white/10 px-6 py-4 text-2xl">{l.broadcast.text}</p>}
            </>
          ) : (
            <p className="text-4xl font-bold">Die Daltonstunde wurde noch nicht gestartet.</p>
          )}
        </div>
        <div className="flex flex-col items-center gap-6">
          {l && stage ? (
            <>
              <div className="w-full max-w-[380px] rounded-full bg-white p-3">
                <CompassDial
                  className="w-full"
                  href="none"
                  active={seg?.id ?? null}
                  phaseFraction={(stage.elapsedMs - stage.phaseStartMs) / Math.max(1, stage.phaseEndMs - stage.phaseStartMs)}
                  finished={stage.stage === "nachlauf"}
                  center={seg ? { eyebrow: "noch", title: seg.shortTitle, value: formatClock(stage.remainingMs) } : { title: "Ende" }}
                />
              </div>
              {seg && <p className="text-center text-3xl font-bold">{seg.question}</p>}
            </>
          ) : null}
          <div className="w-56 rounded-2xl bg-white p-3" aria-label={`QR-Code für ${url}`} role="img" dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
      </div>
    </main>
  );
}
