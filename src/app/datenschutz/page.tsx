import type { Metadata } from "next";
import { Check, Clock, EyeOff, Smartphone, Server, X } from "lucide-react";
import { PublicShell } from "@/components/site-chrome";
import { Notice, PageTitle } from "@/components/ui";
import { LocalPrivacy } from "@/components/local/local-privacy";
import { LOCAL_MODE } from "@/lib/mode";

export const metadata: Metadata = { title: "Datenschutz – verständlich erklärt" };

const SERVER_DATA = [
  "ein zufälliger Codename wie „Lernfuchs-27“ (wird für jede Stunde neu ausgelost)",
  "deine gewählte Unterstützungsstufe",
  "dein Lernziel, deine Arbeitsschritte und welche davon erledigt sind",
  "ob du Unterstützung angefordert hast (und welche Art)",
  "ob deine Reflexion abgeschlossen ist und ob du dir nächstes Mal Unterstützung wünschst",
];

const DEVICE_DATA = [
  "deine Reflexionstexte (was gut lief, was du verändern willst)",
  "Entwürfe, die du noch nicht abgeschickt hast",
  "deinen Vorsatz für die nächste Stunde – nur wenn du „Auf diesem Gerät merken“ wählst, höchstens 14 Tage",
  "deine Konzentrations-Selbsteinschätzung – außer du entscheidest dich ausdrücklich, sie zu teilen",
];

const NEVER = [
  "Name, E-Mail-Adresse, Klasse oder Geburtsdatum",
  "Passwörter oder Benutzerkonten für Schüler:innen",
  "Standort, Kamera, Mikrofon, Kontakte",
  "Noten oder Bewertungen",
  "Werbung, Tracking, Analysedienste, Cookies von Drittanbietern",
  "Weitergabe an KI-Dienste oder andere Firmen",
  "Tastatureingaben, Bildschirmaufnahmen, Verweildauer auf Seiten",
];

export default function DatenschutzSchueler() {
  if (LOCAL_MODE)
    return (
      <PublicShell>
        <LocalPrivacy />
      </PublicShell>
    );
  return (
    <PublicShell>
      <PageTitle
        eyebrow="Datenschutz"
        title="Was passiert mit meinen Daten?"
        lead="Kurz gesagt: so wenig wie möglich, so kurz wie möglich – und nichts, was dich als Person erkennbar macht."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: EyeOff, title: "Kein Konto", text: "Du meldest dich ohne Namen an und bekommst einen zufälligen Codenamen." },
          { icon: Clock, title: "Nur für eine Stunde", text: "Spätestens 10 Minuten nach Stundenende ist alles auf dem Server gelöscht." },
          { icon: Smartphone, title: "Reflexion bleibt bei dir", text: "Deine Gedanken zur Reflexion verlassen dein Gerät nicht." },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft">
            <c.icon className="h-6 w-6 text-navy" aria-hidden="true" />
            <h2 className="mt-2 font-bold text-navy">{c.title}</h2>
            <p className="mt-1 text-sm text-muted">{c.text}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 space-y-8">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
            <Server className="h-5 w-5" aria-hidden="true" /> Das sieht deine Lehrkraft während der Stunde
          </h2>
          <ul className="mt-3 space-y-2">
            {SERVER_DATA.map((d) => (
              <li key={d} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-planen" aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Wozu? Damit deine Lehrkraft erkennt, wer gerade Unterstützung braucht, und gezielt helfen kann. Deine Wenn-dann-Pläne und
            gewählten Strategien sieht sie nicht.
          </p>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
            <Smartphone className="h-5 w-5" aria-hidden="true" /> Das bleibt nur auf deinem Gerät
          </h2>
          <ul className="mt-3 space-y-2">
            {DEVICE_DATA.map((d) => (
              <li key={d} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-planen" aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Entwürfe werden nach spätestens drei Stunden automatisch gelöscht. Beim Verlassen der Stunde kannst du alles sofort löschen.
          </p>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
            <X className="h-5 w-5 text-danger" aria-hidden="true" /> Das gibt es bei DALTON FLOW nicht
          </h2>
          <ul className="mt-3 space-y-2">
            {NEVER.map((d) => (
              <li key={d} className="flex gap-2">
                <X className="mt-1 h-4 w-4 shrink-0 text-danger" aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">Gut zu wissen</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Schreib in dein Lernziel <strong>keine Namen</strong> oder persönlichen Dinge – das Ziel ist für deine Lehrkraft sichtbar.
            </li>
            <li>
              Der Codename macht dich nicht völlig unsichtbar: Wer neben dir sitzt, kann sehen, welchen Codenamen du hast. Das nennt man
              „pseudonym“ – nicht „anonym“.
            </li>
            <li>Die App setzt nur ein technisch notwendiges Cookie, damit dein Gerät während der Stunde wiedererkannt wird.</li>
            <li>Bei Fragen zum Datenschutz wende dich an deine Lehrkraft oder die Datenschutzbeauftragte bzw. den Datenschutzbeauftragten der Schule.</li>
          </ul>
        </div>

        <Notice tone="warn" title="Hinweis für die Schule">
          Diese Seite erklärt die Technik verständlich. Sie ersetzt nicht die Datenschutzinformation nach Art. 13 DSGVO, die die Schule als
          Verantwortliche vor dem Einsatz erstellen muss.
        </Notice>
      </section>
    </PublicShell>
  );
}
