import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/site-chrome";
import { CompassDial } from "@/components/compass/compass-dial";
import { SegmentIcon } from "@/components/compass/icons";
import { PageTitle } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import { SEGMENTS } from "@/lib/compass";

export const metadata: Metadata = { title: "Dalton-Kompass – Lernkarte" };

const HELP_CHAIN = [
  "Aufgabe noch einmal genau lesen und Schlüsselwörter markieren.",
  "Im Heft, Buch oder in den Materialien nachsehen.",
  "Eine passende Strategie aus der Bibliothek ausprobieren.",
  "Eine Mitschülerin oder einen Mitschüler fragen.",
  "Die Lehrkraft fragen – mit einer konkreten Frage.",
];

export default function KompassPage() {
  return (
    <PublicShell wide>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          eyebrow="Lernkarte zum Ausdrucken"
          title="Der Dalton-Kompass"
          lead="Vier Fragen begleiten dich durch jede Daltonstunde – mit oder ohne App. Drucke die Karte aus und lege sie neben dein Heft."
        />
        <PrintButton label="Lernkarte drucken" />
      </div>

      <div className="print-card grid items-start gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div className="mx-auto w-full max-w-[320px] lg:sticky lg:top-6">
          <CompassDial className="w-full" href="/kompass#{id}" label="Der Dalton-Kompass mit vier Segmenten" />
          <p className="mt-3 text-center text-sm text-muted">
            Der Kreis schließt sich: Was du in der Reflexion lernst, hilft dir beim nächsten Ziel.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2">
          {SEGMENTS.map((s) => (
            <li
              key={s.id}
              id={s.id}
              className="scroll-mt-6 break-inside-avoid rounded-2xl border-t-4 bg-white p-5 shadow-soft"
              style={{ borderColor: s.color.base }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold" style={{ color: s.color.strong }}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: s.color.tint }}>
                    <SegmentIcon id={s.id} className="h-5 w-5" />
                  </span>
                  {s.index + 1}. {s.title}
                </div>
                <span className="text-xs font-semibold text-muted">{s.window}</span>
              </div>
              <p className="mt-3 text-lg font-extrabold text-navy">{s.question}</p>
              <p className="mt-1 text-sm text-muted">{s.explanation}</p>
              <h3 className="mt-4 text-xs font-bold tracking-wider text-muted uppercase">Frag dich selbst</h3>
              <ul className="mt-1 space-y-1.5 text-[15px] text-ink">
                {s.selfQuestions.map((q) => (
                  <li key={q} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: s.color.base }} />
                    {q}
                  </li>
                ))}
              </ul>
              <Link href={`/strategien?segment=${s.id}`} className="no-print mt-4 inline-block text-sm font-semibold underline underline-offset-2" style={{ color: s.color.strong }}>
                Passende Strategien ansehen
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="break-inside-avoid rounded-2xl border border-navy-100 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-bold text-navy">Wenn es schwierig wird: die Hilfekette</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px]">
            {HELP_CHAIN.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
        </div>
        <div className="break-inside-avoid rounded-2xl border border-navy-100 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-bold text-navy">Mein Wenn-dann-Plan</h2>
          <p className="mt-1 text-sm text-muted">Lege vorher fest, was du in einer schwierigen Situation tust.</p>
          <div className="mt-4 space-y-4 text-[15px]">
            <p>
              <strong className="text-navy">Wenn</strong> <span className="inline-block w-[85%] border-b border-dashed border-navy-200">&nbsp;</span>
            </p>
            <p>
              <strong className="text-navy">dann</strong> <span className="inline-block w-[85%] border-b border-dashed border-navy-200">&nbsp;</span>
            </p>
          </div>
          <p className="mt-4 text-sm text-muted">
            Beispiel: Wenn ich bei einer Aufgabe länger als 5 Minuten feststecke, dann lese ich die Aufgabe noch einmal und markiere die Schlüsselwörter.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
