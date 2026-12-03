import type { SegmentId } from "@/lib/compass";
import type { ParticipantSelf } from "@/lib/types";

export function doneMap(me: ParticipantSelf): Partial<Record<SegmentId, boolean>> {
  return {
    ziel: !!me.goal,
    planen: me.planConfirmed,
    steuern: me.steps.length > 0 && me.steps.every((s) => s.done),
    reflexion: me.reflection.done,
  };
}
