"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SEGMENTS, SEGMENT_BY_ID, isSegmentId, type SegmentId } from "@/lib/compass";
import { SITUATIONS } from "@/lib/recommend";
import { CATEGORIES, EVIDENCE_META, STRATEGIES, getStrategy, type StrategyCategory } from "@/lib/strategies";
import { cx, inputClass } from "@/components/ui";
import { SegmentIcon } from "@/components/compass/icons";

export function StrategyLibrary({ base, initialSegment }: { base: string; initialSegment?: string }) {
  const [segment, setSegment] = useState<SegmentId | null>(isSegmentId(initialSegment) ? initialSegment : null);
  const [category, setCategory] = useState<StrategyCategory | null>(null);
  const [q, setQ] = useState("");
  const [situation, setSituation] = useState<string>("");
  // ?segment=… clientseitig lesen (funktioniert auch in der statischen Version)
  useEffect(() => {
    if (initialSegment) return;
    const s = new URLSearchParams(window.location.search).get("segment");
    if (isSegmentId(s)) setSegment(s);
  }, [initialSegment]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return STRATEGIES.filter(
      (s) =>
        (!segment || s.segments.includes(segment)) &&
        (!category || s.categories.includes(category)) &&
        (!term || `${s.title} ${s.summary} ${s.what}`.toLowerCase().includes(term)),
    );
  }, [segment, category, q]);
  const sit = SITUATIONS.find((s) => s.id === situation);

  return (
    <div className="space-y-6">
      <section aria-labelledby="sit-h" className="rounded-2xl border border-gold bg-gold-50 p-5">
        <h2 id="sit-h" className="text-lg font-bold text-navy">Was passt zu meiner Situation?</h2>
        <label htmlFor="situation" className="mt-1 block text-sm text-muted">
          Wähle aus, was gerade auf dich zutrifft – du bekommst passende Vorschläge.
        </label>
        <select id="situation" value={situation} onChange={(e) => setSituation(e.target.value)} className={cx(inputClass, "bg-white")}>
          <option value="">Situation auswählen …</option>
          {SITUATIONS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        {sit && (
          <div className="mt-3" aria-live="polite">
            <p className="text-[15px] text-navy">{sit.advice}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {sit.strategyIds.map((id) => (
                <li key={id}>
                  <Link href={`${base}/${id}`} className="inline-block rounded-full border border-navy-200 bg-white px-3 py-1.5 text-sm font-semibold text-navy hover:bg-navy-50">
                    {getStrategy(id)?.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-label="Filter">
        <p className="text-sm font-semibold text-navy">Nach Kompass-Segment</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => setSegment(null)} aria-pressed={!segment} className={cx("min-h-10 rounded-full border-2 px-3.5 text-sm font-semibold", !segment ? "border-navy bg-navy text-white" : "border-navy-100 bg-white text-navy")}>
            Alle
          </button>
          {SEGMENTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSegment(segment === s.id ? null : s.id)}
              aria-pressed={segment === s.id}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-3.5 text-sm font-semibold"
              style={segment === s.id ? { background: s.color.base, borderColor: s.color.base, color: "#fff" } : { borderColor: s.color.tintStrong, color: s.color.strong, background: "#fff" }}
            >
              <SegmentIcon id={s.id} className="h-4 w-4" /> {s.title}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Strategien durchsuchen</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 mt-0.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen, z. B. „Vokabeln“" className={cx(inputClass, "pl-9")} />
          </label>
          <label className="block">
            <span className="sr-only">Kategorie</span>
            <select value={category ?? ""} onChange={(e) => setCategory((e.target.value || null) as StrategyCategory | null)} className={inputClass}>
              <option value="">Alle Kategorien</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.letter}. {c.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <p className="text-sm text-muted" role="status">
        {list.length} Strategie{list.length === 1 ? "" : "n"}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((s) => (
          <li key={s.id}>
            <Link href={`${base}/${s.id}`} className="flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-4 shadow-soft transition hover:border-navy-200">
              <span className="flex flex-wrap gap-1.5">
                {s.segments.map((seg) => (
                  <span key={seg} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: SEGMENT_BY_ID[seg].color.tint, color: SEGMENT_BY_ID[seg].color.strong }}>
                    <SegmentIcon id={seg} className="h-3 w-3" />
                    {SEGMENT_BY_ID[seg].shortTitle}
                  </span>
                ))}
              </span>
              <span className="mt-2 text-base font-bold text-navy">{s.title}</span>
              <span className="mt-1 flex-1 text-sm text-muted">{s.summary}</span>
              <span className="mt-2 text-xs font-semibold text-navy-600">{EVIDENCE_META[s.evidence].label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
