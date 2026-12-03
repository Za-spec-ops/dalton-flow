import { SEGMENT_BY_ID, type SegmentId } from "@/lib/compass";
import type { SupportLevel } from "@/lib/types";
import { SegmentIcon } from "@/components/compass/icons";

/** Kopf jeder Kompassseite: Leitfrage immer sichtbar, Erklärung je nach Unterstützungsstufe. */
export function SegmentHeader({ id, level, children }: { id: SegmentId; level: SupportLevel | null; children?: React.ReactNode }) {
  const s = SEGMENT_BY_ID[id];
  return (
    <header className="mb-5">
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase" style={{ color: s.color.strong }}>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: s.color.tint }}>
          <SegmentIcon id={id} className="h-4 w-4" />
        </span>
        {s.index + 1}. {s.title}
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{s.question}</h1>
      {level !== "selbststaendig" && <p className="mt-2 text-[15px] text-muted">{level === "unterstuetzt" ? s.explanation.split(". ")[0] + "." : s.explanation}</p>}
      {children}
    </header>
  );
}
