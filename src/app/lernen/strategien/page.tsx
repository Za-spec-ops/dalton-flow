import { PageTitle } from "@/components/ui";
import { StrategyLibrary } from "@/components/strategies/library";

export default function LessonStrategien() {
  return (
    <>
      <PageTitle eyebrow="Lernstrategien" title="Welche Strategie hilft dir?" />
      <StrategyLibrary base="/lernen/strategien" />
    </>
  );
}
