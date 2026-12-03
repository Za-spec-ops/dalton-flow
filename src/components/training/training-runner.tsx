"use client";
/**
 * Führt durch ein Trainingsmodul. Alle Eingaben bleiben im Arbeitsspeicher dieser Seite –
 * nichts wird gespeichert oder übertragen. Beim Verlassen der Seite ist alles weg.
 */
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, CircleDashed, HelpCircle, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { ChoiceOption, Training, TrainingStep } from "@/lib/trainings";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { STRATEGY_BY_ID } from "@/lib/strategies";
import { checkGoal, GOAL_QUALITY_LABEL } from "@/lib/goal-check";
import { Button, cx, inputClass, ProgressBar } from "@/components/ui";

export function TrainingRunner({ t, strategyBase = "/strategien" }: { t: Training; strategyBase?: string }) {
  const seg = SEGMENT_BY_ID[t.segment];
  const [i, setI] = useState(0);
  const headRef = useRef<HTMLHeadingElement>(null);
  const total = t.steps.length;
  const finished = i >= total;

  const go = (n: number) => {
    setI(n);
    // Fokus auf die neue Überschrift – wichtig für Screenreader und Tastatur
    requestAnimationFrame(() => headRef.current?.focus());
  };

  return (
    <div className="mx-auto max-w-2xl">
      <ProgressBar value={Math.min(i, total)} max={total} color={seg.color.base} label={`Fortschritt im Training: Schritt ${Math.min(i + 1, total)} von ${total}`} />
      <p className="mt-2 text-sm text-muted">
        {finished ? "Abgeschlossen" : `Schritt ${i + 1} von ${total}`}
      </p>

      <div className="mt-4 rounded-2xl border-t-4 bg-white p-5 shadow-soft sm:p-7" style={{ borderColor: seg.color.base }}>
        {finished ? (
          <>
            <h2 ref={headRef} tabIndex={-1} className="text-2xl font-extrabold text-navy outline-none">
              Geschafft!
            </h2>
            <p className="mt-2 text-[15px] text-navy">
              Du hast das Training „{t.title}“ abgeschlossen. Am meisten bringt es, wenn du das Geübte gleich in deiner nächsten Daltonstunde anwendest.
            </p>
            <h3 className="mt-5 text-sm font-bold tracking-wider text-muted uppercase">Zum Weiterlesen</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {t.strategyIds.map((id) => (
                <Link key={id} href={`${strategyBase}/${id}`} className="rounded-full border border-navy-100 px-3 py-1.5 text-sm font-semibold text-navy hover:bg-navy-50">
                  {STRATEGY_BY_ID[id]?.title ?? id}
                </Link>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => go(0)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Noch einmal
              </Button>
            </div>
          </>
        ) : (
          <StepView key={i} step={t.steps[i]} color={seg.color.base} headRef={headRef} />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => go(Math.max(0, i - 1))} disabled={i === 0}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Zurück
        </Button>
        {!finished && (
          <Button onClick={() => go(i + 1)}>
            {i === total - 1 ? "Abschließen" : "Weiter"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-muted">Deine Eingaben werden nicht gespeichert und nicht übertragen.</p>
    </div>
  );
}

function StepView({ step, color, headRef }: { step: TrainingStep; color: string; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <>
      <h2 ref={headRef} tabIndex={-1} className="text-xl font-extrabold text-navy outline-none sm:text-2xl">
        {step.title}
      </h2>
      <div className="mt-3">
        {step.kind === "info" && <InfoStep s={step} />}
        {step.kind === "choice" && <ChoiceStep s={step} color={color} />}
        {step.kind === "goal" && <GoalStep s={step} />}
        {step.kind === "order" && <OrderStep s={step} />}
        {step.kind === "split" && <SplitStep s={step} />}
        {step.kind === "ifthen" && <IfThenStep s={step} color={color} />}
        {step.kind === "write" && <WriteStep s={step} />}
      </div>
    </>
  );
}

function InfoStep({ s }: { s: Extract<TrainingStep, { kind: "info" }> }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-ink sm:text-base">
      {s.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {s.example && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-navy-100 bg-paper px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-muted uppercase">
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Eher so nicht
            </p>
            <p className="mt-1 text-[15px] text-navy">{s.example.bad}</p>
          </div>
          <div className="rounded-xl border border-planen/30 bg-planen-tint px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-planen-strong uppercase">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Besser so
            </p>
            <p className="mt-1 text-[15px] text-navy">{s.example.good}</p>
          </div>
        </div>
      )}
    </div>
  );
}

const RATING: Record<ChoiceOption["rating"], { label: string; cls: string }> = {
  gut: { label: "Hilfreich", cls: "bg-planen-tint text-planen-strong" },
  teils: { label: "Teilweise hilfreich", cls: "bg-gold-50 text-gold-text" },
  weniger: { label: "Wenig hilfreich", cls: "bg-navy-50 text-navy-600" },
};

function ChoiceStep({ s, color }: { s: Extract<TrainingStep, { kind: "choice" }>; color: string }) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div>
      <p className="rounded-xl bg-paper px-4 py-3 text-[15px] text-navy">{s.scenario}</p>
      <p className="mt-3 font-semibold text-navy">{s.question}</p>
      <div className="mt-2 grid gap-2" role="group" aria-label={s.question}>
        {s.options.map((o, i) => (
          <button
            key={i}
            onClick={() => setSel(i)}
            aria-pressed={sel === i}
            className={cx("min-h-11 rounded-xl border-2 px-4 py-2.5 text-left text-[15px] text-navy transition", sel === i ? "bg-white" : "border-navy-100 hover:border-navy-200")}
            style={sel === i ? { borderColor: color } : undefined}
          >
            {o.text}
          </button>
        ))}
      </div>
      {sel !== null && (
        <div role="status" className="mt-3 rounded-xl bg-gold-50 px-4 py-3 text-[15px] text-navy">
          <span className={cx("mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold", RATING[s.options[sel].rating].cls)}>{RATING[s.options[sel].rating].label}</span>
          <p>{s.options[sel].feedback}</p>
        </div>
      )}
      <p className="mt-2 text-xs text-muted">Probiere ruhig mehrere Antworten aus. Manchmal sind mehrere Wege sinnvoll.</p>
    </div>
  );
}

function GoalStep({ s }: { s: Extract<TrainingStep, { kind: "goal" }> }) {
  const [text, setText] = useState("");
  const [criterion, setCriterion] = useState("");
  const check = useMemo(() => checkGoal(text, criterion), [text, criterion]);
  return (
    <div>
      <p className="text-[15px] text-navy">{s.prompt}</p>
      <label className="mt-3 block text-sm font-semibold text-navy">
        Mein Ziel
        <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={s.placeholder} className={cx(inputClass, "font-normal")} maxLength={300} />
      </label>
      <label className="mt-3 block text-sm font-semibold text-navy">
        Woran erkenne ich, dass ich es geschafft habe? <span className="font-normal text-muted">(optional)</span>
        <input value={criterion} onChange={(e) => setCriterion(e.target.value)} className={cx(inputClass, "font-normal")} maxLength={200} />
      </label>
      {text.trim().length > 0 && (
        <div className="mt-4 rounded-xl border border-navy-100 bg-paper p-4" aria-live="polite">
          <p className="flex items-center gap-2 text-sm font-bold text-navy">
            Zielcheck
            <span className={cx("rounded-full px-2 py-0.5 text-xs", check.quality === "konkret" ? "bg-planen-tint text-planen-strong" : check.quality === "auf-dem-weg" ? "bg-gold-50 text-gold-text" : "bg-ziel-tint text-ziel-strong")}>
              {GOAL_QUALITY_LABEL[check.quality]}
            </span>
          </p>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-3">
            {(
              [
                ["konkret", "Konkret"],
                ["handlung", "Tätigkeit klar"],
                ["ueberpruefbar", "Überprüfbar"],
              ] as const
            ).map(([k, l]) => (
              <li key={k} className={cx("flex items-center gap-1.5", check.checks[k] ? "text-planen-strong" : "text-muted")}>
                {check.checks[k] ? <Check className="h-4 w-4" aria-hidden="true" /> : <CircleDashed className="h-4 w-4" aria-hidden="true" />}
                {l}
                <span className="sr-only">{check.checks[k] ? ": erfüllt" : ": noch offen"}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-navy">{check.message}</p>
          {check.questions.length > 0 && (
            <ul className="mt-1 space-y-1 text-sm text-muted">
              {check.questions.map((q) => (
                <li key={q} className="flex gap-1.5">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-ziel" aria-hidden="true" />
                  {q}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Feste (nicht zufällige) Startreihenfolge – identisch auf Server und Client. */
function scramble<T>(items: T[]): T[] {
  const idx = items.map((_, i) => i);
  const order = [...idx.filter((i) => i % 2 === 1).reverse(), ...idx.filter((i) => i % 2 === 0)];
  return order.map((i) => items[i]);
}

function OrderStep({ s }: { s: Extract<TrainingStep, { kind: "order" }> }) {
  const [list, setList] = useState(() => scramble(s.items));
  const [checked, setChecked] = useState(false);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setList(next);
    setChecked(false);
  };
  const correct = list.filter((x, i) => s.items[i] === x).length;
  return (
    <div>
      <p className="text-[15px] text-navy">{s.prompt}</p>
      <ol className="mt-3 space-y-2">
        {list.map((item, i) => {
          const ok = checked && s.items[i] === item;
          return (
            <li key={item} className={cx("flex items-center gap-2 rounded-xl border-2 bg-white px-3 py-2", checked ? (ok ? "border-planen/50" : "border-gold") : "border-navy-100")}>
              <span className="w-6 shrink-0 text-center font-bold text-navy tabular">{i + 1}.</span>
              <span className="flex-1 text-[15px] text-navy">{item}</span>
              <button onClick={() => move(i, i - 1)} disabled={i === 0} className="flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-navy-50 disabled:opacity-30" aria-label={`„${item}“ nach oben`}>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button onClick={() => move(i, i + 1)} disabled={i === list.length - 1} className="flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-navy-50 disabled:opacity-30" aria-label={`„${item}“ nach unten`}>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
      <Button variant="secondary" className="mt-3" onClick={() => setChecked(true)}>
        Reihenfolge prüfen
      </Button>
      {checked && (
        <div role="status" className="mt-3 rounded-xl bg-gold-50 px-4 py-3 text-[15px] text-navy">
          <p className="font-semibold">
            {correct === list.length ? "Passt genau!" : `${correct} von ${list.length} Schritten stehen an der vorgeschlagenen Stelle.`}
          </p>
          <p className="mt-1">{s.explanation}</p>
        </div>
      )}
    </div>
  );
}

const VAGUE_STEP = /^(lernen|machen|arbeiten|üben|weiter ?machen|fertig ?machen|anfangen|mathe|deutsch|englisch)\.?$/i;

function SplitStep({ s }: { s: Extract<TrainingStep, { kind: "split" }> }) {
  const [steps, setSteps] = useState<string[]>(["", "", ""]);
  const filled = steps.map((x) => x.trim()).filter(Boolean);
  const vague = filled.filter((x) => VAGUE_STEP.test(x) || x.split(/\s+/).length < 2);
  const long = filled.filter((x) => x.length > 90);
  return (
    <div>
      <p className="text-[15px] text-navy">{s.prompt}</p>
      <ol className="mt-3 space-y-2">
        {steps.map((v, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-center font-bold text-navy">{i + 1}.</span>
            <input
              value={v}
              onChange={(e) => setSteps(steps.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={i === 0 ? s.placeholder : ""}
              aria-label={`Schritt ${i + 1}`}
              maxLength={140}
              className={cx(inputClass, "mt-0")}
            />
            {steps.length > 1 && (
              <button onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-navy-50" aria-label={`Schritt ${i + 1} entfernen`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ol>
      {steps.length < 6 && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setSteps([...steps, ""])}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Schritt hinzufügen
        </Button>
      )}
      {filled.length > 0 && (
        <ul className="mt-3 space-y-1.5 rounded-xl bg-paper p-4 text-sm" aria-live="polite">
          <Hint ok={filled.length >= 3 && filled.length <= 5}>
            {filled.length < 3 ? "Versuche, mindestens drei Schritte zu finden." : filled.length > 5 ? "Mehr als fünf Schritte? Prüfe, ob du welche zusammenfassen kannst." : "Gute Anzahl an Schritten."}
          </Hint>
          <Hint ok={vague.length === 0}>
            {vague.length === 0 ? "Deine Schritte beschreiben, was du tust." : `„${vague[0]}“ ist noch sehr allgemein. Was genau tust du dabei?`}
          </Hint>
          {long.length > 0 && <Hint ok={false}>Ein Schritt ist sehr lang. Lässt er sich in zwei kleinere teilen?</Hint>}
          <Hint ok>Frage dich: Ist der erste Schritt in wenigen Minuten machbar?</Hint>
        </ul>
      )}
    </div>
  );
}

function Hint({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={cx("flex gap-1.5", ok ? "text-planen-strong" : "text-navy")}>
      {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />}
      <span>{children}</span>
    </li>
  );
}

function IfThenStep({ s, color }: { s: Extract<TrainingStep, { kind: "ifthen" }>; color: string }) {
  const [when, setWhen] = useState("");
  const [then, setThen] = useState("");
  const chip = (active: boolean) =>
    cx("min-h-10 rounded-full border-2 px-3 py-1.5 text-left text-sm text-navy", active ? "bg-white font-semibold" : "border-navy-100 hover:border-navy-200");
  return (
    <div>
      <p className="text-[15px] text-navy">{s.prompt}</p>
      <fieldset className="mt-4">
        <legend className="text-sm font-bold text-navy">Wenn …</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {s.triggers.map((x) => (
            <button key={x} onClick={() => setWhen(x)} aria-pressed={when === x} className={chip(when === x)} style={when === x ? { borderColor: color } : undefined}>
              {x}
            </button>
          ))}
        </div>
        <input value={when} onChange={(e) => setWhen(e.target.value)} placeholder="… oder eigene Situation" aria-label="Wenn-Situation" maxLength={140} className={inputClass} />
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-sm font-bold text-navy">dann …</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {s.actions.map((x) => (
            <button key={x} onClick={() => setThen(x)} aria-pressed={then === x} className={chip(then === x)} style={then === x ? { borderColor: color } : undefined}>
              {x}
            </button>
          ))}
        </div>
        <input value={then} onChange={(e) => setThen(e.target.value)} placeholder="… oder eigene Handlung" aria-label="Dann-Handlung" maxLength={140} className={inputClass} />
      </fieldset>
      {when.trim() && then.trim() && (
        <div role="status" className="mt-4 rounded-xl px-4 py-3 text-[15px] font-semibold text-navy" style={{ background: "var(--color-gold-50)" }}>
          Mein Plan: Wenn {when.trim()}, dann {then.trim()}.
          <p className="mt-1 text-sm font-normal text-muted">
            Sprich den Plan einmal leise vor dir her oder schreibe ihn auf deine Lernkarte. Das hilft, ihn im richtigen Moment abzurufen.
          </p>
        </div>
      )}
    </div>
  );
}

function WriteStep({ s }: { s: Extract<TrainingStep, { kind: "write" }> }) {
  const [vals, setVals] = useState<string[]>(s.fields.map(() => ""));
  return (
    <div>
      <p className="text-[15px] text-navy">{s.prompt}</p>
      <div className="mt-3 space-y-3">
        {s.fields.map((f, i) => (
          <label key={f.label} className="block text-sm font-semibold text-navy">
            {f.label}
            <textarea rows={2} value={vals[i]} placeholder={f.placeholder} maxLength={400} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className={cx(inputClass, "font-normal")} />
          </label>
        ))}
      </div>
    </div>
  );
}
