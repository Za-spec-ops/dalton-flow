"use client";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

/** Zeigt den lokal gemerkten Vorsatz der letzten Stunde (nur auf diesem Gerät) – mit Löschmöglichkeit. */
export function ResolutionCard({ get, clear }: { get: () => string | null; clear: () => void }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => setText(get()), [get]);
  if (!text) return null;
  return (
    <div className="rounded-2xl border-l-4 border-reflexion bg-reflexion-tint px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-reflexion-strong uppercase">Dein Vorsatz vom letzten Mal</p>
          <p className="mt-1 font-semibold text-navy">{text}</p>
          <p className="mt-1 text-sm text-muted">Kannst du ihn in dein heutiges Ziel einbauen?</p>
        </div>
        <button
          onClick={() => {
            clear();
            setText(null);
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-reflexion-strong hover:bg-white/60"
          aria-label="Vorsatz von diesem Gerät löschen"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
