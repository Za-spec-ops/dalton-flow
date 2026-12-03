"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BellOff, BellRing, Check, ChevronDown, Compass, LifeBuoy, Lightbulb, Plus } from "lucide-react";
import { coachHint, FOCUS_IMPULSES } from "@/lib/coach";
import { MINUTE } from "@/lib/phases";
import { localGet, localSet } from "@/lib/local";
import { SITUATIONS } from "@/lib/recommend";
import { getStrategy } from "@/lib/strategies";
import { Button, Card, LinkButton, Notice, ProgressBar, cx, inputClass } from "@/components/ui";
import { SegmentHeader } from "@/components/student/segment-header";
import { useLessonStage, useStudent } from "@/components/student/student-provider";

interface ImpulseSettings {
  enabled: boolean;
  every: number;
  last: number;
}

export default function ArbeitenPage() {
  const { snap, act, serverNow } = useStudent();
  const stage = useLessonStage();
  const [newStep, setNewStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [situation, setSituation] = useState<string | null>(null);
  const [imp, setImp] = useState<ImpulseSettings>({ enabled: false, every: 15, last: 0 });

  useEffect(() => {
    const saved = localGet<ImpulseSettings>("df.session.impulses");
    if (saved) setImp(saved);
  }, []);
  const saveImp = (x: ImpulseSettings) => {
    setImp(x);
    localSet("df.session.impulses", x);
  };

  if (!snap || !stage) return null;
  const { me } = snap;
  const level = me.supportLevel ?? "angeleitet";
  const done = me.steps.filter((s) => s.done).length;
  const next = me.steps.find((s) => !s.done) ?? null;
  const hint = coachHint({
    stage: stage.stage,
    remainingMs: stage.remainingMs,
    supportLevel: me.supportLevel,
    hasGoal: !!me.goal,
    planConfirmed: me.planConfirmed,
    stepsDone: done,
    stepsTotal: me.steps.length,
    nextStep: next?.text ?? null,
  });
  const hintStrategy = hint?.strategyId ? getStrategy(hint.strategyId) : null;
  const now = serverNow();
  const impulseDue = imp.enabled && stage.stage === "steuern" && now - imp.last >= imp.every * MINUTE;
  const impulseText = FOCUS_IMPULSES[Math.floor(now / (imp.every * MINUTE)) % FOCUS_IMPULSES.length];
  const sit = situation ? SITUATIONS.find((s) => s.id === situation) : null;

  const toggle = async (id: string, value: boolean) => {
    const err = await act({ type: "toggleStep", stepId: id, done: value });
    setError(err);
  };

  return (
    <div>
      <SegmentHeader id="steuern" level={level} />

      <div className="space-y-4">
        {me.goal ? (
          <div className="rounded-2xl border-l-4 border-ziel bg-white px-4 py-3 shadow-soft">
            <p className="text-xs font-bold tracking-wide text-ziel-strong uppercase">Mein Ziel</p>
            <p className="text-[15px] font-semibold text-navy">{me.goal.text}</p>
            {me.goal.criterion && <p className="mt-1 text-sm text-muted">Erreicht, wenn: {me.goal.criterion}</p>}
          </div>
        ) : (
          <Notice tone="warn">
            Du hast noch kein Ziel. <Link href="/lernen/ziel" className="font-semibold underline">Ziel setzen</Link>
          </Notice>
        )}

        {impulseDue && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-steuern/30 bg-steuern-tint px-4 py-3">
            <p className="text-[15px] font-semibold text-navy">{impulseText}</p>
            <Button size="sm" variant="secondary" onClick={() => saveImp({ ...imp, last: now })}>
              Okay
            </Button>
          </div>
        )}

        <Card>
          {me.steps.length === 0 ? (
            <div>
              <p className="text-[15px] text-navy">Du hast noch keine Arbeitsschritte geplant.</p>
              <LinkButton href="/lernen/planen" className="mt-3" variant="secondary">
                Schritte planen
              </LinkButton>
            </div>
          ) : (
            <>
              {next ? (
                <div className="rounded-xl bg-steuern-tint p-4">
                  <p className="text-xs font-bold tracking-wide text-steuern-strong uppercase">Jetzt dran</p>
                  <p className="mt-1 text-lg font-bold text-navy">{next.text}</p>
                  {next.minutes && <p className="text-sm text-muted">geplant: {next.minutes} Minuten</p>}
                  <Button className="mt-3" onClick={() => toggle(next.id, true)} style={{ background: "var(--color-steuern)" }}>
                    <Check className="h-5 w-5" aria-hidden="true" /> Erledigt
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl bg-planen-tint p-4">
                  <p className="text-lg font-bold text-planen-strong">Alle Schritte erledigt!</p>
                  <p className="text-sm text-navy">Überprüfe deine Ergebnisse oder teste dich selbst. Du kannst auch einen weiteren Schritt hinzufügen.</p>
                </div>
              )}

              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-semibold text-navy">Fortschritt</span>
                  <span className="tabular text-muted">
                    {done} von {me.steps.length} Schritten
                  </span>
                </div>
                <ProgressBar value={done} max={me.steps.length} label="Fortschritt deiner Arbeitsschritte" />
              </div>

              <ul className="mt-4 space-y-1.5">
                {me.steps.map((s, i) => (
                  <li key={s.id}>
                    <label className={cx("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", s.done ? "border-navy-100 bg-paper" : "border-navy-100 bg-white")}>
                      <input type="checkbox" className="h-5 w-5 shrink-0 accent-[#C2510F]" checked={s.done} onChange={(e) => toggle(s.id, e.target.checked)} />
                      <span className={cx("flex-1 text-[15px]", s.done ? "text-muted line-through" : "text-navy")}>
                        <span className="sr-only">Schritt {i + 1}: </span>
                        {s.text}
                      </span>
                      {s.minutes && <span className="text-xs text-muted">{s.minutes}′</span>}
                    </label>
                  </li>
                ))}
              </ul>
              <form
                className="mt-3 flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newStep.trim()) return;
                  const err = await act({ type: "addStep", text: newStep });
                  setError(err);
                  if (!err) setNewStep("");
                }}
              >
                <label htmlFor="add-step" className="sr-only">
                  Schritt ergänzen
                </label>
                <input id="add-step" value={newStep} maxLength={200} onChange={(e) => setNewStep(e.target.value)} placeholder="Schritt ergänzen …" className={cx(inputClass, "mt-0")} />
                <Button type="submit" variant="secondary" aria-label="Schritt hinzufügen">
                  <Plus className="h-5 w-5" />
                </Button>
              </form>
            </>
          )}
          {error && <Notice tone="error" className="mt-3">{error}</Notice>}
        </Card>

        {hint && (
          <div className="flex items-start gap-3 rounded-2xl border border-navy-100 bg-white p-4">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-gold-text" aria-hidden="true" />
            <div className="text-[15px]">
              <p className="text-xs font-bold tracking-wide text-muted uppercase">Lerncoach</p>
              <p className="text-navy">{hint.text}</p>
              {hintStrategy && (
                <Link href={`/lernen/strategien/${hintStrategy.id}`} className="mt-1 inline-block text-sm font-semibold text-steuern-strong underline underline-offset-2">
                  Strategie: {hintStrategy.title}
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" size="lg" onClick={() => setHelpOpen((x) => !x)} aria-expanded={helpOpen}>
            <Compass className="h-5 w-5 text-steuern" aria-hidden="true" /> Was hilft mir, wenn es schwierig wird?
          </Button>
          <LinkButton href="/lernen/hilfe" variant="secondary" size="lg" className="border-danger/30">
            <LifeBuoy className="h-5 w-5 text-danger" aria-hidden="true" /> Ich brauche Unterstützung
          </LinkButton>
        </div>

        {helpOpen && (
          <Card>
            <h2 className="text-lg font-bold text-navy">Was passt gerade zu dir?</h2>
            <p className="text-sm text-muted">Wähle eine Situation. Es gibt nicht die eine richtige Lösung – probiere aus, was dir hilft.</p>
            <div className="mt-3 grid gap-2">
              {SITUATIONS.filter((s) => s.segment !== "ziel").map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSituation(s.id === situation ? null : s.id)}
                  aria-expanded={situation === s.id}
                  className={cx("flex min-h-11 items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-[15px]", situation === s.id ? "border-steuern bg-steuern-tint text-navy" : "border-navy-100 text-navy hover:border-navy-200")}
                >
                  {s.label}
                  <ChevronDown className={cx("h-4 w-4 shrink-0 transition", situation === s.id && "rotate-180")} aria-hidden="true" />
                </button>
              ))}
            </div>
            {sit && (
              <div className="mt-4 rounded-xl bg-paper p-4" aria-live="polite">
                <p className="text-[15px] text-navy">{sit.advice}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {sit.strategyIds.map((id) => {
                    const st = getStrategy(id);
                    return st ? (
                      <li key={id}>
                        <Link href={`/lernen/strategien/${id}`} className="block rounded-xl border border-navy-100 bg-white p-3 hover:border-steuern">
                          <span className="block font-semibold text-navy">{st.title}</span>
                          <span className="block text-sm text-muted">{st.summary}</span>
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
          </Card>
        )}

        {(me.ifThen.length > 0 || me.strategyIds.length > 0) && (
          <details className="rounded-2xl border border-navy-100 bg-white p-4">
            <summary className="cursor-pointer font-semibold text-navy">Mein Plan: Wenn-dann & Strategien</summary>
            {me.ifThen.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-[15px] text-navy">
                {me.ifThen.map((x) => (
                  <li key={x.id} className="rounded-lg bg-planen-tint px-3 py-2">
                    <strong>Wenn</strong> {x.when}, <strong>dann</strong> {x.then}.
                  </li>
                ))}
              </ul>
            )}
            {me.strategyIds.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {me.strategyIds.map((id) => (
                  <Link key={id} href={`/lernen/strategien/${id}`} className="rounded-full border border-navy-200 px-3 py-1.5 text-sm font-semibold text-navy hover:bg-navy-50">
                    {getStrategy(id)?.title}
                  </Link>
                ))}
              </div>
            )}
          </details>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-navy-200 px-4 py-3 text-sm">
          <span className="flex items-center gap-2 text-navy">
            {imp.enabled ? <BellRing className="h-4 w-4" aria-hidden="true" /> : <BellOff className="h-4 w-4 text-muted" aria-hidden="true" />}
            Konzentrationsimpulse {imp.enabled ? `alle ${imp.every} Min.` : "aus"}
          </span>
          <span className="flex items-center gap-2">
            {imp.enabled && (
              <select aria-label="Abstand der Impulse" value={imp.every} onChange={(e) => saveImp({ ...imp, every: Number(e.target.value) })} className="h-9 rounded-lg border border-navy-200 bg-white px-2 text-navy">
                {[10, 15, 20].map((m) => (
                  <option key={m} value={m}>
                    alle {m} Min.
                  </option>
                ))}
              </select>
            )}
            <Button size="sm" variant="soft" onClick={() => saveImp({ ...imp, enabled: !imp.enabled, last: serverNow() })}>
              {imp.enabled ? "Ausschalten" : "Einschalten"}
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}
