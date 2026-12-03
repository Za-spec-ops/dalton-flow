import { Check, Clock, Globe, Smartphone, X } from "lucide-react";
import { Notice, PageTitle } from "@/components/ui";

const DEVICE_DATA = [
  "ein zufälliger Codename wie „Lernfuchs-27“ (wird für jede Stunde neu ausgelost; deine Lehrkraft kennt ihn nur, wenn du ihn ihr sagst)",
  "deine gewählte Unterstützungsstufe",
  "dein Lernziel, deine Arbeitsschritte und Wenn-dann-Pläne",
  "deine Reflexion",
  "Entwürfe, die du noch nicht gespeichert hast (höchstens 3 Stunden)",
  "deinen Vorsatz für die nächste Stunde – nur wenn du „Auf diesem Gerät merken“ wählst, höchstens 14 Tage",
];

const NEVER = [
  "Übermittlung deiner Eingaben an die Lehrkraft, die Schule, einen Server oder andere Firmen",
  "Name, E-Mail-Adresse, Klasse, Benutzerkonto oder Passwort",
  "Cookies, Werbung, Tracking oder Analysedienste",
  "Weitergabe an KI-Dienste",
  "Standort, Kamera, Mikrofon, Kontakte",
  "Noten, Bewertungen, Profile",
];

/** Datenschutzseite der statischen Version (GitHub Pages). */
export function LocalPrivacy() {
  return (
    <>
      <PageTitle
        eyebrow="Datenschutz"
        title="Was passiert mit meinen Daten?"
        lead="In dieser Version von DALTON FLOW bleibt alles, was du eingibst, auf deinem Gerät. Es wird nichts gesendet – auch nicht an deine Lehrkraft."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Smartphone, title: "Nur auf deinem Gerät", text: "Ziel, Plan und Reflexion liegen im Speicher deines Browsers." },
          { icon: Clock, title: "Nur für eine Stunde", text: "10 Minuten nach Stundenende wird alles automatisch gelöscht." },
          { icon: X, title: "Kein Konto, keine Cookies", text: "Statt deines Namens bekommst du einen zufälligen Codenamen." },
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
            <Smartphone className="h-5 w-5" aria-hidden="true" /> Das speichert die App – nur auf deinem Gerät
          </h2>
          <ul className="mt-3 space-y-2">
            {DEVICE_DATA.map((d) => (
              <li key={d} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-planen" aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Mit „Stunde beenden“ löschst du alles sofort. Auf geteilten Geräten (z. B. Schul-iPads) solltest du das am Ende jeder Stunde tun.
          </p>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
            <X className="h-5 w-5 text-danger" aria-hidden="true" /> Das gibt es in dieser Version nicht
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
              Der Codename macht dich nicht völlig unsichtbar: Wer ihn hört oder neben dir sitzt, weiß, wer dahintersteckt. Das nennt man
              „pseudonym“ – nicht „anonym“.
            </li>
            <li>Schreib in dein Lernziel keine Namen oder persönlichen Dinge.</li>
          </ul>
        </div>

        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy">
            <Globe className="h-5 w-5" aria-hidden="true" /> Beim Öffnen der Seite
          </h2>
          <p className="mt-3">
            Die App wird über <strong>GitHub Pages</strong> (GitHub Inc., USA) ausgeliefert. Wie bei jeder Webseite erhält der Anbieter dabei
            technisch notwendige Verbindungsdaten, zum Beispiel deine IP-Adresse. Deine Eingaben in der App gehören nicht dazu – sie werden
            erst nach dem Laden in deinem Browser verarbeitet und nie gesendet.
          </p>
        </div>

        <Notice tone="warn" title="Hinweis für die Schule">
          Diese Seite erklärt die Technik verständlich. Sie ersetzt keine Datenschutzinformation nach Art. 13 DSGVO und keine Prüfung durch
          die Schule. Insbesondere die Auslieferung über GitHub Pages (Anbieter mit Sitz in den USA) sollte vor dem Einsatz mit der bzw. dem
          Datenschutzbeauftragten der Schule abgestimmt werden.
        </Notice>
      </section>
    </>
  );
}
