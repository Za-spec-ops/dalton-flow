import { notFound } from "next/navigation";
import { StrategyDetail } from "@/components/strategies/detail";
import { getStrategy } from "@/lib/strategies";

export default async function LessonStrategie({ params }: { params: Promise<{ id: string }> }) {
  const s = getStrategy((await params).id);
  if (!s) notFound();
  return <StrategyDetail s={s} base="/lernen/strategien" />;
}
