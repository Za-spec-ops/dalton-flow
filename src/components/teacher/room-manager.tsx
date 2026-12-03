"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Printer, RefreshCw, Trash2, UserPlus, X } from "lucide-react";
import { Button, Card, Notice, cx, inputClass } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/dialog";

interface RoomRow {
  id: string;
  publicId: string;
  name: string;
  isOwner: boolean;
  owner: string;
  members: { id: string; name: string; username: string }[];
}

async function call(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (res.ok) return null;
  return (await res.json().catch(() => ({}))).error ?? "Fehler";
}

export function RoomManager({ rooms }: { rooms: RoomRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-5">
      <Card>
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const err = await call("/api/teacher/rooms", "POST", { name });
            setBusy(false);
            setError(err);
            if (!err) {
              setName("");
              router.refresh();
            }
          }}
        >
          <label className="flex-1 text-[15px] font-semibold text-navy">
            Neuer Raum
            <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="z. B. Daltonraum A 104" className={cx(inputClass, "font-normal")} />
          </label>
          <Button type="submit" loading={busy} disabled={!name.trim()}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Raum anlegen
          </Button>
        </form>
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
      </Card>

      <ul className="space-y-3">
        {rooms.map((r) => (
          <RoomRowView key={r.id} r={r} onChanged={() => router.refresh()} />
        ))}
      </ul>
    </div>
  );
}

function RoomRowView({ r, onChanged }: { r: RoomRow; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(r.name);
  const [member, setMember] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"delete" | "regen" | null>(null);
  const patch = async (body: unknown) => {
    const e = await call(`/api/teacher/rooms/${r.id}`, "PATCH", body);
    setError(e);
    if (!e) onChanged();
    return e;
  };

  return (
    <li>
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {editing ? (
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!(await patch({ name }))) setEditing(false);
                }}
              >
                <label className="sr-only" htmlFor={`n-${r.id}`}>
                  Raumname
                </label>
                <input id={`n-${r.id}`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} className={cx(inputClass, "mt-0")} />
                <Button type="submit" size="sm">
                  Speichern
                </Button>
              </form>
            ) : (
              <p className="text-lg font-bold text-navy">{r.name}</p>
            )}
            <p className="text-sm text-muted">
              Raumcode <strong className="tracking-wider text-navy">{r.publicId}</strong> · verantwortlich: {r.owner}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/lehrkraft/raeume/${r.id}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-navy px-3 text-sm font-semibold text-white">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Öffnen
            </Link>
            <Link href={`/lehrkraft/raeume/${r.id}/plakat`} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-navy-200 px-3 text-sm font-semibold text-navy">
              <Printer className="h-4 w-4" aria-hidden="true" /> QR-Plakat
            </Link>
            {r.isOwner && (
              <>
                <Button size="sm" variant="ghost" onClick={() => setEditing((x) => !x)} aria-label="Umbenennen">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm("regen")} aria-label="QR-Kennung erneuern">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm("delete")} aria-label="Raum löschen">
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </>
            )}
          </div>
        </div>

        {r.isOwner && (
          <div className="mt-4 border-t border-navy-100 pt-3">
            <p className="text-sm font-semibold text-navy">Weitere berechtigte Lehrkräfte</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {r.members.length === 0 && <li className="text-sm text-muted">Keine – nur du hast Zugriff.</li>}
              {r.members.map((m) => (
                <li key={m.id} className="inline-flex items-center gap-1 rounded-full bg-navy-50 py-1 pr-1 pl-3 text-sm text-navy">
                  {m.name}
                  <button onClick={() => patch({ removeMemberId: m.id })} className="rounded-full p-1 hover:bg-navy-100" aria-label={`${m.name} entfernen`}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-2 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!(await patch({ addMember: member }))) setMember("");
              }}
            >
              <label htmlFor={`m-${r.id}`} className="sr-only">
                Benutzername der Kollegin/des Kollegen
              </label>
              <input id={`m-${r.id}`} value={member} onChange={(e) => setMember(e.target.value)} placeholder="Benutzername der Kollegin/des Kollegen" className={cx(inputClass, "mt-0 max-w-xs")} />
              <Button type="submit" size="sm" variant="secondary" disabled={!member.trim()}>
                <UserPlus className="h-4 w-4" aria-hidden="true" /> Hinzufügen
              </Button>
            </form>
          </div>
        )}
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
      </Card>
      <ConfirmDialog open={confirm === "delete"} onClose={() => setConfirm(null)} onConfirm={async () => { const e = await call(`/api/teacher/rooms/${r.id}`, "DELETE"); setConfirm(null); setError(e); if (!e) onChanged(); }} title={`„${r.name}“ löschen?`} confirmLabel="Raum löschen" danger>
        Eine laufende Stunde wird beendet und alle Daten gelöscht. Das ausgehängte QR-Plakat funktioniert danach nicht mehr.
      </ConfirmDialog>
      <ConfirmDialog open={confirm === "regen"} onClose={() => setConfirm(null)} onConfirm={async () => { await patch({ regeneratePublicId: true }); setConfirm(null); }} title="QR-Kennung erneuern?" confirmLabel="Erneuern">
        Sinnvoll, wenn das Plakat z. B. außerhalb der Schule fotografiert und verbreitet wurde. Das alte Plakat funktioniert danach nicht mehr – du musst ein neues drucken.
      </ConfirmDialog>
    </li>
  );
}
