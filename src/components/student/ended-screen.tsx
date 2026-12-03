"use client";
import { LOCAL_MODE } from "@/lib/mode";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button, Card, LinkButton, LogoMark } from "@/components/ui";
import { getResolution } from "@/lib/local";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStudent } from "./student-provider";

export function EndedScreen() {
  const { endReason, restart } = useStudent();
  const router = useRouter();
  const [resolution, setResolution] = useState<string | null>(null);
  useEffect(() => setResolution(getResolution()), []);

  const title =
    endReason === "left"
      ? "Du hast die Stunde verlassen"
      : endReason === "reset"
        ? "Die Stunde wurde neu gestartet"
        : endReason === "removed"
          ? "Deine Teilnahme wurde beendet"
          : "Die Daltonstunde ist beendet";

  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">{title}</h1>
        <p className="mt-2 flex items-start gap-2 text-muted">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-planen" aria-hidden="true" />
          {LOCAL_MODE ? "Deine Daten dieser Stunde wurden von diesem Gerät gelöscht." : "Deine Daten dieser Stunde wurden vom Server gelöscht."}
        </p>
        {resolution && (
          <div className="mt-4 rounded-xl border-l-4 border-reflexion bg-reflexion-tint px-4 py-3">
            <p className="text-xs font-bold tracking-wide text-reflexion-strong uppercase">Dein Vorsatz (nur auf diesem Gerät)</p>
            <p className="mt-1 text-navy">{resolution}</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          {LOCAL_MODE ? (
            <Button
              onClick={() => {
                restart?.();
                router.push("/lernen");
              }}
            >
              Neue Stunde starten
            </Button>
          ) : endReason === "reset" ? <LinkButton href="/beitreten">Neu beitreten</LinkButton> : <LinkButton href="/kompass">Dalton-Kompass</LinkButton>}
          <LinkButton href="/strategien" variant="secondary">
            Lernstrategien
          </LinkButton>
        </div>
        <p className="mt-4 text-sm text-muted">
          <Link href="/" className="underline">Zur Startseite</Link>
        </p>
      </Card>
    </main>
  );
}
