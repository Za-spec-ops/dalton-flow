import { config } from "@/server/config";
import { Card, Notice, PageTitle } from "@/components/ui";

export const dynamic = "force-dynamic";

const ROWS: { data: string; where: string; who: string; deleted: string }[] = [
  { data: "Codename (zufällig), Unterstützungsstufe", where: "Server, Arbeitsspeicher", who: "Lehrkräfte des Raums", deleted: "Stundenende + Nachlauf" },
  { data: "Lernziel, Erfolgskriterium, geplante Minuten", where: "Server, Arbeitsspeicher", who: "Lehrkräfte des Raums", deleted: "Stundenende + Nachlauf" },
  { data: "Arbeitsschritte und Erledigt-Status", where: "Server, Arbeitsspeicher", who: "Lehrkräfte des Raums", deleted: "Stundenende + Nachlauf" },
  { data: "Hilfeanfrage (Art, optionaler Hinweis, Zeitpunkt)", where: "Server, Arbeitsspeicher", who: "Lehrkräfte des Raums", deleted: "Erledigt oder Stundenende" },
  { data: "Konzentrations-Selbsteinschätzung", where: "Server; sichtbar nur bei Opt-in", who: "Lehrkräfte des Raums (nur bei Opt-in)", deleted: "Stundenende + Nachlauf" },
  { data: "Wenn-dann-Pläne, gewählte Strategien", where: "Server, Arbeitsspeicher", who: "nur die Schülerin / der Schüler selbst", deleted: "Stundenende + Nachlauf" },
  { data: "Reflexion: abgeschlossen ja/nein, Wunsch nach Unterstützung", where: "Server, Arbeitsspeicher", who: "Lehrkräfte des Raums", deleted: "Stundenende + Nachlauf" },
  { data: "Reflexion: Zielerreichung", where: "Server, Arbeitsspeicher", who: "Lehrkräfte nur als Summe (anonym)", deleted: "Stundenende + Nachlauf" },
  { data: "Reflexions-Freitexte, Entwürfe", where: "nur Endgerät (localStorage)", who: "niemand außer dem Gerät", deleted: "Stundenende, Verlassen, spätestens 3 h" },
  { data: "Vorsatz (nur auf ausdrücklichen Wunsch)", where: "nur Endgerät (localStorage)", who: "niemand außer dem Gerät", deleted: "durch Schüler:in, spätestens 14 Tage" },
  { data: "Nachricht der Lehrkraft an Codename", where: "Server, Arbeitsspeicher", who: "Lehrkraft, Empfänger:in", deleted: "beim Schließen bzw. Stundenende" },
  { data: "Lehrkraftkonto (Benutzername, Anzeigename, Passwort-Hash)", where: "Server, Datei data/app-data.json", who: "Administration", deleted: "bei Kontolöschung" },
  { data: "Räume (Name, öffentliche Raum-ID, Mitglieder)", where: "Server, Datei data/app-data.json", who: "Raumeigentümer:in, Mitglieder", deleted: "bei Raumlöschung" },
  { data: "Sicherheitsprotokoll (Anmeldungen, Kontoänderungen)", where: "Server, Datei data/security-log.json", who: "Administration", deleted: "nach Aufbewahrungsfrist" },
];

export default function LehrkraftDatenschutz() {
  const cfg = config();
  const retention = Number(process.env.SECURITY_LOG_RETENTION_DAYS) || 14;
  return (
    <div className="space-y-6">
      <PageTitle
        eyebrow="Datenschutz"
        title="Welche Daten verarbeitet DALTON FLOW?"
        lead="Transparenz für Lehrkräfte: was Sie sehen, was Sie bewusst nicht sehen, und wann gelöscht wird."
      />

      <Notice tone="warn" title="Keine rechtliche Freigabe">
        Diese Übersicht beschreibt das technische Verhalten der Software. Sie ist keine datenschutzrechtliche Prüfung. Vor dem Einsatz mit
        Schüler:innen müssen Schulleitung und behördliche:r Datenschutzbeauftragte:r den Einsatz bewerten (u. a. Verarbeitungsverzeichnis,
        Informationspflichten, Auftragsverarbeitung beim Hosting). Details: PRIVACY_AND_SECURITY.md im Projekt.
      </Notice>

      <Card>
        <h2 className="text-lg font-bold text-navy">Daten und Löschfristen</h2>
        <p className="mt-1 text-sm text-muted">
          Aktuelle Einstellung: Stunde {cfg.lessonMinutes} Minuten, Nachlauf {cfg.graceMinutes} Minuten, Sicherheitsprotokoll {retention} Tage.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-xs tracking-wider text-muted uppercase">
                <th className="py-2 pr-3">Daten</th>
                <th className="py-2 pr-3">Speicherort</th>
                <th className="py-2 pr-3">Sichtbar für</th>
                <th className="py-2">Gelöscht</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.data} className="border-b border-navy-50 align-top">
                  <td className="py-2 pr-3 font-semibold text-navy">{r.data}</td>
                  <td className="py-2 pr-3">{r.where}</td>
                  <td className="py-2 pr-3">{r.who}</td>
                  <td className="py-2">{r.deleted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-navy">Bewusst nicht vorhanden</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px]">
            <li>keine Zuordnung von Codenamen zu realen Personen, keine Klassenlisten</li>
            <li>kein Verlauf über mehrere Stunden, keine Lernprofile, keine Export-Funktion für Schülerdaten</li>
            <li>keine Erfassung von Tippverhalten, Verweildauer, Bildschirminhalten oder Standort</li>
            <li>keine Ranglisten, Punkte oder Leistungsbewertungen</li>
            <li>keine Tracker, keine externen Schriften/CDNs, keine KI-Dienste</li>
            <li>keine IP-Adressen in Protokollen (Ratenbegrenzung nutzt gesalzene Hashes im Arbeitsspeicher)</li>
          </ul>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-navy">Ihre Verantwortung im Unterricht</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px]">
            <li>Notieren Sie keine Zuordnung „Codename → Schüler:in“.</li>
            <li>Weisen Sie darauf hin, dass Ziele keine Namen oder persönlichen Angaben enthalten sollen.</li>
            <li>Zeigen Sie auf dem Beamer nur die Beamer-Ansicht – sie enthält keine Einzeldaten.</li>
            <li>Beenden Sie die Stunde in der App, wenn sie früher endet: Dann wird sofort gelöscht.</li>
            <li>Teilen Sie Ihr Passwort nicht und melden Sie sich an geteilten Geräten ab.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
