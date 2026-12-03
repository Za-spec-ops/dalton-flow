import { notFound } from "next/navigation";
import { StrategyDetail } from "@/components/strategies/detail";
import { getStrategy, STRATEGIES } from "@/lib/strategies";

export function generateStaticParams() {
  return STRATEGIES.map((s) => ({ id: s.id }));
}

export default async function LessonStrategie({ params }: { params: Promise<{ id: string }> }) {
  const s = getStrategy((await params).id);
  if (!s) notFound();
  return <StrategyDetail s={s} base="/lernen/strategien" />;
}
