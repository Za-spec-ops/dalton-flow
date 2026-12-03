"use client";
/**
 * Der Dalton-Kompass als interaktive Kreisgrafik.
 * - Vier Segmente im Uhrzeigersinn (zyklisch, mit Richtungspfeilen)
 * - Goldener Außenring = Fortschritt der Stunde im Kompassraum (Anlehnung an den Bogen im Schullogo)
 * - Dunkelblaues Zentrum (Kreis aus dem Logo) mit aktueller Phase
 * - Jedes Segment ist ein fokussierbarer Link; aktive Phase wird durch Farbe, Größe UND Text markiert
 */
import { useRouter } from "next/navigation";
import { SEGMENTS, type SegmentId } from "@/lib/compass";
import { SegmentIcon } from "./icons";
import { withBase } from "@/lib/base-path";

const GAP = 5; // Grad
const R_IN = 94;
const R_OUT = 164;
const R_RING = 184;

const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))] as const;

function arcPath(rIn: number, rOut: number, a0: number, a1: number) {
  const [x0, y0] = pt(rOut, a0);
  const [x1, y1] = pt(rOut, a1);
  const [x2, y2] = pt(rIn, a1);
  const [x3, y3] = pt(rIn, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0} ${y0} A${rOut} ${rOut} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${rIn} ${rIn} 0 ${large} 0 ${x3} ${y3} Z`;
}

function strokeArc(r: number, a0: number, a1: number) {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

const LINES: Record<SegmentId, string[]> = {
  ziel: ["Ziel", "setzen"],
  planen: ["Planen und", "handeln"],
  steuern: ["Lernen", "steuern"],
  reflexion: ["Reflektieren"],
};

export interface CompassDialProps {
  active?: SegmentId | null;
  /** Fortschritt innerhalb der aktiven Phase 0..1 (für den goldenen Zeitring) */
  phaseFraction?: number;
  /** Ganze Stunde vorbei? Dann ist der Ring voll. */
  finished?: boolean;
  done?: Partial<Record<SegmentId, boolean>>;
  /** Zähler je Segment (Lehrkraft-Dashboard) */
  counts?: Partial<Record<SegmentId, number>>;
  center?: { eyebrow?: string; title: string; value?: string };
  /** Linkziel je Segment: "route" (Schülerbereich), Vorlage wie "/kompass#{id}" oder "none" */
  href?: "route" | "none" | string;
  onSelect?: (id: SegmentId) => void;
  className?: string;
  label?: string;
}

export function CompassDial({
  active = null,
  phaseFraction = 0,
  finished = false,
  done = {},
  counts,
  center,
  href: hrefMode = "route",
  onSelect,
  className,
  label = "Dalton-Kompass",
}: CompassDialProps) {
  const router = useRouter();
  const activeIdx = active ? SEGMENTS.findIndex((s) => s.id === active) : -1;

  return (
    <svg viewBox="-200 -200 400 400" className={className} role="group" aria-label={label}>
      {/* Zeitring */}
      <circle r={R_RING} fill="none" stroke="var(--color-navy-100)" strokeWidth={8} />
      {SEGMENTS.map((s, i) => {
        const a0 = -90 + i * 90 + GAP / 2;
        const a1 = a0 + 90 - GAP;
        let frac = 0;
        if (finished || (activeIdx >= 0 && i < activeIdx)) frac = 1;
        else if (i === activeIdx) frac = Math.min(1, Math.max(0, phaseFraction));
        if (frac <= 0.001) return null;
        return <path key={s.id} d={strokeArc(R_RING, a0, a0 + (a1 - a0) * frac)} fill="none" stroke="var(--color-gold)" strokeWidth={8} strokeLinecap="round" />;
      })}

      {SEGMENTS.map((s, i) => {
        const isActive = s.id === active;
        const a0 = -90 + i * 90 + GAP / 2;
        const a1 = a0 + 90 - GAP;
        const mid = (a0 + a1) / 2;
        const rOut = isActive ? R_OUT + 8 : R_OUT;
        const rIn = isActive ? R_IN - 4 : R_IN;
        const [lx, ly] = pt((R_IN + R_OUT) / 2 + 2, mid);
        const fill = isActive ? s.color.base : s.color.tintStrong;
        const fg = isActive ? "#ffffff" : s.color.strong;
        const href = hrefMode === "none" ? null : hrefMode === "route" ? s.route : hrefMode.replace("{id}", s.id);
        const status = [isActive ? "aktuelle Phase" : null, done[s.id] ? "erledigt" : null, counts ? `${counts[s.id] ?? 0} Personen` : null]
          .filter(Boolean)
          .join(", ");
        const aria = `${i + 1}. ${s.title}: ${s.question}${status ? ` (${status})` : ""}`;
        const [cx, cy] = pt(R_OUT - 6, mid);

        const content = (
          <>
            <path className="compass-seg-shape" d={arcPath(rIn, rOut, a0, a1)} fill={fill} stroke="white" strokeWidth={2} strokeLinejoin="round" />
            <g transform={`translate(${lx} ${ly})`} fill={fg} style={{ pointerEvents: "none" }}>
              <SegmentIcon id={s.id} x={-12} y={LINES[s.id].length > 1 ? -34 : -26} width={24} height={24} color={fg} strokeWidth={2.25} />
              {LINES[s.id].map((line, li) => (
                <text key={li} y={(LINES[s.id].length > 1 ? 6 : 14) + li * 17} textAnchor="middle" fontSize={15} fontWeight={700} fill={fg}>
                  {line}
                </text>
              ))}
            </g>
            {done[s.id] && (
              <g transform={`translate(${cx} ${cy})`} style={{ pointerEvents: "none" }}>
                <circle r={11} fill="white" stroke={s.color.base} strokeWidth={2} />
                <path d="M-5 0 L-1.5 3.5 L5 -3.5" fill="none" stroke={s.color.strong} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {counts && (
              <g transform={`translate(${pt(R_RING - 2, mid)[0]} ${pt(R_RING - 2, mid)[1]})`} style={{ pointerEvents: "none" }}>
                <circle r={15} fill={s.color.base} stroke="white" strokeWidth={3} />
                <text y={5.5} textAnchor="middle" fontSize={15} fontWeight={800} fill="white">
                  {counts[s.id] ?? 0}
                </text>
              </g>
            )}
          </>
        );

        if (!href && !onSelect) return <g key={s.id} aria-label={aria} role="img">{content}</g>;
        return (
          <a
            key={s.id}
            href={href ? withBase(href) : "#"}
            className="compass-seg"
            aria-label={aria}
            aria-current={isActive ? "step" : undefined}
            onClick={(e) => {
              e.preventDefault();
              if (onSelect) onSelect(s.id);
              else if (href) router.push(href);
            }}
          >
            {content}
          </a>
        );
      })}

      {/* Richtungspfeile in den Lücken: Der Kompass ist ein Kreislauf */}
      {SEGMENTS.map((_, i) => {
        const a = -90 + i * 90;
        const [x, y] = pt((R_IN + R_OUT) / 2, a);
        return (
          <g key={`arrow-${i}`} transform={`translate(${x} ${y}) rotate(${a + 90})`} aria-hidden="true">
            <circle r={9} fill="var(--color-paper)" />
            <path d="M-3 -4.5 L2.5 0 L-3 4.5" fill="none" stroke="var(--color-navy-400)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}

      {/* Zentrum (Kreis aus dem Logo) */}
      <circle r={R_IN - 12} fill="var(--color-navy)" />
      {center ? (
        <g textAnchor="middle" aria-live="off">
          {center.eyebrow && (
            <text y={center.value ? -24 : -12} fontSize={12} fontWeight={700} fill="#c9ccd8" letterSpacing="1.5">
              {center.eyebrow.toUpperCase()}
            </text>
          )}
          <text y={center.value ? -3 : 10} fontSize={center.title.length > 12 ? 15 : 17} fontWeight={800} fill="white">
            {center.title}
          </text>
          {center.value && (
            <text y={30} fontSize={26} fontWeight={800} fill="var(--color-gold)" className="tabular">
              {center.value}
            </text>
          )}
        </g>
      ) : (
        <g textAnchor="middle">
          <text y={-4} fontSize={13} fontWeight={700} fill="#c9ccd8" letterSpacing="1.5">
            DALTON
          </text>
          <text y={16} fontSize={17} fontWeight={800} fill="white">
            KOMPASS
          </text>
        </g>
      )}
    </svg>
  );
}
