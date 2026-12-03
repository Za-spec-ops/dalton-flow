"use client";
import { LOCAL_MODE } from "@/lib/mode";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, LifeBuoy, Send } from "lucide-react";
import { getStrategy } from "@/lib/strategies";
import { SUPPORT_TYPES, SUPPORT_TYPE_LABEL, type SupportType } from "@/lib/types";
import { Button, Card, Eyebrow, Notice, cx, inputClass } from "@/components/ui";
import { useStudent, useTick } from "@/components/student/student-provider";

export default function HilfePage() {
  const { snap, act, serverNow } = useStudent();
  useTick(15_000);
  const [type, setType] = useState<SupportType | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!snap) return null;
  const s = snap.me.support;

  async function send() {
    if (!type) return setError("Wähle aus, wobei du Unterstützung brauchst.");
    setBusy(true);
    setError(await act({ type: "requestSupport", supportType: type, note }));
    setBusy(false);
  }

  if (s.status !== "none") {
    const mins = s.requestedAt ? Math.max(0, Math.round((serverNow() - s.requestedAt) / 60_000)) : 0;
    return (
      <div className="space-y-4">
        <Card className={s.status === "acknowledged" ? "border-planen" : "border-danger/30"}>
          <Eyebrow color={s.status === "acknowledged" ? "var(--color-planen-strong)" : "var(--color-danger)"}>
            {LOCAL_MODE ? "Unterstützung holen" : s.status === "acknowledged" ? "Unterstützung aufgenommen" : "Anfrage gesendet"}
          </Eyebrow>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-navy">
            {s.status === "acknowledged" ? <CheckCircle2 className="h-7 w-7 text-planen" aria-hidden="true" /> : <LifeBuoy className="h-7 w-7 text-danger" aria-hidden="true" />}
            {LOCAL_MODE ? "Melde dich jetzt per Handzeichen." : s.status === "acknowledged" ? "Deine Lehrkraft kommt zu dir." : "Deine Lehrkraft sieht deine Anfrage."}
          </h1>
          <p className="mt-2 text-[15px] text-navy">
            {s.type && SUPPORT_TYPE_LABEL[s.type]} {s.note && <span className="text-muted">– „{s.note}“</span>}
          </p>
          <p className="mt-1 text-sm text-muted">{mins === 0 ? "gerade eben" : `vor ${mins} Min.`}{LOCAL_MODE ? "" : ` · als ${snap.me.codename}`}</p>
          {LOCAL_MODE && (
            <p className="mt-3 text-[15px] text-navy">
              Diese App sendet nichts an deine Lehrkraft. Sag beim Melden kurz, worum es geht – dann kann sie dir schneller helfen. Du kannst auch zuerst jemanden aus deiner Klasse fragen (Hilfekette).
            </p>
          )}
          <p className="mt-4 rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy">
            Bis dahin: Markiere die schwierige Stelle und mach mit einem anderen Schritt weiter. Hilfe anzufragen ist ein sinnvoller Schritt beim selbstständigen Lernen.
          </p>
          <Button variant="secondary" className="mt-4" loading={busy} onClick={async () => { setBusy(true); setError(await act({ type: "cancelSupport" })); setBusy(false); }}>
            {LOCAL_MODE ? "Hat sich erledigt" : s.status === "acknowledged" ? "Erledigt – Anfrage schließen" : "Hat sich erledigt – Anfrage zurückziehen"}
          </Button>
          {error && <Notice tone="error" className="mt-3">{error}</Notice>}
        </Card>
      </div>
    );
  }

  const selfHelp = type ? SUPPORT_TYPES.find((t) => t.id === type)?.selfHelp ?? [] : [];
  return (
    <div>
      <header className="mb-5">
        <Eyebrow color="var(--color-danger)">Unterstützung anfordern</Eyebrow>
        <h1 className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">Ich brauche Unterstützung.</h1>
        <p className="mt-2 text-[15px] text-muted">
          {LOCAL_MODE
            ? "Überleg kurz, wobei du Hilfe brauchst. Dann bekommst du Tipps für die Wartezeit und meldest dich per Handzeichen."
            : "Deine Lehrkraft sieht nur deinen Codenamen, dein Ziel und die Art der Anfrage. Niemand sonst sieht sie."}
        </p>
      </header>
      <Card>
        <fieldset>
          <legend className="text-lg font-bold text-navy">Wobei brauchst du Unterstützung?</legend>
          <div className="mt-3 grid gap-2">
            {SUPPORT_TYPES.map((t) => (
              <label key={t.id} className={cx("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-[15px] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-gold", type === t.id ? "border-danger bg-danger-tint font-semibold text-navy" : "border-navy-100 text-navy")}>
                <input type="radio" name="type" className="h-4.5 w-4.5 accent-[#B42318]" checked={type === t.id} onChange={() => setType(t.id)} />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>
        {!LOCAL_MODE && (
          <>
            <label htmlFor="note" className="mt-4 block text-[15px] font-semibold text-navy">
              Kurz beschreiben (optional)
              <span className="block text-sm font-normal text-muted">Was hast du schon versucht? Wo genau hakt es?</span>
            </label>
            <input id="note" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="z. B. Aufgabe 4b – ich weiß nicht, welche Formel passt" className={inputClass} />
          </>
        )}

        {selfHelp.length > 0 && (
          <div className="mt-4 rounded-xl bg-paper p-3" aria-live="polite">
            <p className="text-sm font-semibold text-navy">Während du wartest, kann dir das helfen:</p>
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {selfHelp.map((id) => (
                <li key={id}>
                  <Link href={`/lernen/strategien/${id}`} className="inline-block rounded-full border border-navy-200 bg-white px-3 py-1.5 text-sm font-semibold text-navy hover:bg-navy-50">
                    {getStrategy(id)?.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
        <Button size="lg" variant="danger" className="mt-5" onClick={send} loading={busy} disabled={!type}>
          <Send className="h-5 w-5" aria-hidden="true" /> {LOCAL_MODE ? "Ich melde mich jetzt" : "Anfrage senden"}
        </Button>
      </Card>
    </div>
  );
}
