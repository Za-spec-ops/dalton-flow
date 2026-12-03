"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { draftGet, draftSet } from "@/lib/local";
import { IF_TRIGGERS, STEP_TEMPLATES, STRATEGY_SUGGESTIONS, WORK_MINUTES } from "@/lib/plan-templates";
import { getStrategy } from "@/lib/strategies";
import { Button, Card, LinkButton, Notice, cx, inputClass } from "@/components/ui";
import { SegmentHeader } from "@/components/student/segment-header";
import { useStudent } from "@/components/student/student-provider";

interface DraftStep {
  key: string;
  id?: string;
  text: string;
  minutes: number | null;
  done?: boolean;
}
interface PlanDraft {
  steps: DraftStep[];
  ifThen: { when: string; then: string }[];
  strategyIds: string[];
}

const k = () => Math.random().toString(36).slice(2, 9);

export default function PlanenPage() {
  const { snap, act } = useStudent();
  const router = useRouter();
  const room = snap?.lesson.roomPublicId ?? "x";
  const me = snap?.me;
  const level = me?.supportLevel ?? "angeleitet";
  const category = me?.goal?.category ?? "eigenes";

  const [d, setD] = useState<PlanDraft>(() => {
    if (me && (me.steps.length > 0 || me.planConfirmed))
      return {
        steps: me.steps.map((s) => ({ key: k(), id: s.id, text: s.text, minutes: s.minutes, done: s.done })),
        ifThen: me.ifThen.map((x) => ({ when: x.when, then: x.then })),
        strategyIds: me.strategyIds,
      };
    return draftGet<PlanDraft>(room, "plan") ?? { steps: [], ifThen: [{ when: "", then: "" }], strategyIds: [] };
  });
  const [newStep, setNewStep] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => draftSet(room, "plan", d), [room, d]);

  const total = d.steps.reduce((a, s) => a + (s.minutes ?? 0), 0);
  const set = (p: Partial<PlanDraft>) => setD((x) => ({ ...x, ...p }));
  const updateStep = (i: number, p: Partial<DraftStep>) => set({ steps: d.steps.map((s, j) => (j === i ? { ...s, ...p } : s)) });
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= d.steps.length) return;
    const steps = [...d.steps];
    [steps[i], steps[j]] = [steps[j], steps[i]];
    set({ steps });
  };

  async function save() {
    const steps = d.steps.filter((s) => s.text.trim());
    if (steps.length === 0) return setError("Lege mindestens einen Arbeitsschritt an.");
    setSaving(true);
    setError(null);
    const err = await act({
      type: "setPlan",
      steps: steps.map((s) => ({ id: s.id, text: s.text, minutes: s.minutes, done: s.done })),
      ifThen: d.ifThen.filter((x) => x.when.trim() && x.then.trim()),
      strategyIds: d.strategyIds,
      confirm: true,
    });
    setSaving(false);
    if (err) setError(err);
    else router.push("/lernen/arbeiten");
  }

  if (!me) return null;

  return (
    <div>
      <SegmentHeader id="planen" level={level} />
      {!me.goal && (
        <Notice tone="warn" className="mb-4" title="Du hast noch kein Ziel festgelegt.">
          Ein Plan funktioniert am besten mit einem klaren Ziel. <Link href="/lernen/ziel" className="font-semibold underline">Zuerst Ziel setzen</Link>
        </Notice>
      )}
      {me.goal && (
        <p className="mb-4 rounded-xl border-l-4 border-ziel bg-white px-4 py-3 text-[15px] text-navy shadow-soft">
          <span className="text-xs font-bold tracking-wide text-ziel-strong uppercase">Mein Ziel</span>
          <br />
          {me.goal.text}
        </p>
      )}

      <div className="space-y-4">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-navy">Meine Arbeitsschritte</h2>
              {level !== "selbststaendig" && <p className="text-sm text-muted">Kleine Schritte (5–15 Minuten) machen den Start leichter.</p>}
            </div>
            {level !== "selbststaendig" && d.steps.length === 0 && (
              <Button variant="soft" size="sm" onClick={() => set({ steps: STEP_TEMPLATES[category].map((t) => ({ key: k(), text: t.text, minutes: t.minutes })) })}>
                <Wand2 className="h-4 w-4" aria-hidden="true" /> Vorschlag übernehmen
              </Button>
            )}
          </div>

          <ol className="mt-4 space-y-2">
            {d.steps.map((s, i) => (
              <li key={s.key} className="rounded-xl border border-navy-100 bg-paper p-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-planen text-sm font-bold text-white" aria-hidden="true">
                    {i + 1}
                  </span>
                  <label className="sr-only" htmlFor={`step-${s.key}`}>
                    Schritt {i + 1}
                  </label>
                  <input id={`step-${s.key}`} value={s.text} maxLength={200} onChange={(e) => updateStep(i, { text: e.target.value })} className={cx(inputClass, "mt-0 min-w-0 flex-1 py-2")} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 pl-9">
                  <label className="flex items-center gap-1.5 text-sm text-muted">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={120}
                      value={s.minutes ?? ""}
                      onChange={(e) => updateStep(i, { minutes: e.target.value ? Math.min(120, Math.max(1, Number(e.target.value))) : null })}
                      className="h-9 w-16 rounded-lg border border-navy-200 bg-white px-2 text-center text-navy"
                      aria-label={`Geschätzte Minuten für Schritt ${i + 1}`}
                    />
                    Min.
                  </label>
                  <div className="flex gap-1">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="flex h-9 w-9 items-center justify-center rounded-lg text-navy hover:bg-navy-50 disabled:opacity-30" aria-label={`Schritt ${i + 1} nach oben`}>
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button onClick={() => move(i, 1)} disabled={i === d.steps.length - 1} className="flex h-9 w-9 items-center justify-center rounded-lg text-navy hover:bg-navy-50 disabled:opacity-30" aria-label={`Schritt ${i + 1} nach unten`}>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button onClick={() => set({ steps: d.steps.filter((_, j) => j !== i) })} className="flex h-9 w-9 items-center justify-center rounded-lg text-danger hover:bg-danger-tint" aria-label={`Schritt ${i + 1} löschen`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newStep.trim() || d.steps.length >= 15) return;
              set({ steps: [...d.steps, { key: k(), text: newStep.trim(), minutes: null }] });
              setNewStep("");
            }}
          >
            <label htmlFor="new-step" className="sr-only">
              Neuer Arbeitsschritt
            </label>
            <input id="new-step" value={newStep} maxLength={200} onChange={(e) => setNewStep(e.target.value)} placeholder="Neuer Schritt, z. B. „Aufgaben 1–3 bearbeiten“" className={cx(inputClass, "mt-0")} />
            <Button type="submit" variant="secondary" aria-label="Schritt hinzufügen">
              <Plus className="h-5 w-5" />
            </Button>
          </form>

          {total > 0 && (
            <p className={cx("mt-3 rounded-xl px-3 py-2 text-sm", total > WORK_MINUTES ? "bg-gold-50 text-navy" : "bg-planen-tint text-planen-strong")} role="status">
              Geplant: <strong>{total} Minuten</strong> von etwa {WORK_MINUTES} Minuten Arbeitszeit.{" "}
              {total > WORK_MINUTES
                ? "Das wird knapp – kürze einen Schritt oder verschiebe ihn auf die nächste Stunde."
                : level !== "selbststaendig" && "Tipp: Menschen unterschätzen Zeit oft. Ein kleiner Puffer hilft."}
            </p>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-navy">Mein Wenn-dann-Plan</h2>
          {level !== "selbststaendig" && <p className="text-sm text-muted">Lege jetzt fest, was du tust, wenn etwas dazwischenkommt. Dann musst du später nicht lange überlegen.</p>}
          <div className="mt-3 space-y-3">
            {d.ifThen.map((x, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-navy-100 bg-paper p-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-navy">
                  Wenn …
                  <input value={x.when} maxLength={200} onChange={(e) => set({ ifThen: d.ifThen.map((y, j) => (j === i ? { ...y, when: e.target.value } : y)) })} className={cx(inputClass, "mt-1 font-normal")} placeholder="ich zum Handy greifen möchte," />
                </label>
                <label className="block text-sm font-semibold text-navy">
                  … dann …
                  <input value={x.then} maxLength={200} onChange={(e) => set({ ifThen: d.ifThen.map((y, j) => (j === i ? { ...y, then: e.target.value } : y)) })} className={cx(inputClass, "mt-1 font-normal")} placeholder="lege ich es weg." />
                </label>
              </div>
            ))}
          </div>
          {level !== "selbststaendig" && (
            <div className="mt-3">
              <p className="text-xs font-bold tracking-wide text-muted uppercase">Ideen</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {IF_TRIGGERS.map((t) => (
                  <button
                    key={t.when}
                    onClick={() => {
                      const empty = d.ifThen.findIndex((x) => !x.when.trim() && !x.then.trim());
                      const list = [...d.ifThen];
                      if (empty >= 0) list[empty] = { ...t };
                      else if (list.length < 3) list.push({ ...t });
                      else return;
                      set({ ifThen: list });
                    }}
                    className="rounded-full border border-planen/30 bg-planen-tint px-3 py-1.5 text-left text-sm text-planen-strong hover:bg-[#d6eedf]"
                  >
                    Wenn {t.when} …
                  </button>
                ))}
              </div>
            </div>
          )}
          {d.ifThen.length < 3 && (
            <Button variant="ghost" size="sm" className="mt-3" onClick={() => set({ ifThen: [...d.ifThen, { when: "", then: "" }] })}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Weiteren Plan hinzufügen
            </Button>
          )}
          <p className="mt-2 text-xs text-muted">Deine Wenn-dann-Pläne sieht nur du.</p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-navy">Welche Lernstrategie nutzt du?</h2>
          {level !== "selbststaendig" && <p className="text-sm text-muted">Passend zu deinem Ziel – du kannst auch eine eigene aus der Bibliothek wählen.</p>}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[...new Set([...STRATEGY_SUGGESTIONS[category], ...d.strategyIds])].map((id) => {
              const st = getStrategy(id);
              if (!st) return null;
              const on = d.strategyIds.includes(id);
              return (
                <label key={id} className={cx("flex cursor-pointer items-start gap-2.5 rounded-xl border-2 p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", on ? "border-planen bg-planen-tint" : "border-navy-100")}>
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4.5 w-4.5 accent-[#16803C]"
                    checked={on}
                    onChange={() => set({ strategyIds: on ? d.strategyIds.filter((x) => x !== id) : [...d.strategyIds, id] })}
                  />
                  <span>
                    <span className="block font-semibold text-navy">{st.title}</span>
                    <span className="block text-sm text-muted">{st.summary}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <LinkButton href="/lernen/strategien" variant="ghost" size="sm" className="mt-2">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Alle Strategien ansehen
          </LinkButton>
        </Card>

        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={save} loading={saving} style={{ background: "var(--color-planen)" }}>
            {me.planConfirmed ? "Plan aktualisieren" : "Plan speichern und loslegen"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
