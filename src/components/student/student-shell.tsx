"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eye, LifeBuoy, LogOut, Megaphone, MessageCircle, WifiOff, X } from "lucide-react";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { LOCAL_MODE } from "@/lib/mode";
import { formatMinutes } from "@/lib/phases";
import { SUPPORT_TYPE_LABEL } from "@/lib/types";
import { localGet, localSet } from "@/lib/local";
import { CompassBar } from "@/components/compass/compass-bar";
import { Card, LinkButton, LogoMark, Spinner } from "@/components/ui";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { useLessonStage, useStudent } from "./student-provider";
import { doneMap } from "./helpers";
import { EndedScreen } from "./ended-screen";
import { LocalStart } from "./local-start";

export function StudentShell({ children }: { children: ReactNode }) {
  const { status } = useStudent();
  if (status === "loading")
    return (
      <div className="flex min-h-dvh items-center justify-center text-navy" role="status">
        <Spinner className="h-8 w-8" />
        <span className="sr-only">Wird geladen …</span>
      </div>
    );
  if (status === "no-session") return LOCAL_MODE ? <LocalStart /> : <NoSession />;
  if (status === "ended") return <EndedScreen />;
  return <ActiveShell>{children}</ActiveShell>;
}

function NoSession() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <Card>
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Du bist gerade in keiner Daltonstunde</h1>
        <p className="mt-2 text-muted">Scanne den QR-Code im Raum oder gib den Raumcode ein. Den Beitrittscode findest du an der Tafel.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <LinkButton href="/beitreten">Zur Stunde beitreten</LinkButton>
          <LinkButton href="/strategien" variant="secondary">
            Lernstrategien ansehen
          </LinkButton>
        </div>
      </Card>
    </main>
  );
}

function ActiveShell({ children }: { children: ReactNode }) {
  const { snap, online, pending, act, leave } = useStudent();
  const stage = useLessonStage();
  const router = useRouter();
  const path = usePathname();
  const [showTransparency, setShowTransparency] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [hiddenBroadcast, setHiddenBroadcast] = useState<number | null>(null);
  const prevStage = useRef<string | null>(null);

  // Automatischer Wechsel in den Reflexionsmodus (einmalig beim Phasenübergang)
  useEffect(() => {
    if (!stage || !snap) return;
    const prev = prevStage.current;
    prevStage.current = stage.stage;
    if (prev && prev !== "reflexion" && prev !== "nachlauf" && stage.stage === "reflexion" && !snap.me.reflection.done) {
      if (!path.startsWith("/lernen/reflexion")) router.push("/lernen/reflexion?auto=1");
    }
  }, [stage, snap, path, router]);

  useEffect(() => {
    setHiddenBroadcast(localGet<number>("df.session.hiddenBroadcast"));
  }, []);

  if (!snap || !stage) return null;
  const { me, lesson } = snap;
  const seg = stage.stage === "nachlauf" ? null : SEGMENT_BY_ID[stage.stage];
  const broadcast = lesson.broadcast && lesson.broadcast.at !== hiddenBroadcast ? lesson.broadcast : null;

  return (
    <div className="min-h-dvh pb-24">
      <header className="sticky top-0 z-20 border-b border-navy-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-3 pt-2.5 pb-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <Link href="/lernen" className="flex min-w-0 items-center gap-2" aria-label="Übersicht deiner Daltonstunde">
              <LogoMark className="h-7 w-7 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold text-muted">{lesson.roomName}</span>
                <span data-testid="codename" className="block truncate text-sm font-extrabold text-navy" title="Dein Codename für diese Stunde">
                  {me.codename}
                </span>
              </span>
            </Link>
            <div className="text-right" aria-live="off">
              <span data-testid="phase" className="block text-[11px] font-semibold" style={{ color: seg?.color.strong ?? "var(--color-muted)" }}>
                {seg ? seg.title : "Stunde vorbei"}
              </span>
              <span data-testid="remaining" className="tabular block text-sm font-bold text-navy">
                {stage.stage === "nachlauf" ? "Reflexion abschließen" : `noch ${formatMinutes(stage.remainingMs)}`}
              </span>
            </div>
          </div>
          <div className="mt-2.5">
            <CompassBar current={seg?.id ?? null} done={doneMap(me)} />
          </div>
        </div>
        {!online && (
          <p role="status" className="flex items-center justify-center gap-2 bg-gold-50 px-3 py-1.5 text-xs font-semibold text-navy">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Keine Verbindung – {pending > 0 ? `${pending} Änderung(en) werden gesendet, sobald du wieder online bist.` : "deine Eingaben bleiben erhalten."}
          </p>
        )}
      </header>

      <div className="mx-auto max-w-3xl space-y-3 px-3 pt-4 sm:px-4">
        {broadcast && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-gold bg-gold-50 px-4 py-3">
            <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-gold-text" aria-hidden="true" />
            <div className="flex-1 text-[15px]">
              <p className="text-xs font-bold tracking-wide text-gold-text uppercase">Impuls deiner Lehrkraft</p>
              <p className="text-navy">{broadcast.text}</p>
            </div>
            <button
              onClick={() => {
                setHiddenBroadcast(broadcast.at);
                localSet("df.session.hiddenBroadcast", broadcast.at);
              }}
              className="-m-1 rounded-lg p-1 text-muted hover:bg-gold-100"
              aria-label="Impuls ausblenden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {me.teacherMessage && (
          <div role="status" className="flex items-start gap-3 rounded-xl bg-navy px-4 py-3 text-white">
            <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div className="flex-1 text-[15px]">
              <p className="text-xs font-bold tracking-wide text-gold uppercase">Nachricht deiner Lehrkraft</p>
              <p>{me.teacherMessage.text}</p>
            </div>
            <button onClick={() => act({ type: "dismissTeacherMessage" })} className="-m-1 rounded-lg p-1 text-navy-200 hover:bg-navy-800" aria-label="Nachricht schließen (wird gelöscht)">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {me.support.status !== "none" && !path.startsWith("/lernen/hilfe") && (
          <Link href="/lernen/hilfe" className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger-tint px-4 py-2.5 text-sm text-navy">
            <LifeBuoy className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <span className="flex-1">
              <strong>{LOCAL_MODE ? "Melde dich per Handzeichen." : me.support.status === "acknowledged" ? "Deine Lehrkraft hat deine Anfrage gesehen und kommt zu dir." : "Unterstützung angefragt."}</strong>{" "}
              {me.support.type && <span className="text-muted">{SUPPORT_TYPE_LABEL[me.support.type]}</span>}
            </span>
          </Link>
        )}
      </div>

      <main id="main" className="mx-auto max-w-3xl px-3 pt-4 sm:px-4">
        {children}
      </main>

      <footer className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-2 px-3 text-sm">
        <button onClick={() => setShowTransparency(true)} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold text-navy hover:bg-navy-50">
          <Eye className="h-4 w-4" aria-hidden="true" /> {LOCAL_MODE ? "Wo sind meine Daten?" : "Was sieht meine Lehrkraft?"}
        </button>
        <button onClick={() => setConfirmLeave(true)} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold text-muted hover:bg-navy-50">
          <LogOut className="h-4 w-4" aria-hidden="true" /> {LOCAL_MODE ? "Stunde beenden" : "Stunde verlassen"}
        </button>
      </footer>

      <Dialog open={showTransparency} onClose={() => setShowTransparency(false)} title={LOCAL_MODE ? "Wo sind meine Daten?" : "Was sieht meine Lehrkraft?"}>
        <TransparencyInfo />
      </Dialog>
      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        onConfirm={async () => {
          setConfirmLeave(false);
          await leave();
        }}
        title={LOCAL_MODE ? "Stunde beenden?" : "Stunde verlassen?"}
        confirmLabel={LOCAL_MODE ? "Beenden und Daten löschen" : "Verlassen und Daten löschen"}
        danger
      >
        {LOCAL_MODE
          ? "Dein Codename, dein Ziel, deine Schritte und deine Reflexion werden sofort von diesem Gerät gelöscht. Bei der nächsten Stunde bekommst du einen neuen Codenamen."
          : "Dein Ziel, deine Schritte und Anfragen werden sofort gelöscht. Wenn du wieder beitrittst, bekommst du einen neuen Codenamen."}
      </ConfirmDialog>
    </div>
  );
}

export function TransparencyInfo() {
  if (LOCAL_MODE) return <LocalTransparencyInfo />;
  return (
    <div className="space-y-4 text-[15px]">
      <div>
        <p className="font-semibold text-navy">Deine Lehrkraft sieht nur, was du selbst eingibst und bestätigst:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
          <li>deinen zufälligen Codenamen (nicht deinen echten Namen)</li>
          <li>dein Lernziel und Erfolgskriterium</li>
          <li>deine Arbeitsschritte und welche erledigt sind</li>
          <li>ob und welche Art von Unterstützung du anfragst</li>
          <li>ob du die Reflexion abgeschlossen hast und ob du dir für nächstes Mal Unterstützung wünschst</li>
          <li>deine Konzentrations-Einschätzung – nur, wenn du das ausdrücklich erlaubst</li>
        </ul>
      </div>
      <div>
        <p className="font-semibold text-navy">Deine Lehrkraft sieht NICHT:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
          <li>was du tippst, bevor du es speicherst</li>
          <li>deine Wenn-dann-Pläne und Antworten in Übungen</li>
          <li>deine Reflexionstexte (sie bleiben auf deinem Gerät)</li>
          <li>andere Apps, Tabs, Bildschirm- oder Tippaktivität</li>
        </ul>
      </div>
      <p className="rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy">
        Am Ende der Stunde werden alle deine Daten auf dem Server automatisch gelöscht. Es gibt kein Profil und keine Noten.{" "}
        <Link href="/datenschutz" className="font-semibold underline">Mehr zum Datenschutz</Link>
      </p>
    </div>
  );
}

function LocalTransparencyInfo() {
  return (
    <div className="space-y-4 text-[15px]">
      <p className="font-semibold text-navy">Diese Version von DALTON FLOW sendet nichts – weder an deine Lehrkraft noch an einen Server.</p>
      <ul className="list-disc space-y-1 pl-5 text-ink">
        <li>Dein Codename ist zufällig ausgelost. Deine Lehrkraft kennt ihn nur, wenn du ihn ihr sagst.</li>
        <li>Ziel, Schritte, Wenn-dann-Pläne und Reflexion liegen nur im Browser dieses Geräts.</li>
        <li>Niemand sonst kann sie sehen – auch deine Lehrkraft nicht.</li>
        <li>10 Minuten nach Stundenende wird alles automatisch gelöscht. Mit „Stunde beenden“ geht es sofort.</li>
        <li>Nur wenn du es ausdrücklich willst, merkt sich das Gerät deinen Vorsatz für das nächste Mal (höchstens 14 Tage).</li>
      </ul>
      <p className="rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy">
        Auf geteilten Geräten (z. B. Schul-iPads): Beende die Stunde am Ende, dann ist alles gelöscht.{" "}
        <Link href="/datenschutz" className="font-semibold underline">Mehr zum Datenschutz</Link>
      </p>
    </div>
  );
}
