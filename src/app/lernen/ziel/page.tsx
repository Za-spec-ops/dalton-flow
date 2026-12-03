"use client";
import { LOCAL_MODE } from "@/lib/mode";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, CircleDashed, Eye, EyeOff, HelpCircle } from "lucide-react";
import { checkGoal, GOAL_QUALITY_LABEL } from "@/lib/goal-check";
import { clearResolution, draftGet, draftSet, getResolution } from "@/lib/local";
import { ResolutionCard } from "@/components/student/resolution-card";
import { GOAL_CATEGORIES, type GoalCategory } from "@/lib/types";
import { Button, Card, Label, Notice, cx, inputClass } from "@/components/ui";
import { Scale } from "@/components/ui/scale";
import { SegmentHeader } from "@/components/student/segment-header";
import { useStudent } from "@/components/student/student-provider";

const MINUTES = [10, 15, 20, 25, 30, 35];

interface GoalDraft {
  category: GoalCategory | null;
  text: string;
  criterion: string;
  plannedMinutes: number | null;
  concentration: number | null;
  shareConcentration: boolean;
}

export default function ZielPage() {
  const { snap, act } = useStudent();
  const router = useRouter();
  const room = snap?.lesson.roomPublicId ?? "x";
  const level = snap?.me.supportLevel ?? "angeleitet";

  const [d, setD] = useState<GoalDraft>(() => {
    const g = snap?.me.goal;
    if (g) return { ...g };
    return draftGet<GoalDraft>(room, "goal") ?? { category: null, text: "", criterion: "", plannedMinutes: null, concentration: null, shareConcentration: false };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showExample, setShowExample] = useState(level === "angeleitet");

  useEffect(() => draftSet(room, "goal", d), [room, d]);
  const check = useMemo(() => checkGoal(d.text, d.criterion), [d.text, d.criterion]);
  const cat = GOAL_CATEGORIES.find((c) => c.id === d.category);
  const set = (p: Partial<GoalDraft>) => setD((x) => ({ ...x, ...p }));

  async function save() {
    if (!d.category) return setError("Wähle zuerst aus, was du heute vorhast.");
    if (!d.text.trim()) return setError("Formuliere dein Ziel in einem Satz.");
    setSaving(true);
    setError(null);
    const err = await act({
      type: "setGoal",
      goal: { category: d.category, text: d.text, criterion: d.criterion, plannedMinutes: d.plannedMinutes, concentration: d.concentration, shareConcentration: d.shareConcentration },
    });
    setSaving(false);
    if (err) setError(err);
    else router.push("/lernen/planen");
  }

  return (
    <div>
      <SegmentHeader id="ziel" level={level} />
      <div className="space-y-4">
        <ResolutionCard get={getResolution} clear={clearResolution} />
        <Card>
          <fieldset>
            <legend className="text-lg font-bold text-navy">Was hast du heute vor?</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {GOAL_CATEGORIES.map((c) => (
                <label
                  key={c.id}
                  className={cx(
                    "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-[15px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold",
                    d.category === c.id ? "border-ziel bg-ziel-tint font-semibold text-ziel-strong" : "border-navy-100 text-navy hover:border-navy-200",
                  )}
                >
                  <input type="radio" name="cat" className="h-4.5 w-4.5 shrink-0 accent-[#1D5FD1]" checked={d.category === c.id} onChange={() => set({ category: c.id })} />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card>
          <Label htmlFor="goal" hint={level !== "selbststaendig" ? "Was genau möchtest du schaffen? Nenne Aufgabe, Seite, Thema oder Menge." : undefined}>
            Mein Ziel für heute
          </Label>
          <textarea
            id="goal"
            rows={3}
            maxLength={300}
            value={d.text}
            onChange={(e) => set({ text: e.target.value })}
            placeholder={cat?.example || "Ich …"}
            className={inputClass}
            aria-describedby="goal-check"
          />

          <div id="goal-check" className="mt-3" aria-live="polite">
            {d.text.trim().length > 0 && (
              <div className="rounded-xl border border-navy-100 bg-paper p-3">
                <p className="flex items-center gap-2 text-sm font-bold text-navy">
                  Zielcheck:
                  <span
                    className={cx(
                      "rounded-full px-2 py-0.5 text-xs",
                      check.quality === "konkret" ? "bg-planen-tint text-planen-strong" : check.quality === "auf-dem-weg" ? "bg-gold-50 text-gold-text" : "bg-ziel-tint text-ziel-strong",
                    )}
                  >
                    {GOAL_QUALITY_LABEL[check.quality]}
                  </span>
                </p>
                {level !== "selbststaendig" && (
                  <>
                    <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-3">
                      {(
                        [
                          ["konkret", "Konkret"],
                          ["handlung", "Klare Tätigkeit"],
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
                  </>
                )}
              </div>
            )}
          </div>

          {level !== "selbststaendig" && (
            <div className="mt-3">
              <button onClick={() => setShowExample((x) => !x)} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-ziel-strong" aria-expanded={showExample}>
                {showExample ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                Beispiel {showExample ? "ausblenden" : "ansehen"}
              </button>
              {showExample && (
                <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                  <p className="rounded-xl bg-navy-50 p-3">
                    <span className="block text-xs font-bold text-muted uppercase">Unpräzise</span>„Ich lerne Mathe.“
                  </p>
                  <p className="rounded-xl bg-ziel-tint p-3 text-navy">
                    <span className="block text-xs font-bold text-ziel-strong uppercase">Konkret</span>„Ich bearbeite heute die Aufgaben 3 bis 6 zu linearen Funktionen und überprüfe anschließend meine Ergebnisse.“
                  </p>
                </div>
              )}
            </div>
          )}
        </Card>

        <Card>
          <Label htmlFor="criterion" hint="Woran erkennst du am Ende, dass du dein Ziel erreicht hast?">
            Mein Erfolgskriterium
          </Label>
          <input id="criterion" maxLength={200} value={d.criterion} onChange={(e) => set({ criterion: e.target.value })} placeholder="z. B. Alle Ergebnisse stimmen mit den Lösungen überein." className={inputClass} />

          <fieldset className="mt-5">
            <legend className="text-[15px] font-semibold text-navy">Wie viel Zeit planst du dafür ein?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {MINUTES.map((m) => (
                <label
                  key={m}
                  className={cx(
                    "flex min-h-11 min-w-16 cursor-pointer items-center justify-center rounded-xl border-2 px-3 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold",
                    d.plannedMinutes === m ? "border-ziel bg-ziel-tint text-ziel-strong" : "border-navy-100 text-navy",
                  )}
                >
                  <input type="radio" name="min" className="sr-only" checked={d.plannedMinutes === m} onChange={() => set({ plannedMinutes: m })} />
                  {m} Min.
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5">
            <Scale name="conc" legend="Wie gut kannst du heute konzentriert arbeiten?" low="schwer" high="sehr gut" value={d.concentration} onChange={(v) => set({ concentration: v })} color="var(--color-ziel)" />
            {!LOCAL_MODE && (
              <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm text-navy">
                <input type="checkbox" className="mt-0.5 h-4.5 w-4.5 accent-[#1D5FD1]" checked={d.shareConcentration} onChange={(e) => set({ shareConcentration: e.target.checked })} />
                <span>
                  Meine Lehrkraft darf diese Einschätzung sehen <span className="text-muted">(freiwillig, standardmäßig aus)</span>
                </span>
              </label>
            )}
          </div>
        </Card>

        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={save} loading={saving} style={{ background: "var(--color-ziel)" }}>
            {snap?.me.goal ? "Ziel aktualisieren" : "Ziel festlegen"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
          <p className="text-sm text-muted">{LOCAL_MODE ? "Dein Ziel bleibt nur auf diesem Gerät." : "Erst beim Festlegen wird dein Ziel für deine Lehrkraft sichtbar."}</p>
        </div>
      </div>
    </div>
  );
}
