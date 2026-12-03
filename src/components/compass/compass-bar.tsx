"use client";
/** Kompakte Kompassleiste (Kopfzeile während der Stunde): Wo bin ich? Was ist dran? */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { SEGMENTS, type SegmentId } from "@/lib/compass";
import { cx } from "@/components/ui";
import { SegmentIcon } from "./icons";

export function CompassBar({ current, done }: { current: SegmentId | null; done: Partial<Record<SegmentId, boolean>> }) {
  const path = usePathname();
  return (
    <nav aria-label="Dalton-Kompass" className="grid grid-cols-4 gap-1.5">
      {SEGMENTS.map((s) => {
        const here = path === s.route;
        const isCurrent = current === s.id;
        return (
          <Link
            key={s.id}
            href={s.route}
            aria-current={here ? "page" : undefined}
            aria-label={`${s.title}${isCurrent ? " – aktuelle Phase" : ""}${done[s.id] ? " – erledigt" : ""}`}
            className={cx(
              "relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1.5 text-center text-[11px] leading-tight font-bold transition-colors sm:flex-row sm:gap-1.5 sm:text-[13px]",
              here ? "text-white" : "bg-white",
            )}
            style={{
              borderColor: isCurrent || here ? s.color.base : "transparent",
              background: here ? s.color.base : isCurrent ? s.color.tint : undefined,
              color: here ? "#fff" : s.color.strong,
            }}
          >
            <SegmentIcon id={s.id} className="h-4 w-4 shrink-0" />
            <span>{s.shortTitle}</span>
            {done[s.id] && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 bg-white" style={{ borderColor: s.color.base }}>
                <Check className="h-3 w-3" strokeWidth={3} style={{ color: s.color.strong }} aria-hidden="true" />
              </span>
            )}
            {isCurrent && <span className="sr-only">(jetzt dran)</span>}
          </Link>
        );
      })}
    </nav>
  );
}
