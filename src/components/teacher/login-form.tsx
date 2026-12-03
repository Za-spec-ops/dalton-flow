"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { Button, Card, Label, LogoMark, Notice, inputClass } from "@/components/ui";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      if (res.ok) {
        router.replace("/lehrkraft");
        router.refresh();
        return;
      }
      setError((await res.json().catch(() => ({}))).error ?? "Anmeldung fehlgeschlagen.");
    } catch {
      setError("Keine Verbindung zum Server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <LogoMark className="h-10 w-10" />
      <h1 className="mt-4 text-2xl font-extrabold text-navy">Lehrkraft-Login</h1>
      <p className="mt-1 text-sm text-muted">DALTON FLOW · Dalton-Gymnasium Alsdorf</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="u">Benutzername</Label>
          <input id="u" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} required />
        </div>
        <div>
          <Label htmlFor="p">Passwort</Label>
          <input id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} required />
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          <LogIn className="h-5 w-5" aria-hidden="true" /> Anmelden
        </Button>
      </form>
      <p className="mt-5 text-sm text-muted">
        Kein Zugang? Konten werden von der Schuladministration angelegt. <Link href="/" className="underline">Zur Startseite</Link>
      </p>
    </Card>
  );
}
