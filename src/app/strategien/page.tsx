import type { Metadata } from "next";
import { PublicShell } from "@/components/site-chrome";
import { PageTitle } from "@/components/ui";
import { StrategyLibrary } from "@/components/strategies/library";
import { STRATEGIES } from "@/lib/strategies";

export const metadata: Metadata = { title: "Lernstrategien" };

export default function Strategien() {
  return (
    <PublicShell>
      <PageTitle eyebrow="Lernstrategiebibliothek" title="Lernstrategien entdecken und ausprobieren" lead={`${STRATEGIES.length} wissenschaftlich fundierte Strategien – jede passend zu einem Segment des Dalton-Kompasses, mit kurzer Übung zum Ausprobieren.`} />
      <StrategyLibrary base="/strategien" />
    </PublicShell>
  );
}
