"use client";
/**
 * Lehrkraft-Dashboard: Echtzeit-Übersicht der anonymen Teilnehmenden, ausschließlich zur
 * pädagogischen Unterstützung. Keine Rangliste, keine Bewertung, keine Aktivitätsmessung.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Hand,
  KeyRound,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  Monitor,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  UserMinus,
  Users,
  WifiOff,
} from "lucide-react";
import { SEGMENTS, SEGMENT_BY_ID, STATUS_META, type ParticipantStatus, type SegmentId } from "@/lib/compass";
import { FOCUS_IMPULSES } from "@/lib/coach";
import { formatClock, getStage } from "@/lib/phases";
import { GOAL_CATEGORIES, SUPPORT_TYPE_LABEL, SUPPORT_TYPE_SHORT, type TeacherParticipantView, type TeacherSnapshot } from "@/lib/types";
import { CompassDial } from "@/components/compass/compass-dial";
import { SegmentIcon } from "@/components/compass/icons";
import { Badge, Button, Card, Eyebrow, LinkButton, Notice, ProgressBar, cx, inputClass } from "@/components/ui";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { useTick } from "@/components/student/student-provider";
import { useTeacherLesson } from "./use-teacher-lesson";

const BROADCAST_PRESETS = [
  ...FOCUS_IMPULSES,
  "Noch 10 Minuten bis zur Reflexion – plant euren letzten Schritt.",
  "Denkt daran: Erst die Hilfekette, dann die Lehrkraft.",
  "Heute ausprobieren: die Strategie des Tages!",
];

function ago(ms: number) {
  const m = Math.floor(ms / 60_000);
  return m <= 0 ? "gerade eben" : m === 1 ? "vor 1 Min." : `vor ${m} Min.`;
}

function StatusBadge({ status }: { status: ParticipantStatus }) {
  const meta = STATUS_META[status];
  const seg = SEGMENT_BY_ID[meta.segment];
  if (status === "braucht-unterstuetzung")
    return (
      <Badge tone="help">
        <Hand className="h-3.5 w-3.5" aria-hidden="true" />
        {meta.label}
      </Badge>
    );
  if (status === "unterstuetzung-aufgenommen")
    return (
      <Badge tone="gold">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        {meta.label}
      </Badge>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: seg.color.tint, color: seg.color.strong }}>
      <SegmentIcon id={seg.id} className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}

export function TeacherDashboard({ roomId, initial }: { roomId: string; initial: TeacherSnapshot }) {
  const { snap, online, act, serverNow } = useTeacherLesson(roomId, initial);
  useTick(1000);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"end" | "reset" | "reflection" | null>(null);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ParticipantStatus | "alle">("alle");

  const run = async (key: string, action: Record<string, unknown>) => {
    setBusy(key);
    setError(await act(action));
    setBusy(null);
  };

  const lesson = snap.lesson;
  const participants = lesson?.participants ?? [];
  const sorted = useMemo(
    () =>
      [...participants].sort((a, b) => {
        const p = STATUS_META[a.status].priority - STATUS_META[b.status].priority;
        if (p !== 0) return p;
        if (a.support.requestedAt && b.support.requestedAt) return a.support.requestedAt - b.support.requestedAt;
        return a.codename.localeCompare(b.codename, "de");
      }),
    [participants],
  );

  if (!lesson) {
    return (
      <div className="space-y-6">
        <RoomHeading snap={snap} online={online} />
        <Card className="text-center">
          <div className="mx-auto w-full max-w-[280px]">
            <CompassDial className="w-full" href="none" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-navy">Bereit für die Daltonstunde?</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            Beim Start beginnt der 55-Minuten-Kompass für alle synchron. Ein 6-stelliger Beitrittscode erscheint hier und in der Beamer-Ansicht. Er wechselt automatisch alle paar Minuten.
          </p>
          {error && <Notice tone="error" className="mx-auto mt-4 max-w-md">{error}</Notice>}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => run("start", { type: "start" })} loading={busy === "start"}>
              <Play className="h-5 w-5" aria-hidden="true" /> Daltonstunde starten
            </Button>
            <LinkButton href={`/lehrkraft/raeume/${roomId}/plakat`} size="lg" variant="secondary">
              <Printer className="h-5 w-5" aria-hidden="true" /> QR-Plakat
            </LinkButton>
          </div>
        </Card>
      </div>
    );
  }

  const now = serverNow();
  const stage = getStage(now - lesson.startedAt, lesson.durationMs, lesson.reflectionForcedAtMs);
  const phaseFraction = (stage.elapsedMs - stage.phaseStartMs) / Math.max(1, stage.phaseEndMs - stage.phaseStartMs);
  const counts: Partial<Record<SegmentId, number>> = {};
  const statusCounts: Partial<Record<ParticipantStatus, number>> = {};
  for (const p of participants) {
    const seg = STATUS_META[p.status].segment;
    counts[seg] = (counts[seg] ?? 0) + 1;
    statusCounts[p.status] = (statusCounts[p.status] ?? 0) + 1;
  }
  const supportQueue = sorted.filter((p) => p.support.status !== "none");
  const visible = filter === "alle" ? sorted : sorted.filter((p) => p.status === filter);
  const detail = participants.find((p) => p.id === detailId) ?? null;
  const codeLeft = Math.max(0, lesson.joinCodeExpiresAt - now);
  const reflectionDone = participants.filter((p) => p.reflection.done).length;
  const graceLeft = lesson.startedAt + lesson.durationMs + lesson.graceMs - now;

  return (
    <div className="space-y-5">
      <RoomHeading snap={snap} online={online} />

      {lesson.securityNotice && (
        <Notice tone="warn" title="Sicherheitshinweis">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{lesson.securityNotice}</span>
            <Button size="sm" variant="secondary" onClick={() => run("notice", { type: "dismissNotice" })}>
              Verstanden
            </Button>
          </div>
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <Eyebrow>Dalton-Kompass der Klasse</Eyebrow>
              <p className="mt-1 text-sm text-muted">Zahl = Teilnehmende je Segment</p>
            </div>
            <Badge tone="neutral">
              <Users className="h-3.5 w-3.5" aria-hidden="true" /> {participants.length} aktiv
            </Badge>
          </div>
          <div className="mx-auto mt-2 w-full max-w-[300px]">
            <CompassDial
              className="w-full"
              href="none"
              active={stage.stage === "nachlauf" ? null : stage.stage}
              phaseFraction={phaseFraction}
              finished={stage.stage === "nachlauf"}
              counts={counts}
              center={stage.stage === "nachlauf" ? { title: "Nachlauf", value: formatClock(Math.max(0, graceLeft)) } : { eyebrow: SEGMENT_BY_ID[stage.stage].shortTitle, title: "noch", value: formatClock(stage.remainingMs) }}
              label="Kompass-Übersicht der Klasse"
            />
          </div>
          {stage.stage === "nachlauf" && (
            <p className="mt-2 text-center text-sm text-muted">Die Stunde ist vorbei. Alle Daten werden in {formatClock(Math.max(0, graceLeft))} Min. automatisch gelöscht.</p>
          )}
        </Card>

        <Card className="flex flex-col">
          <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="rounded-2xl bg-navy px-5 py-4 text-center text-white">
              <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-navy-200">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" /> Beitrittscode
              </p>
              <p className="tabular mt-1 text-4xl font-extrabold tracking-[0.18em] text-gold" aria-live="polite">
                {lesson.joinCode.slice(0, 3)} {lesson.joinCode.slice(3)}
              </p>
              <p className="mt-1 text-xs text-navy-200">wechselt in {formatClock(codeLeft)}</p>
            </div>
            <div className="space-y-2 text-sm text-navy">
              <p>
                Raumcode: <strong className="tracking-wider">{snap.room.publicId}</strong>
              </p>
              <p className="text-muted">Schüler:innen scannen das QR-Plakat und geben den Code ein. Der vorige Code bleibt nach dem Wechsel noch kurz gültig.</p>
              <div className="flex flex-wrap gap-2">
                <LinkButton href={`/lehrkraft/raeume/${roomId}/beamer`} target="_blank" size="sm" variant="gold">
                  <Monitor className="h-4 w-4" aria-hidden="true" /> Beamer-Ansicht
                </LinkButton>
                <Button size="sm" variant="secondary" onClick={() => run("rotate", { type: "rotateCode" })} loading={busy === "rotate"}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" /> Neuer Code
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button variant="soft" onClick={() => setBroadcastOpen(true)}>
              <Megaphone className="h-4 w-4" aria-hidden="true" /> Impuls
            </Button>
            <Button variant="soft" onClick={() => setConfirm("reflection")} disabled={stage.stage === "reflexion" || stage.stage === "nachlauf"}>
              <Sparkles className="h-4 w-4" aria-hidden="true" /> Reflexion
            </Button>
            <Button variant="soft" onClick={() => setConfirm("reset")}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Zurücksetzen
            </Button>
            <Button variant="danger" onClick={() => setConfirm("end")}>
              <Square className="h-4 w-4" aria-hidden="true" /> Beenden
            </Button>
          </div>
          {lesson.broadcast && (
            <div className="mt-3 flex items-start justify-between gap-2 rounded-xl border border-gold bg-gold-50 px-3 py-2 text-sm text-navy">
              <span>
                <strong>Aktueller Impuls:</strong> {lesson.broadcast.text}
              </span>
              <button onClick={() => run("clear", { type: "clearBroadcast" })} className="shrink-0 font-semibold underline">
                Entfernen
              </button>
            </div>
          )}

          {reflectionDone > 0 && (
            <div className="mt-auto pt-4">
              <p className="text-xs font-bold tracking-wide text-muted uppercase">Zielerreichung (nur Klassenübersicht, anonym)</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
                {(
                  [
                    ["ja", "vollständig"],
                    ["teilweise", "teilweise"],
                    ["nein", "nicht erreicht"],
                  ] as const
                ).map(([k, l]) => (
                  <div key={k} className="rounded-xl bg-reflexion-tint px-2 py-2 text-reflexion-strong">
                    <p className="text-xl font-extrabold">{lesson.goalAchievedCounts[k]}</p>
                    <p className="text-xs font-semibold">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {supportQueue.length > 0 && (
        <section aria-labelledby="queue-h" className="rounded-2xl border-2 border-danger/30 bg-white p-4 sm:p-5">
          <h2 id="queue-h" className="flex items-center gap-2 text-lg font-bold text-navy">
            <LifeBuoy className="h-5 w-5 text-danger" aria-hidden="true" /> Unterstützung angefragt ({supportQueue.length})
          </h2>
          <ul className="mt-3 divide-y divide-navy-100">
            {supportQueue.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="font-bold text-navy">
                    {p.codename}{" "}
                    <span className="font-normal text-muted">· {p.support.requestedAt ? ago(now - p.support.requestedAt) : ""}</span>
                  </p>
                  <p className="text-sm text-navy">{p.support.type ? SUPPORT_TYPE_LABEL[p.support.type] : ""}</p>
                  {p.support.note && <p className="text-sm text-muted">„{p.support.note}“</p>}
                </div>
                <div className="flex gap-2">
                  {p.support.status === "requested" ? (
                    <Button size="sm" onClick={() => run(`ack-${p.id}`, { type: "ackSupport", participantId: p.id })} loading={busy === `ack-${p.id}`}>
                      <Hand className="h-4 w-4" aria-hidden="true" /> Ich komme
                    </Button>
                  ) : (
                    <Badge tone="gold">Aufgenommen</Badge>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => run(`res-${p.id}`, { type: "resolveSupport", participantId: p.id })} loading={busy === `res-${p.id}`}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Erledigt
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDetailId(p.id)}>
                    Details
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tiles-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="tiles-h" className="text-lg font-bold text-navy">
            Teilnehmende
          </h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Nach Status filtern">
            <FilterChip active={filter === "alle"} onClick={() => setFilter("alle")} label={`Alle (${participants.length})`} />
            {(Object.keys(STATUS_META) as ParticipantStatus[]).map((s) =>
              statusCounts[s] ? <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)} label={`${STATUS_META[s].label} (${statusCounts[s]})`} /> : null,
            )}
          </div>
        </div>

        {participants.length === 0 ? (
          <Card className="mt-3 text-center text-muted">
            Noch niemand beigetreten. Zeige den Beitrittscode <strong className="text-navy">{lesson.joinCode}</strong> an.
          </Card>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p) => (
              <ParticipantTile key={p.id} p={p} now={now} onOpen={() => setDetailId(p.id)} />
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-xs text-muted">
        Diese Übersicht zeigt nur, was Schüler:innen selbst eingeben und bestätigen. Alle Daten werden mit Ende der Stunde gelöscht.
      </p>

      <ConfirmDialog
        open={confirm === "end"}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await run("end", { type: "end" });
          setConfirm(null);
        }}
        loading={busy === "end"}
        title="Daltonstunde beenden?"
        confirmLabel="Beenden und Daten löschen"
        danger
      >
        Alle Ziele, Arbeitsschritte und Anfragen der {participants.length} Teilnehmenden werden sofort und endgültig gelöscht. {participants.length - reflectionDone > 0 && (
          <strong>{participants.length - reflectionDone} haben die Reflexion noch nicht abgeschlossen.</strong>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === "reset"}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await run("reset", { type: "reset" });
          setConfirm(null);
        }}
        loading={busy === "reset"}
        title="Sitzung zurücksetzen?"
        confirmLabel="Zurücksetzen"
        danger
      >
        Alle Schülerdaten werden gelöscht, alle Geräte verlassen die Stunde. Eine neue Stunde mit neuem Beitrittscode und neuem 55-Minuten-Timer startet sofort.
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === "reflection"}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await run("refl", { type: "startReflection" });
          setConfirm(null);
        }}
        loading={busy === "refl"}
        title="Reflexionsphase jetzt starten?"
        confirmLabel="Reflexion starten"
      >
        Alle Schüler:innen werden in die Reflexion geleitet. Die Stunde endet weiterhin zur regulären Zeit.
      </ConfirmDialog>

      <BroadcastDialog open={broadcastOpen} onClose={() => setBroadcastOpen(false)} onSend={async (text) => { const e = await act({ type: "broadcast", text }); if (!e) setBroadcastOpen(false); return e; }} />
      <DetailDialog p={detail} now={now} onClose={() => setDetailId(null)} act={act} />
    </div>
  );
}

function RoomHeading({ snap, online }: { snap: TeacherSnapshot; online: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <Link href="/lehrkraft" className="text-sm font-semibold text-muted hover:underline">
          ← Übersicht
        </Link>
        <h1 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">{snap.room.name}</h1>
      </div>
      {!online && (
        <Badge tone="gold">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" /> Verbindung wird wiederhergestellt …
        </Badge>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={cx("min-h-9 rounded-full border px-3 text-xs font-semibold", active ? "border-navy bg-navy text-white" : "border-navy-200 bg-white text-navy hover:bg-navy-50")}>
      {label}
    </button>
  );
}

function ParticipantTile({ p, now, onOpen }: { p: TeacherParticipantView; now: number; onOpen: () => void }) {
  const seg = SEGMENT_BY_ID[STATUS_META[p.status].segment];
  const needsHelp = p.status === "braucht-unterstuetzung";
  return (
    <li>
      <button
        onClick={onOpen}
        className={cx("flex h-full w-full flex-col rounded-2xl border bg-white p-4 text-left shadow-soft transition hover:border-navy-200", needsHelp ? "border-2 border-danger" : "border-navy-100")}
        style={{ borderLeftWidth: 5, borderLeftColor: needsHelp ? "var(--color-danger)" : seg.color.base }}
        aria-label={`${p.codename}: ${STATUS_META[p.status].label}. Details öffnen`}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-base font-extrabold text-navy">{p.codename}</p>
          <StatusBadge status={p.status} />
        </div>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-navy">{p.goal ? p.goal.text : <span className="text-muted italic">Noch kein Ziel festgelegt</span>}</p>
        {p.currentStep && (
          <p className="mt-1 truncate text-xs text-muted">
            <span className="font-semibold">Aktuell:</span> {p.currentStep}
          </p>
        )}
        {p.stepsTotal > 0 && (
          <div className="mt-3">
            <ProgressBar value={p.stepsDone} max={p.stepsTotal} color={seg.color.base} label={`Fortschritt ${p.codename}`} />
            <p className="tabular mt-1 text-xs text-muted">
              {p.stepsDone}/{p.stepsTotal} Schritte
            </p>
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {p.support.status !== "none" && p.support.type && (
            <Badge tone={p.support.status === "requested" ? "help" : "gold"}>
              {SUPPORT_TYPE_SHORT[p.support.type]}
              {p.support.requestedAt && ` · ${ago(now - p.support.requestedAt)}`}
            </Badge>
          )}
          {p.concentration !== null && <Badge tone="info">Konzentration {p.concentration}/5</Badge>}
          {p.reflection.wantsSupportNext && <Badge tone="gold">Wünscht Unterstützung nächstes Mal</Badge>}
        </div>
      </button>
    </li>
  );
}

function BroadcastDialog({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (t: string) => Promise<string | null> }) {
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Impuls an alle senden"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Abbrechen
          </Button>
          <Button
            loading={busy}
            disabled={!text.trim()}
            onClick={async () => {
              setBusy(true);
              const e = await onSend(text);
              setBusy(false);
              setErr(e);
              if (!e) setText("");
            }}
          >
            <Megaphone className="h-4 w-4" aria-hidden="true" /> Senden
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted">Erscheint ruhig oben auf allen Geräten (keine Töne, keine Push-Benachrichtigung). Es gibt immer nur einen aktuellen Impuls.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {BROADCAST_PRESETS.map((p) => (
          <button key={p} onClick={() => setText(p)} className="rounded-full border border-navy-200 px-3 py-1.5 text-left text-sm text-navy hover:bg-navy-50">
            {p}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-semibold text-navy">
        Eigener Text
        <textarea rows={3} maxLength={200} value={text} onChange={(e) => setText(e.target.value)} className={cx(inputClass, "font-normal")} />
      </label>
      {err && <Notice tone="error" className="mt-3">{err}</Notice>}
    </Dialog>
  );
}

function DetailDialog({ p, now, onClose, act }: { p: TeacherParticipantView | null; now: number; onClose: () => void; act: (a: Record<string, unknown>) => Promise<string | null> }) {
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  if (!p) return null;
  const cat = GOAL_CATEGORIES.find((c) => c.id === p.goal?.category);
  return (
    <>
      <Dialog open={!!p} onClose={() => { setSent(false); setErr(null); onClose(); }} title={p.codename} size="lg">
        <div className="space-y-4 text-[15px]">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={p.status} />
            <span className="text-xs text-muted">Letzte Aktualisierung: {ago(now - p.updatedAt)} · beigetreten {ago(now - p.joinedAt)}</span>
          </div>
          <section>
            <h3 className="text-xs font-bold tracking-wide text-ziel-strong uppercase">Lernziel</h3>
            {p.goal ? (
              <>
                <p className="mt-1 text-navy">{p.goal.text}</p>
                {cat && <p className="text-sm text-muted">{cat.label}</p>}
                {p.goal.criterion && <p className="mt-1 text-sm text-navy">Erfolgskriterium: {p.goal.criterion}</p>}
                {p.goal.plannedMinutes && <p className="text-sm text-muted">Geplant: {p.goal.plannedMinutes} Minuten</p>}
              </>
            ) : (
              <p className="mt-1 text-muted italic">Noch nicht festgelegt.</p>
            )}
          </section>
          <section>
            <h3 className="text-xs font-bold tracking-wide text-planen-strong uppercase">
              Arbeitsschritte ({p.stepsDone}/{p.stepsTotal})
            </h3>
            {p.steps.length > 0 ? (
              <ul className="mt-1 space-y-1">
                {p.steps.map((s) => (
                  <li key={s.id} className={cx("flex items-center gap-2", s.done ? "text-muted line-through" : "text-navy")}>
                    {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-planen" aria-label="erledigt" /> : <span className="h-4 w-4 shrink-0 rounded-full border-2 border-navy-200" aria-label="offen" />}
                    {s.text}
                    {s.minutes ? <span className="text-xs text-muted no-underline">({s.minutes}′)</span> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted italic">Noch keine Schritte geplant.</p>
            )}
          </section>
          {p.support.status !== "none" && (
            <section className="rounded-xl bg-danger-tint p-3">
              <h3 className="text-xs font-bold tracking-wide text-danger uppercase">Unterstützung</h3>
              <p className="mt-1 text-navy">{p.support.type && SUPPORT_TYPE_LABEL[p.support.type]}</p>
              {p.support.note && <p className="text-sm text-navy">„{p.support.note}“</p>}
              <p className="text-xs text-muted">{p.support.requestedAt && `angefragt ${ago(now - p.support.requestedAt)}`}</p>
              <div className="mt-2 flex gap-2">
                {p.support.status === "requested" && (
                  <Button size="sm" onClick={async () => setErr(await act({ type: "ackSupport", participantId: p.id }))}>
                    Ich komme
                  </Button>
                )}
                <Button size="sm" variant="secondary" onClick={async () => setErr(await act({ type: "resolveSupport", participantId: p.id }))}>
                  Erledigt
                </Button>
              </div>
            </section>
          )}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted uppercase">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Kurznachricht an {p.codename}
            </h3>
            <p className="text-xs text-muted">Ohne Verlauf: Nur die letzte Nachricht wird angezeigt und mit Stundenende gelöscht.</p>
            <div className="mt-2 flex gap-2">
              <label htmlFor="msg" className="sr-only">
                Nachricht
              </label>
              <input id="msg" maxLength={200} value={msg} onChange={(e) => { setMsg(e.target.value); setSent(false); }} placeholder="z. B. Ich komme gleich zu dir." className={cx(inputClass, "mt-0")} />
              <Button
                disabled={!msg.trim()}
                onClick={async () => {
                  const e = await act({ type: "message", participantId: p.id, text: msg });
                  setErr(e);
                  if (!e) {
                    setMsg("");
                    setSent(true);
                  }
                }}
              >
                Senden
              </Button>
            </div>
            {sent && <p className="mt-1 text-sm text-planen-strong" role="status">Gesendet.</p>}
          </section>
          {err && <Notice tone="error">{err}</Notice>}
          <div className="border-t border-navy-100 pt-3">
            <Button variant="ghost" size="sm" onClick={() => setConfirmRemove(true)}>
              <UserMinus className="h-4 w-4" aria-hidden="true" /> Aus der Stunde entfernen
            </Button>
          </div>
        </div>
      </Dialog>
      <ConfirmDialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        onConfirm={async () => {
          const e = await act({ type: "removeParticipant", participantId: p.id });
          setConfirmRemove(false);
          if (!e) onClose();
          else setErr(e);
        }}
        title={`${p.codename} entfernen?`}
        confirmLabel="Entfernen und Daten löschen"
        danger
      >
        Sinnvoll z. B. für doppelte oder verwaiste Einträge. Die Daten dieses Codenamens werden sofort gelöscht; das Gerät kann mit dem aktuellen Code neu beitreten.
      </ConfirmDialog>
    </>
  );
}

