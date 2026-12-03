import { Compass, ListChecks, Sparkles, Target, type LucideProps } from "lucide-react";
import type { SegmentId } from "@/lib/compass";

const MAP = { ziel: Target, planen: ListChecks, steuern: Compass, reflexion: Sparkles } as const;

export function SegmentIcon({ id, ...props }: { id: SegmentId } & LucideProps) {
  const I = MAP[id];
  return <I aria-hidden="true" {...props} />;
}
