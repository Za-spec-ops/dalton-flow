import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/site-chrome";
import { StrategyDetail } from "@/components/strategies/detail";
import { STRATEGIES, getStrategy } from "@/lib/strategies";

export function generateStaticParams() {
  return STRATEGIES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = getStrategy((await params).id);
  return { title: s?.title ?? "Strategie" };
}

export default async function StrategiePage({ params }: { params: Promise<{ id: string }> }) {
  const s = getStrategy((await params).id);
  if (!s) notFound();
  return (
    <PublicShell>
      <StrategyDetail s={s} base="/strategien" />
    </PublicShell>
  );
}
