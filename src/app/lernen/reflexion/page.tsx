"use client";
import { LOCAL_MODE } from "@/lib/mode";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Download, Heart, Lock, Save } from "lucide-react";
import { reflectionFeedback } from "@/lib/coach";
import { draftGet, draftSet, saveResolution } from "@/lib/local";
import { getStrategy, STRATEGIES } from "@/lib/strategies";
import type { GoalAchieved } from "@/lib/types";
import { Button, Card, Notice, cx, inputClass } from "@/components/ui";
import { Scale } from "@/components/ui/scale";
import { SegmentHeader } from "@/components/student/segment-header";
import { useStudent } from "@/components/student/student-provider";

interface ReflDraft {
  goalAchieved: GoalAchieved | null;
  concentration: number | null;
  strategy: string;
  strategyHelped: "ja" | "teilweise" | "nein" | null;
  helped: string;
  hindered: string;
  nextTime: string;
  wantsSupportNext: boolean | null;
  satisfaction: number | null;
}

const EMPTY: ReflDraft = { goalAchieved: null, concentration: null, strategy: "", strategyHelped: null, helped: "", hindered: "", nextTime: "", wantsSupportNext: null, satisfaction: null };

function Choice<T extends string>({ name, legend, options, value, onChange }: { name: string; legend: string; options: [T, string][]; value: T | null; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-navy">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label key={v} className={cx("flex min-h-11 cursor-pointer items-center rounded-xl border-2 px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", value === v ? "border-reflexion bg-reflexion-tint text-reflexion-strong" : "border-navy-100 text-navy")}>
            <input type="radio" name={name} className="sr-only" checked={value === v} onChange={() => onChange(v)} />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ReflexionInner() {
  const { snap, act } = useStudent();
  const auto = useSearchParams().get("auto") === "1";
  const room = snap?.lesson.roomPublicId ?? "x";
  const [d, setD] = useState<ReflDraft>(() => draftGet<ReflDraft>(room, "reflection") ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => draftSet(room, "reflection", d), [room, d]);
  const set = (p: Partial<ReflDraft>) => setD((x) => ({ ...x, ...p }));

  const me = snap?.me;
  const feedback = useMemo(
    () =>
      d.goalAchieved
        ? reflectionFeedback({
            goalAchieved: d.goalAchieved,
            concentration: d.concentration ?? 3,
            satisfaction: d.satisfaction ?? 3,
            usedStrategy: d.strategy,
            requestedSupport: !!me && me.support.status !== "none",
            wantsSupportNext: !!d.wantsSupportNext,
          })
        : [],
    [d, me],
  );
  if (!snap || !me) return null;
  const level = me.supportLevel ?? "angeleitet";
  const done = me.reflection.done;

  async function submit() {
    if (!d.goalAchieved || d.wantsSupportNext === null) return setError("Bitte beantworte mindestens Frage 1 und 7.");
    setBusy(true);
    setError(null);
    const err = await act({ type: "completeReflection", goalAchieved: d.goalAchieved, wantsSupportNext: d.wantsSupportNext });
    setBusy(false);
    if (err) setError(err);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function download() {
    const lines = [
      `DALTON FLOW – Meine Reflexion (${new Date().toLocaleDateString("de-DE")})`,
      "",
      `Mein Ziel: ${me!.goal?.text ?? "–"}`,
      `Ziel erreicht: ${d.goalAchieved ?? "–"}`,
      `Konzentration (1–5): ${d.concentration ?? "–"}`,
      `Strategie: ${d.strategy || "–"} (geholfen: ${d.strategyHelped ?? "–"})`,
      `Das hat mir geholfen: ${d.helped || "–"}`,
      `Das hat mich behindert: ${d.hindered || "–"}`,
      `Nächstes Mal mache ich anders: ${d.nextTime || "–"}`,
      `Zufriedenheit (1–5): ${d.satisfaction ?? "–"}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `reflexion-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const strategyOptions = [...new Set([...me.strategyIds, snap.lesson.strategyOfDayId])].map((id) => getStrategy(id)).filter(Boolean);

  return (
    <div>
      <SegmentHeader id="reflexion" level={level} />
      {auto && !done && (
        <Notice tone="info" className="mb-4" title="Die Reflexionsphase hat begonnen.">
          Nimm dir 2–3 Minuten für einen kurzen Rückblick.
        </Notice>
      )}

      {done && (
        <Card className="mb-4 border-reflexion/40">
          <p className="flex items-center gap-2 text-lg font-bold text-reflexion-strong">
            <Heart className="h-5 w-5" aria-hidden="true" /> Danke für deine Reflexion!
          </p>
          <ul className="mt-3 space-y-2 text-[15px] text-navy">
            {feedback.map((f) => (
              <li key={f} className="rounded-xl bg-reflexion-tint px-4 py-2.5">
                {f}
              </li>
            ))}
          </ul>
          {d.nextTime && (
            <div className="mt-4 rounded-xl border-2 border-dashed border-reflexion/40 p-4">
              <p className="text-xs font-bold tracking-wide text-reflexion-strong uppercase">Mein Vorsatz für die nächste Daltonstunde</p>
              <p className="mt-1 text-lg font-semibold text-navy">{d.nextTime}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => {
                    saveResolution(d.nextTime);
                    setSaved(true);
                  }}
                >
                  <Save className="h-4 w-4" aria-hidden="true" /> {saved ? "Auf diesem Gerät gemerkt" : "Auf diesem Gerät merken"}
                </Button>
                <Button size="sm" variant="soft" onClick={download}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Als Datei speichern
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted">Nur auf deinem Gerät, höchstens 14 Tage. Auf gemeinsam genutzten Schulgeräten lieber abschreiben oder als Datei speichern.</p>
            </div>
          )}
        </Card>
      )}

      <div className="space-y-4">
        <Card>
          <Choice<GoalAchieved>
            name="achieved"
            legend="1. Habe ich mein persönliches Lernziel erreicht?"
            options={[
              ["ja", "Ja, vollständig"],
              ["teilweise", "Teilweise"],
              ["nein", "Nein"],
            ]}
            value={d.goalAchieved}
            onChange={(v) => set({ goalAchieved: v })}
          />
          {me.goal && <p className="mt-2 text-sm text-muted">Dein Ziel: {me.goal.text}{me.goal.criterion ? ` · Kriterium: ${me.goal.criterion}` : ""}</p>}
        </Card>
        <Card>
          <Scale name="rconc" legend="2. Wie gut konnte ich mich konzentrieren?" low="kaum" high="sehr gut" value={d.concentration} onChange={(v) => set({ concentration: v })} color="var(--color-reflexion)" />
        </Card>
        <Card>
          <label htmlFor="strat" className="text-[15px] font-semibold text-navy">
            3. Welche Lernstrategie habe ich eingesetzt?
          </label>
          {strategyOptions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {strategyOptions.map((st) => (
                <button key={st!.id} onClick={() => set({ strategy: st!.title })} className={cx("rounded-full border px-3 py-1.5 text-sm font-semibold", d.strategy === st!.title ? "border-reflexion bg-reflexion-tint text-reflexion-strong" : "border-navy-200 text-navy")}>
                  {st!.title}
                </button>
              ))}
            </div>
          )}
          <input id="strat" list="strategy-list" value={d.strategy} maxLength={100} onChange={(e) => set({ strategy: e.target.value })} placeholder="z. B. Active Recall" className={inputClass} />
          <datalist id="strategy-list">
            {STRATEGIES.map((s) => (
              <option key={s.id} value={s.title} />
            ))}
          </datalist>
          {d.strategy && (
            <div className="mt-3">
              <Choice name="helped-s" legend="Hat mir die Strategie geholfen?" options={[["ja", "Ja"], ["teilweise", "Teilweise"], ["nein", "Nein"]]} value={d.strategyHelped} onChange={(v) => set({ strategyHelped: v })} />
            </div>
          )}
        </Card>
        <Card className="space-y-4">
          <label className="block text-[15px] font-semibold text-navy">
            4. Was hat mir heute beim Lernen besonders geholfen?
            <textarea rows={2} maxLength={300} value={d.helped} onChange={(e) => set({ helped: e.target.value })} className={cx(inputClass, "font-normal")} />
          </label>
          <label className="block text-[15px] font-semibold text-navy">
            5. Was hat mich abgelenkt oder behindert?
            <textarea rows={2} maxLength={300} value={d.hindered} onChange={(e) => set({ hindered: e.target.value })} className={cx(inputClass, "font-normal")} />
          </label>
          <label className="block text-[15px] font-semibold text-navy">
            6. Was möchte ich in der nächsten Daltonstunde anders machen?
            {level === "angeleitet" && <span className="block text-sm font-normal text-muted">Tipp: Formuliere einen konkreten Vorsatz, z. B. „Ich lege mein Handy vor Beginn in die Tasche.“</span>}
            <textarea rows={2} maxLength={300} value={d.nextTime} onChange={(e) => set({ nextTime: e.target.value })} className={cx(inputClass, "font-normal")} />
          </label>
        </Card>
        <Card>
          <Choice<"ja" | "nein">
            name="support-next"
            legend="7. Brauche ich Unterstützung für die nächste Stunde?"
            options={[
              ["ja", "Ja"],
              ["nein", "Nein"],
            ]}
            value={d.wantsSupportNext === null ? null : d.wantsSupportNext ? "ja" : "nein"}
            onChange={(v) => set({ wantsSupportNext: v === "ja" })}
          />
          <div className="mt-5">
            <Scale name="sat" legend="Wie zufrieden bist du mit deiner heutigen Arbeitsweise?" low="gar nicht" high="sehr" value={d.satisfaction} onChange={(v) => set({ satisfaction: v })} color="var(--color-reflexion)" />
          </div>
        </Card>

        <p className="flex items-start gap-2 text-sm text-muted">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {LOCAL_MODE
            ? "Alle Antworten bleiben auf deinem Gerät und werden mit dem Stundenende gelöscht – außer deinem Vorsatz, wenn du ihn ausdrücklich merkst."
            : "Deine Antworten auf die Fragen 2–6 bleiben auf deinem Gerät. Deine Lehrkraft erfährt nur, dass du fertig bist, ob du dein Ziel erreicht hast (nur als Klassenübersicht) und ob du Unterstützung wünschst."}
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        <Button size="lg" onClick={submit} loading={busy} style={{ background: "var(--color-reflexion)" }}>
          {done ? "Reflexion aktualisieren" : "Reflexion abschließen"}
        </Button>
      </div>
    </div>
  );
}

export default function ReflexionPage() {
  return (
    <Suspense>
      <ReflexionInner />
    </Suspense>
  );
}
