/**
 * Schlanke, barrierearme UI-Grundbausteine (ohne externe UI-Bibliothek).
 * Touch-Ziele ≥ 44 px, sichtbarer Fokus, Status nie nur über Farbe.
 */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold" | "soft";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-800 disabled:bg-navy-400",
  secondary: "bg-white text-navy border border-navy-200 hover:border-navy-400 hover:bg-navy-50",
  ghost: "text-navy hover:bg-navy-50",
  danger: "bg-danger text-white hover:bg-[#8f1c13]",
  gold: "bg-gold text-navy hover:bg-gold-600",
  soft: "bg-navy-50 text-navy hover:bg-navy-100",
};
const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5",
  md: "min-h-11 px-4 text-[15px] gap-2",
  lg: "min-h-13 px-6 text-base gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-70 select-none",
    VARIANTS[variant],
    SIZES[size],
    extra,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  loading,
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button {...rest} disabled={rest.disabled || loading} aria-busy={loading || undefined} className={buttonClass(variant, size, className)}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cx("animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Card({ className, children, as: As = "section", ...rest }: { className?: string; children: ReactNode; as?: "section" | "div" | "article" } & Record<string, unknown>) {
  return (
    <As {...rest} className={cx("rounded-2xl border border-navy-100 bg-white p-5 shadow-soft sm:p-6", className)}>
      {children}
    </As>
  );
}

export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <p className="text-xs font-bold tracking-[0.12em] uppercase" style={{ color: color ?? "var(--color-muted)" }}>
      {children}
    </p>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "help" | "ok" | "gold" | "info"; className?: string }) {
  const tones = {
    neutral: "bg-navy-50 text-navy-600 border-navy-100",
    help: "bg-danger-tint text-danger border-[#f5c2bd]",
    ok: "bg-success-tint text-planen-strong border-[#c5e6d1]",
    gold: "bg-gold-50 text-gold-text border-gold-100",
    info: "bg-ziel-tint text-ziel-strong border-[#c9dbf8]",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>{children}</span>;
}

export function Notice({ tone = "info", title, children, className, role }: { tone?: "info" | "warn" | "error" | "ok"; title?: string; children?: ReactNode; className?: string; role?: string }) {
  const tones = {
    info: "border-ziel/30 bg-ziel-tint text-navy",
    warn: "border-gold bg-gold-50 text-navy",
    error: "border-danger/40 bg-danger-tint text-danger",
    ok: "border-planen/30 bg-planen-tint text-navy",
  };
  return (
    <div role={role ?? (tone === "error" ? "alert" : "status")} className={cx("rounded-xl border px-4 py-3 text-sm", tones[tone], className)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5" : ""}>{children}</div>}
    </div>
  );
}

export function Label({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="block text-[15px] font-semibold text-navy">{children}</span>
      {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "mt-1.5 block w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-navy-400 focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold";

export function ProgressBar({ value, max, color = "var(--color-steuern)", label }: { value: number; max: number; color?: string; label: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${value} von ${max}`} className="h-2.5 w-full overflow-hidden rounded-full bg-navy-100">
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-8 w-8 shrink-0" />
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-wide text-navy">DALTON FLOW</span>
          <span className="block text-[11px] font-semibold text-muted">Dalton-Gymnasium Alsdorf</span>
        </span>
      )}
    </span>
  );
}

/** Bildmarke angelehnt an das Schullogo: Kreis (dunkelblau) + Bogen (gold). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M14 3 A17 17 0 0 1 14 37 L14 32 A12 12 0 0 0 14 8 Z" fill="#F0BC40" />
      <circle cx="14" cy="20" r="9" fill="#343B52" />
    </svg>
  );
}

export function PageTitle({ eyebrow, title, lead, color }: { eyebrow?: string; title: string; lead?: ReactNode; color?: string }) {
  return (
    <header className="mb-6">
      {eyebrow && <Eyebrow color={color}>{eyebrow}</Eyebrow>}
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{title}</h1>
      {lead && <p className="mt-2 max-w-2xl text-[15px] text-muted sm:text-base">{lead}</p>}
    </header>
  );
}
