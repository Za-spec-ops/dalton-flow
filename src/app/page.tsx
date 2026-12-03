import Link from "next/link";
import { ArrowRight, BookOpen, Dumbbell, GraduationCap, QrCode, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/site-chrome";
import { CompassDial } from "@/components/compass/compass-dial";
import { SegmentIcon } from "@/components/compass/icons";
import { LinkButton } from "@/components/ui";
import { SEGMENTS } from "@/lib/compass";
import { LOCAL_MODE } from "@/lib/mode";

export default function Home() {
  return (
    <PublicShell wide>
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-gold-50 px-3 py-1 text-xs font-bold tracking-wider text-gold-text uppercase">
            Dalton-Gymnasium Alsdorf
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">DALTON FLOW</h1>
          <p className="mt-2 text-xl font-semibold text-navy-600 sm:text-2xl">Mein Lernen. Mein Ziel. Mein Weg.</p>
          <p className="mt-5 max-w-xl text-base text-muted sm:text-lg">
            Dein Lernbegleiter für die Daltonstunde. Der Dalton-Kompass hilft dir, Ziele zu setzen, deine Arbeit zu planen,
            dein Lernen zu steuern und daraus zu lernen – Schritt für Schritt selbstständiger.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href={LOCAL_MODE ? "/lernen" : "/beitreten"} size="lg">
              <QrCode className="h-5 w-5" aria-hidden="true" />
              {LOCAL_MODE ? "Daltonstunde starten" : "Zur Daltonstunde"}
            </LinkButton>
            <LinkButton href="/strategien" size="lg" variant="secondary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              Lernstrategien
            </LinkButton>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-planen" aria-hidden="true" />
            {LOCAL_MODE ? "Ohne Konto, ohne Namen – alles bleibt auf deinem Gerät." : "Ohne Konto, ohne Namen."} <Link href="/datenschutz" className="font-semibold text-navy underline underline-offset-2">Wie wir deine Daten schützen</Link>
          </p>
        </div>
        <div className="mx-auto w-full max-w-[440px]">
          <CompassDial className="w-full" href="/kompass#{id}" />
        </div>
      </section>

      <section aria-labelledby="kompass-h" className="mt-16">
        <h2 id="kompass-h" className="text-2xl font-extrabold text-navy">Vier Fragen für jede Daltonstunde</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEGMENTS.map((s) => (
            <li key={s.id} className="rounded-2xl border-t-4 bg-white p-5 shadow-soft" style={{ borderColor: s.color.base }}>
              <div className="flex items-center gap-2" style={{ color: s.color.strong }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: s.color.tint }}>
                  <SegmentIcon id={s.id} className="h-5 w-5" />
                </span>
                <span className="text-sm font-bold">
                  {s.index + 1}. {s.title}
                </span>
              </div>
              <p className="mt-3 text-lg font-bold text-navy">{s.question}</p>
              <p className="mt-2 text-sm text-muted">{s.explanation}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          LOCAL_MODE
            ? { href: "/lernen", icon: QrCode, title: "Schüler:innen", text: "Stunde starten und mit dem Kompass arbeiten. Kein Konto, keine Übermittlung – Hilfe holst du dir per Handzeichen." }
            : { href: "/beitreten", icon: QrCode, title: "Schüler:innen", text: "QR-Code im Raum scannen, Code von der Tafel eingeben – los geht’s. Kein Konto nötig." },
          { href: "/training", icon: Dumbbell, title: "Training", text: "Kurze Übungen: Ziele konkretisieren, Aufgaben zerlegen, Wenn-dann-Pläne bauen." },
          LOCAL_MODE
            ? { href: "/stundenuhr", icon: GraduationCap, title: "Lehrkräfte", text: "Stundenuhr für den Beamer: zeigt der Klasse die aktuelle Kompass-Phase und die verbleibende Zeit." }
            : { href: "/lehrkraft/login", icon: GraduationCap, title: "Lehrkräfte", text: "Räume verwalten, Daltonstunden starten und gezielt unterstützen." },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-soft transition hover:border-navy-200">
            <c.icon className="h-7 w-7 text-navy" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold text-navy">{c.title}</h3>
            <p className="mt-1 text-sm text-muted">{c.text}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-navy">
              Öffnen <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </PublicShell>
  );
}
