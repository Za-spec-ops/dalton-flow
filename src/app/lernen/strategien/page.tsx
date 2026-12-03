import { PageTitle } from "@/components/ui";
import { StrategyLibrary } from "@/components/strategies/library";

export default async function LessonStrategien({ searchParams }: { searchParams: Promise<{ segment?: string }> }) {
  const { segment } = await searchParams;
  return (
    <>
      <PageTitle eyebrow="Lernstrategien" title="Welche Strategie hilft dir?" />
      <StrategyLibrary base="/lernen/strategien" initialSegment={segment} />
    </>
  );
}
