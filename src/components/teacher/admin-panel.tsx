"use client";
import { useCallback, useEffect, useState } from "react";
import { KeyRound, Trash2, UserPlus } from "lucide-react";
import { Badge, Button, Card, Notice, cx, inputClass } from "@/components/ui";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";

interface T {
  id: string;
  username: string;
  displayName: string;
  role: "admin" | "teacher";
  active: boolean;
  roomCount: number;
}
interface Ev {
  at: number;
  type: string;
  actor?: string;
  detail?: string;
}

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return r.ok ? null : ((await r.json().catch(() => ({}))).error ?? "Fehler");
}

export function AdminPanel({ selfId }: { selfId: string }) {
  const [teachers, setTeachers] = useState<T[]>([]);
  const [events, setEvents] = useState<Ev[]>([]);
  const [form, setForm] = useState({ username: "", displayName: "", password: "", role: "teacher" as "teacher" | "admin" });
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [del, setDel] = useState<T | null>(null);
  const [pw, setPw] = useState<{ t: T; value: string } | null>(null);

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([fetch("/api/admin/teachers").then((r) => r.json()), fetch("/api/admin/security-log").then((r) => r.json())]);
    setTeachers(a.teachers ?? []);
    setEvents(b.events ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const done = async (e: string | null, msg: string) => {
    setError(e);
    setOk(e ? null : msg);
    if (!e) await load();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <Card>
        <h2 className="text-lg font-bold text-navy">Lehrkraftkonten (Administration)</h2>
        <form
          className="mt-3 grid gap-2 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault();
            await done(await call("/api/admin/teachers", "POST", form), `Konto „${form.username}“ angelegt.`);
            setForm({ username: "", displayName: "", password: "", role: "teacher" });
          }}
        >
          <label className="text-sm font-semibold text-navy">
            Benutzername
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={cx(inputClass, "font-normal")} required autoComplete="off" />
          </label>
          <label className="text-sm font-semibold text-navy">
            Anzeigename
            <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} className={cx(inputClass, "font-normal")} placeholder="z. B. Frau Müller" />
          </label>
          <label className="text-sm font-semibold text-navy">
            Startpasswort (mind. 10 Zeichen)
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={cx(inputClass, "font-normal")} required autoComplete="new-password" />
          </label>
          <label className="text-sm font-semibold text-navy">
            Rolle
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "teacher" | "admin" })} className={cx(inputClass, "font-normal")}>
              <option value="teacher">Lehrkraft</option>
              <option value="admin">Administrator:in</option>
            </select>
          </label>
          <Button type="submit" className="sm:col-span-2 sm:justify-self-start">
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Konto anlegen
          </Button>
        </form>
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
        {ok && <Notice tone="ok" className="mt-3">{ok}</Notice>}
        <ul className="mt-5 divide-y divide-navy-100">
          {teachers.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <p className="font-semibold text-navy">
                  {t.displayName} <span className="font-normal text-muted">({t.username})</span>
                </p>
                <p className="flex flex-wrap gap-1.5 text-xs">
                  {t.role === "admin" && <Badge tone="gold">Admin</Badge>}
                  {!t.active && <Badge tone="help">Gesperrt</Badge>}
                  <Badge>{t.roomCount} Räume</Badge>
                </p>
              </div>
              {t.id !== selfId && (
                <div className="flex gap-1">
                  <Button size="sm" variant="secondary" onClick={async () => done(await call(`/api/admin/teachers/${t.id}`, "PATCH", { active: !t.active }), t.active ? "Konto gesperrt." : "Konto entsperrt.")}>
                    {t.active ? "Sperren" : "Entsperren"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setPw({ t, value: "" })} aria-label={`Passwort von ${t.username} zurücksetzen`}>
                    <KeyRound className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDel(t)} aria-label={`${t.username} löschen`}>
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="text-lg font-bold text-navy">Sicherheitsprotokoll</h2>
        <p className="text-sm text-muted">Nur Konto- und Raumereignisse, keine Schülerdaten, keine IP-Adressen. Automatische Löschung nach Aufbewahrungsfrist.</p>
        <ul className="mt-3 max-h-[420px] space-y-1.5 overflow-y-auto text-xs">
          {events.length === 0 && <li className="text-muted">Keine Einträge.</li>}
          {events.map((e, i) => (
            <li key={i} className="rounded-lg bg-paper px-2.5 py-1.5">
              <span className="text-muted">{new Date(e.at).toLocaleString("de-DE")}</span> · <strong className="text-navy">{e.type}</strong>
              {e.actor && ` · ${e.actor}`}
              {e.detail && <span className="text-muted"> · {e.detail}</span>}
            </li>
          ))}
        </ul>
      </Card>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={async () => { await done(await call(`/api/admin/teachers/${del!.id}`, "DELETE"), "Konto gelöscht."); setDel(null); }} title={`Konto „${del?.username}“ löschen?`} confirmLabel="Endgültig löschen" danger>
        Alle Räume dieser Lehrkraft werden mitgelöscht, laufende Stunden beendet.
      </ConfirmDialog>
      <Dialog
        open={!!pw}
        onClose={() => setPw(null)}
        title={`Neues Passwort für ${pw?.t.username}`}
        footer={
          <Button
            disabled={(pw?.value.length ?? 0) < 10}
            onClick={async () => {
              await done(await call(`/api/admin/teachers/${pw!.t.id}`, "PATCH", { newPassword: pw!.value }), "Passwort zurückgesetzt. Bestehende Sitzungen wurden beendet.");
              setPw(null);
            }}
          >
            Speichern
          </Button>
        }
      >
        <label className="block text-sm font-semibold text-navy">
          Neues Passwort (mind. 10 Zeichen)
          <input type="password" autoComplete="new-password" value={pw?.value ?? ""} onChange={(e) => pw && setPw({ ...pw, value: e.target.value })} className={inputClass} />
        </label>
      </Dialog>
    </div>
  );
}
