"use client";
/** „Jetzt ausprobieren!“ – interaktive Mini-Übungen. Eingaben bleiben im Browser und werden nicht übertragen. */
import { useEffect, useState } from "react";
import { Eye, Pause, Play, RotateCcw } from "lucide-react";
import type { Practice } from "@/lib/strategies";
import { Button, cx, inputClass } from "@/components/ui";

export function PracticeView({ practice, color }: { practice: Practice; color: string }) {
  switch (practice.kind) {
    case "prompts":
      return <Prompts p={practice} />;
    case "timer":
      return <Timer p={practice} color={color} />;
    case "checklist":
      return <Checklist p={practice} />;
    case "choice":
      return <ChoiceView p={practice} color={color} />;
  }
}

function Prompts({ p }: { p: Extract<Practice, { kind: "prompts" }> }) {
  const [vals, setVals] = useState<string[]>(p.fields.map(() => ""));
  const [show, setShow] = useState(false);
  return (
    <div>
      <p className="text-[15px] text-navy">{p.intro}</p>
      <div className="mt-3 space-y-3">
        {p.fields.map((f, i) => (
          <label key={i} className="block text-sm font-semibold text-navy">
            {f.label}
            {f.multiline ? (
              <textarea rows={3} value={vals[i]} placeholder={f.placeholder} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className={cx(inputClass, "font-normal")} />
            ) : (
              <input value={vals[i]} placeholder={f.placeholder} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))} className={cx(inputClass, "font-normal")} />
            )}
          </label>
        ))}
      </div>
      {p.model && (
        <div className="mt-3">
          <Button variant="soft" size="sm" onClick={() => setShow((x) => !x)} aria-expanded={show}>
            <Eye className="h-4 w-4" aria-hidden="true" /> {show ? "Beispiel ausblenden" : "Beispiel zeigen"}
          </Button>
          {show && <p className="mt-2 rounded-xl bg-gold-50 px-4 py-3 text-[15px] text-navy">{p.model}</p>}
        </div>
      )}
    </div>
  );
}

function Timer({ p, color }: { p: Extract<Practice, { kind: "timer" }>; color: string }) {
  const [phase, setPhase] = useState<"work" | "break">("work");
  const total = (phase === "work" ? p.minutes : p.breakMinutes ?? 0) * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  useEffect(() => setLeft(total), [total]);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (left === 0 && running) setRunning(false);
  }, [left, running]);
  const mm = Math.floor(left / 60);
  const ss = (left % 60).toString().padStart(2, "0");
  return (
    <div>
      <p className="text-[15px] text-navy">{p.intro}</p>
      <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-paper p-5">
        <p className="text-xs font-bold tracking-wide text-muted uppercase">{phase === "work" ? "Fokuszeit" : "Pause"}</p>
        <p className="tabular text-5xl font-extrabold" style={{ color }} role="timer" aria-live="off">
          {mm}:{ss}
        </p>
        {left === 0 && (
          <p role="status" className="font-semibold text-navy">
            {phase === "work" ? "Geschafft! Zeit für eine kurze Pause." : "Pause vorbei – weiter geht’s."}
          </p>
        )}
        <div className="flex gap-2">
          <Button onClick={() => setRunning((r) => !r)} disabled={left === 0} style={{ background: color }}>
            {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {running ? "Pausieren" : "Starten"}
          </Button>
          <Button variant="secondary" onClick={() => { setRunning(false); setLeft(total); }} aria-label="Zurücksetzen">
            <RotateCcw className="h-4 w-4" />
          </Button>
          {p.breakMinutes && (
            <Button variant="soft" onClick={() => { setRunning(false); setPhase(phase === "work" ? "break" : "work"); }}>
              {phase === "work" ? "Zur Pause" : "Zur Fokuszeit"}
            </Button>
          )}
        </div>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-navy">
        {p.during.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </div>
  );
}

function Checklist({ p }: { p: Extract<Practice, { kind: "checklist" }> }) {
  const [on, setOn] = useState<boolean[]>(p.items.map(() => false));
  return (
    <div>
      <p className="text-[15px] text-navy">{p.intro}</p>
      <ul className="mt-3 space-y-1.5">
        {p.items.map((it, i) => (
          <li key={it}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-navy-100 bg-white px-3 py-2 text-[15px] text-navy has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold">
              <input type="checkbox" className="h-5 w-5 accent-[#343B52]" checked={on[i]} onChange={() => setOn(on.map((v, j) => (j === i ? !v : v)))} />
              {it}
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted" role="status">
        {on.filter(Boolean).length} von {p.items.length} abgehakt
      </p>
    </div>
  );
}

function ChoiceView({ p, color }: { p: Extract<Practice, { kind: "choice" }>; color: string }) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div>
      <p className="text-[15px] text-navy">{p.intro}</p>
      <p className="mt-3 rounded-xl bg-paper px-4 py-3 text-[15px] font-semibold text-navy">{p.scenario}</p>
      <div className="mt-3 grid gap-2">
        {p.options.map((o, i) => (
          <button key={i} onClick={() => setSel(i)} aria-pressed={sel === i} className={cx("min-h-11 rounded-xl border-2 px-4 py-2.5 text-left text-[15px] text-navy", sel === i ? "bg-white" : "border-navy-100 hover:border-navy-200")} style={sel === i ? { borderColor: color } : undefined}>
            {o.text}
          </button>
        ))}
      </div>
      {sel !== null && (
        <p role="status" className="mt-3 rounded-xl px-4 py-3 text-[15px] text-navy" style={{ background: "var(--color-gold-50)" }}>
          {p.options[sel].feedback}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">Probiere ruhig mehrere Antworten aus – es gibt nicht nur eine richtige.</p>
    </div>
  );
}

export function StrategyReflection() {
  const [v, setV] = useState<string | null>(null);
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-navy">Hat dir die Strategie geholfen?</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Ja", "Teilweise", "Nein", "Noch nicht ausprobiert"].map((o) => (
          <label key={o} className={cx("flex min-h-11 cursor-pointer items-center rounded-xl border-2 px-4 text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", v === o ? "border-reflexion bg-reflexion-tint text-reflexion-strong" : "border-navy-100 text-navy")}>
            <input type="radio" name="strat-refl" className="sr-only" checked={v === o} onChange={() => setV(o)} />
            {o}
          </label>
        ))}
      </div>
      {v && (
        <p className="mt-2 text-sm text-navy" role="status">
          {v === "Ja" && "Super – merk dir, in welcher Situation sie dir geholfen hat. Dann kannst du sie gezielt wieder einsetzen."}
          {v === "Teilweise" && "Was würdest du beim nächsten Mal anders machen? Oft hilft es, die Strategie etwas anzupassen."}
          {v === "Nein" && "Auch das ist eine wichtige Erkenntnis. Probiere beim nächsten Mal eine andere Strategie aus derselben Kategorie."}
          {v === "Noch nicht ausprobiert" && "Plane sie doch für deine nächste Daltonstunde ein."}
        </p>
      )}
      <p className="mt-1 text-xs text-muted">Deine Antwort wird nicht gespeichert.</p>
    </fieldset>
  );
}
