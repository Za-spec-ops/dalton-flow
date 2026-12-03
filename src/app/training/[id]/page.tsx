import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/site-chrome";
import { PageTitle } from "@/components/ui";
import { TrainingRunner } from "@/components/training/training-runner";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { SOURCES } from "@/lib/sources";
import { TRAINING_BY_ID, TRAININGS } from "@/lib/trainings";

export function generateStaticParams() {
  return TRAININGS.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: TRAINING_BY_ID[id]?.title ?? "Training" };
}

export default async function TrainingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = TRAINING_BY_ID[id];
  if (!t) notFound();
  const seg = SEGMENT_BY_ID[t.segment];
  return (
    <PublicShell>
      <Link href="/training" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-navy">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Alle Trainings
      </Link>
      <PageTitle eyebrow={`Training · ${seg.title}`} color={seg.color.strong} title={t.title} lead={t.teaser} />
      <TrainingRunner t={t} />
      <details className="mx-auto mt-8 max-w-2xl text-sm text-muted">
        <summary className="cursor-pointer font-semibold text-navy">Wissenschaftliche Grundlagen</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {t.sources.map((k) => (
            <li key={k}>{SOURCES[k]}</li>
          ))}
        </ul>
      </details>
    </PublicShell>
  );
}
