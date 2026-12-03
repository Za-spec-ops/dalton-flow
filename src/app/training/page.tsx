import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { PublicShell } from "@/components/site-chrome";
import { SegmentIcon } from "@/components/compass/icons";
import { PageTitle } from "@/components/ui";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { TRAININGS } from "@/lib/trainings";

export const metadata: Metadata = { title: "Training" };

export default function TrainingList() {
  return (
    <PublicShell wide>
      <PageTitle
        eyebrow="Training"
        title="Kurze Übungen für selbstständiges Lernen"
        lead="Jedes Training dauert nur wenige Minuten. Du übst eine Fähigkeit, die dir in jeder Daltonstunde hilft. Ohne Anmeldung, ohne Bewertung – nichts wird gespeichert."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TRAININGS.map((t) => {
          const seg = SEGMENT_BY_ID[t.segment];
          return (
            <li key={t.id}>
              <Link href={`/training/${t.id}`} className="group flex h-full flex-col rounded-2xl border-t-4 bg-white p-5 shadow-soft transition hover:-translate-y-0.5" style={{ borderColor: seg.color.base }}>
                <span className="flex items-center gap-2 text-sm font-bold" style={{ color: seg.color.strong }}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: seg.color.tint }}>
                    <SegmentIcon id={seg.id} className="h-4 w-4" />
                  </span>
                  {seg.title}
                </span>
                <h2 className="mt-3 text-lg font-bold text-navy">{t.title}</h2>
                <p className="mt-1 flex-1 text-sm text-muted">{t.teaser}</p>
                <span className="mt-4 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted">
                    <Clock className="h-4 w-4" aria-hidden="true" /> ca. {t.minutes} Min.
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-navy">
                    Starten <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </PublicShell>
  );
}
