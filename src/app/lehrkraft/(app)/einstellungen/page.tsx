import { requireTeacherPage } from "@/server/auth";
import { config } from "@/server/config";
import { Card, PageTitle } from "@/components/ui";
import { PasswordForm } from "@/components/teacher/password-form";
import { AdminPanel } from "@/components/teacher/admin-panel";

export default async function Einstellungen() {
  const t = await requireTeacherPage();
  const cfg = config();
  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Einstellungen" title="Konto und Betrieb" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-navy">Mein Konto</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted">Benutzername</dt>
            <dd className="font-semibold text-navy">{t.username}</dd>
            <dt className="text-muted">Anzeigename</dt>
            <dd className="text-navy">{t.displayName}</dd>
            <dt className="text-muted">Rolle</dt>
            <dd className="text-navy">{t.role === "admin" ? "Administrator:in" : "Lehrkraft"}</dd>
          </dl>
          <h3 className="mt-6 font-bold text-navy">Passwort ändern</h3>
          <PasswordForm />
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-navy">Stundeneinstellungen (serverweit)</h2>
          <p className="mt-1 text-sm text-muted">Werden über Umgebungsvariablen festgelegt (siehe README).</p>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted">Länge einer Daltonstunde</dt>
            <dd className="font-semibold text-navy">{cfg.lessonMinutes} Min.</dd>
            <dt className="text-muted">Nachlauf bis zur automatischen Löschung</dt>
            <dd className="font-semibold text-navy">{cfg.graceMinutes} Min.</dd>
            <dt className="text-muted">Wechsel des Beitrittscodes</dt>
            <dd className="font-semibold text-navy">alle {cfg.joinCodeRotationMinutes} Min.</dd>
            <dt className="text-muted">Automatische Abmeldung bei Inaktivität</dt>
            <dd className="font-semibold text-navy">{cfg.teacherIdleMinutes} Min.</dd>
            <dt className="text-muted">Konzentrationsimpulse für Schüler:innen</dt>
            <dd className="font-semibold text-navy">standardmäßig aus (freiwillig)</dd>
          </dl>
        </Card>
      </div>
      {t.role === "admin" && <AdminPanel selfId={t.id} />}
    </div>
  );
}
