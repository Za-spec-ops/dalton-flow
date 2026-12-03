"use client";
import { useState } from "react";
import { Button, Notice, inputClass } from "@/components/ui";

export function PasswordForm() {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [rep, setRep] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-2 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (next !== rep) return setMsg({ tone: "error", text: "Die neuen Passwörter stimmen nicht überein." });
        setBusy(true);
        const res = await fetch("/api/teacher/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: cur, newPassword: next }) });
        setBusy(false);
        if (res.ok) {
          setMsg({ tone: "ok", text: "Passwort geändert. Bitte melde dich neu an." });
          setTimeout(() => (window.location.href = "/lehrkraft/login"), 1500);
        } else setMsg({ tone: "error", text: (await res.json().catch(() => ({}))).error ?? "Fehler" });
      }}
    >
      <label className="block text-sm font-semibold text-navy">
        Aktuelles Passwort
        <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} className={inputClass} required />
      </label>
      <label className="block text-sm font-semibold text-navy">
        Neues Passwort <span className="font-normal text-muted">(mind. 10 Zeichen)</span>
        <input type="password" autoComplete="new-password" minLength={10} value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} required />
      </label>
      <label className="block text-sm font-semibold text-navy">
        Neues Passwort wiederholen
        <input type="password" autoComplete="new-password" value={rep} onChange={(e) => setRep(e.target.value)} className={inputClass} required />
      </label>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Button type="submit" loading={busy}>
        Passwort ändern
      </Button>
    </form>
  );
}
