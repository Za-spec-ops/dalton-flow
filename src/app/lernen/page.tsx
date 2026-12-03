"use client";
import { LOCAL_MODE } from "@/lib/mode";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Lightbulb, Settings2, Shuffle } from "lucide-react";
import { SEGMENT_BY_ID, type SegmentId } from "@/lib/compass";
import { formatClock } from "@/lib/phases";
import { getStrategy } from "@/lib/strategies";
import { SUPPORT_LEVELS, type SupportLevel } from "@/lib/types";
import { CompassDial } from "@/components/compass/compass-dial";
import { Button, Card, Eyebrow, LinkButton, Notice, cx } from "@/components/ui";
import { useLessonStage, useStudent } from "@/components/student/student-provider";
import { doneMap } from "@/components/student/helpers";
import { TransparencyInfo } from "@/components/student/student-shell";

export default function LernenStart() {
  const { snap } = useStudent();
  const [changeLevel, setChangeLevel] = useState(false);
  if (!snap) return null;
  if (!snap.me.supportLevel || changeLevel) return <Welcome onDone={() => setChangeLevel(false)} />;
  return <Overview onChangeLevel={() => setChangeLevel(true)} />;
}

function Welcome({ onDone }: { onDone: () => void }) {
  const { snap, act, newCodename } = useStudent();
  const [level, setLevel] = useState<SupportLevel | null>(snap?.me.supportLevel ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!snap) return null;

  return (
    <div className="space-y-5">
      <Card>
        <Eyebrow>Willkommen in deiner Daltonstunde!</Eyebrow>
        <h1 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">Was möchtest du heute erreichen?</h1>
        {LOCAL_MODE ? (
          <div className="mt-4 rounded-xl bg-navy px-4 py-3 text-white">
            <p className="text-xs font-semibold text-navy-200">Dein Codename für diese Stunde</p>
            <p data-testid="codename-big" className="text-2xl font-extrabold tracking-wide text-gold">{snap.me.codename}</p>
            <p className="mt-1 text-xs text-navy-200">
              Zufällig ausgelost. Nenne deiner Lehrkraft diesen Namen. Hat jemand denselben? Dann lose neu. Am Ende der Stunde wird alles gelöscht.
            </p>
            {newCodename && (
              <button onClick={newCodename} className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-left text-xs font-semibold text-navy-100 underline underline-offset-2 hover:bg-white/10">
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" /> Anderen Namen auslosen
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-navy px-4 py-3 text-white">
            <p className="text-xs font-semibold text-navy-200">Dein Codename für diese Stunde</p>
            <p className="text-2xl font-extrabold tracking-wide text-gold">{snap.me.codename}</p>
            <p className="mt-1 text-xs text-navy-200">Zufällig erzeugt. Wenn du Hilfe anfragst, ruft deine Lehrkraft diesen Namen auf oder du meldest dich.</p>
          </div>
        )}
      </Card>

      <Card>
        <fieldset>
          <legend className="text-lg font-bold text-navy">Wie viel Unterstützung möchtest du heute?</legend>
          <p className="mt-1 text-sm text-muted">Du kannst das jederzeit ändern. Ziel ist, mit der Zeit immer selbstständiger zu werden.</p>
          <div className="mt-4 grid gap-3">
            {SUPPORT_LEVELS.map((l, i) => (
              <label
                key={l.id}
                className={cx(
                  "flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold",
                  level === l.id ? "border-navy bg-navy-50" : "border-navy-100 hover:border-navy-200",
                )}
              >
                <input type="radio" name="level" className="mt-1 h-5 w-5 accent-[#343B52]" checked={level === l.id} onChange={() => setLevel(l.id)} />
                <span>
                  <span className="flex items-center gap-2 font-bold text-navy">
                    {l.title}
                    <span className="flex gap-0.5" aria-hidden="true">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className={cx("h-1.5 w-4 rounded-full", d <= 2 - i ? "bg-gold" : "bg-navy-100")} />
                      ))}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{l.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
        <Button
          className="mt-5 w-full sm:w-auto"
          size="lg"
          disabled={!level}
          loading={saving}
          onClick={async () => {
            if (!level) return;
            setSaving(true);
            const err = await act({ type: "setSupportLevel", level });
            setSaving(false);
            if (err) setError(err);
            else onDone();
          }}
        >
          Los geht’s <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </Card>

      <details className="rounded-2xl border border-navy-100 bg-white p-5">
        <summary className="cursor-pointer font-semibold text-navy">{LOCAL_MODE ? "Wo sind meine Daten?" : "Was sieht meine Lehrkraft?"}</summary>
        <div className="mt-3">
          <TransparencyInfo />
        </div>
      </details>
    </div>
  );
}

function nextSegment(me: NonNullable<ReturnType<typeof useStudent>["snap"]>["me"], stage: string): SegmentId {
  if (stage === "reflexion" || stage === "nachlauf") return me.reflection.done ? "reflexion" : "reflexion";
  if (!me.goal) return "ziel";
  if (!me.planConfirmed) return "planen";
  return "steuern";
}

function Overview({ onChangeLevel }: { onChangeLevel: () => void }) {
  const { snap } = useStudent();
  const stage = useLessonStage();
  if (!snap || !stage) return null;
  const { me, lesson } = snap;
  const current = stage.stage === "nachlauf" ? null : stage.stage;
  const next = SEGMENT_BY_ID[nextSegment(me, stage.stage)];
  const phaseFraction = (stage.elapsedMs - stage.phaseStartMs) / Math.max(1, stage.phaseEndMs - stage.phaseStartMs);
  const sod = getStrategy(lesson.strategyOfDayId);
  const behind = current && current !== next.id && !(me.reflection.done && next.id === "reflexion");

  return (
    <div className="space-y-5">
      <div className="mx-auto w-full max-w-[270px] sm:max-w-[360px]">
        <CompassDial
          className="w-full"
          active={current}
          phaseFraction={phaseFraction}
          finished={stage.stage === "nachlauf"}
          done={doneMap(me)}
          center={current ? { eyebrow: "Noch", title: SEGMENT_BY_ID[current].shortTitle, value: formatClock(stage.remainingMs) } : { title: "Stunde vorbei" }}
          label="Dalton-Kompass – tippe ein Segment an, um es zu öffnen"
        />
      </div>

      <Card className="border-l-4" style={{ borderLeftColor: next.color.base } as React.CSSProperties}>
        <Eyebrow color={next.color.strong}>{me.reflection.done ? "Geschafft" : "Dein nächster Schritt"}</Eyebrow>
        <h1 className="mt-1 text-xl font-extrabold text-navy sm:text-2xl">{me.reflection.done ? "Reflexion abgeschlossen – gut gemacht!" : next.question}</h1>
        {behind && me.supportLevel !== "selbststaendig" && (
          <p className="mt-1 text-sm text-muted">
            Laut Uhr ist gerade „{SEGMENT_BY_ID[current!].title}“ dran. Du entscheidest selbst – ein klares Ziel und ein Plan helfen dir aber beim Arbeiten.
          </p>
        )}
        {me.goal && (
          <p className="mt-3 rounded-xl bg-navy-50 px-3 py-2 text-[15px] text-navy">
            <span className="font-semibold">Dein Ziel:</span> {me.goal.text}
          </p>
        )}
        <LinkButton href={me.reflection.done ? "/lernen/reflexion" : next.route} className="mt-4" size="lg" style={{ background: next.color.base }}>
          {me.reflection.done ? "Rückmeldung ansehen" : `${next.title} öffnen`} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </LinkButton>
      </Card>

      {sod && (
        <Link href={`/lernen/strategien/${sod.id}`} className="flex items-start gap-3 rounded-2xl border border-gold bg-gold-50 p-4 hover:bg-gold-100">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-gold-text" aria-hidden="true" />
          <span>
            <span className="block text-xs font-bold tracking-wide text-gold-text uppercase">Strategie des Tages</span>
            <span className="block font-bold text-navy">Heute ausprobieren: {sod.title}</span>
            <span className="block text-sm text-muted">{sod.summary}</span>
          </span>
        </Link>
      )}

      <button onClick={onChangeLevel} className="mx-auto flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-navy-50">
        <Settings2 className="h-4 w-4" aria-hidden="true" />
        Unterstützung: {SUPPORT_LEVELS.find((l) => l.id === me.supportLevel)?.title} – ändern
      </button>
    </div>
  );
}
