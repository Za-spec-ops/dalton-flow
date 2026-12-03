"use client";
/** Skala 1–5 als Radiogruppe (tastaturbedienbar, mit Textankern). */
import { cx } from "./index";

export function Scale({
  name,
  value,
  onChange,
  low,
  high,
  legend,
  color = "var(--color-navy)",
}: {
  name: string;
  value: number | null;
  onChange: (v: number) => void;
  low: string;
  high: string;
  legend: string;
  color?: string;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-navy">{legend}</legend>
      <div className="mt-2 flex gap-2" role="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => {
          const checked = value === n;
          return (
            <label
              key={n}
              className={cx(
                "flex h-12 min-w-12 flex-1 cursor-pointer items-center justify-center rounded-xl border text-lg font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold",
                checked ? "border-transparent text-white" : "border-navy-200 bg-white text-navy hover:bg-navy-50",
              )}
              style={checked ? { background: color } : undefined}
            >
              <input type="radio" name={name} value={n} checked={checked} onChange={() => onChange(n)} className="sr-only" />
              {n}
            </label>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>1 = {low}</span>
        <span>5 = {high}</span>
      </div>
    </fieldset>
  );
}
