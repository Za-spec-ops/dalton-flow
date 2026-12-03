import Link from "next/link";
import { ArrowLeft, BookMarked } from "lucide-react";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { SOURCES } from "@/lib/sources";
import { CATEGORIES, EVIDENCE_META, type Strategy } from "@/lib/strategies";
import { Card } from "@/components/ui";
import { SegmentIcon } from "@/components/compass/icons";
import { PracticeView, StrategyReflection } from "./practice";

export function StrategyDetail({ s, base }: { s: Strategy; base: string }) {
  const main = SEGMENT_BY_ID[s.segments[0]];
  const cats = s.categories.map((c) => CATEGORIES.find((x) => x.id === c)!);
  return (
    <article>
      <Link href={base} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-navy hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Alle Strategien
      </Link>
      <header className="mt-3 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {s.segments.map((seg) => (
            <span key={seg} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: SEGMENT_BY_ID[seg].color.tint, color: SEGMENT_BY_ID[seg].color.strong }}>
              <SegmentIcon id={seg} className="h-3.5 w-3.5" /> {SEGMENT_BY_ID[seg].title}
            </span>
          ))}
          {cats.map((c) => (
            <span key={c.id} className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-600">
              {c.letter}. {c.title}
            </span>
          ))}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy">{s.title}</h1>
        <p className="mt-1 text-lg text-muted">{s.summary}</p>
      </header>

      <div className="space-y-4">
        <Card>
          <h2 className="text-lg font-bold text-navy">1. Was ist das?</h2>
          <p className="mt-1 text-[15px] text-ink">{s.what}</p>
          <h2 className="mt-5 text-lg font-bold text-navy">2. Warum hilft das?</h2>
          <p className="mt-1 text-[15px] text-ink">{s.why}</p>
          <h2 className="mt-5 text-lg font-bold text-navy">3. Wann ist die Strategie sinnvoll?</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] text-ink">
            {s.when.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          <h2 className="mt-5 text-lg font-bold text-navy">4. Wie funktioniert sie?</h2>
          <ol className="mt-2 space-y-2">
            {s.how.map((h, i) => (
              <li key={h} className="flex gap-3 text-[15px] text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: main.color.base }} aria-hidden="true">
                  {i + 1}
                </span>
                {h}
              </li>
            ))}
          </ol>
        </Card>

        <Card className="border-2" style={{ borderColor: main.color.tintStrong } as React.CSSProperties}>
          <h2 className="text-lg font-bold" style={{ color: main.color.strong }}>
            5. Jetzt ausprobieren!
          </h2>
          <div className="mt-2">
            <PracticeView practice={s.practice} color={main.color.base} />
          </div>
          <p className="mt-3 text-xs text-muted">Deine Eingaben bleiben in diesem Browserfenster und werden nicht gespeichert oder übertragen.</p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-navy">6. Reflexion</h2>
          <div className="mt-2">
            <StrategyReflection />
          </div>
        </Card>

        <details className="rounded-2xl border border-navy-100 bg-white p-5">
          <summary className="flex cursor-pointer items-center gap-2 font-semibold text-navy">
            <BookMarked className="h-4 w-4" aria-hidden="true" /> Wissenschaftlicher Hintergrund: {EVIDENCE_META[s.evidence].label}
          </summary>
          <p className="mt-2 text-sm text-muted">{EVIDENCE_META[s.evidence].description}</p>
          <p className="mt-2 text-sm text-ink">{s.evidenceNote}</p>
          <ul className="mt-3 space-y-1.5 text-xs text-muted">
            {s.sources.map((k) => (
              <li key={k}>{SOURCES[k]}</li>
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}
