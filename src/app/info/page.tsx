import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/site-chrome";
import { PageTitle } from "@/components/ui";
import { SEGMENTS } from "@/lib/compass";
import { LOCAL_MODE } from "@/lib/mode";

export const metadata: Metadata = { title: "Über DALTON FLOW" };

export default function Info() {
  return (
    <PublicShell>
      <PageTitle
        eyebrow="Über die App"
        title="Warum DALTON FLOW?"
        lead="Im Daltonunterricht entscheidest du selbst, woran du arbeitest. Das ist eine Chance – und eine Herausforderung. DALTON FLOW hilft dir, diese Freiheit gut zu nutzen."
      />

      <div className="space-y-8 text-[15px] leading-relaxed sm:text-base">
        <section>
          <h2 className="text-xl font-bold text-navy">Die Idee</h2>
          <p className="mt-2">
            Wer erfolgreich lernt, macht meist dasselbe: sich ein klares Ziel setzen, planen, beim Arbeiten auf Kurs bleiben und hinterher
            überlegen, was funktioniert hat. Die Lernforschung nennt das <em>selbstreguliertes Lernen</em>. Der Dalton-Kompass fasst diese
            vier Schritte in vier Fragen zusammen:
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {SEGMENTS.map((s) => (
              <li key={s.id} className="rounded-xl border-l-4 bg-white px-4 py-3 shadow-soft" style={{ borderColor: s.color.base }}>
                <span className="block text-sm font-bold" style={{ color: s.color.strong }}>
                  {s.title} · {s.window}
                </span>
                <span className="font-semibold text-navy">{s.question}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-navy">So läuft eine Daltonstunde mit der App</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {LOCAL_MODE ? (
              <li>Öffne die App und tippe auf „Daltonstunde starten“. Einen Namen oder ein Passwort brauchst du nicht.</li>
            ) : (
              <>
                <li>Scanne den QR-Code im Raum und gib den Code ein, den deine Lehrkraft zeigt.</li>
                <li>Du bekommst einen zufälligen Codenamen. Einen Namen oder ein Passwort brauchst du nicht.</li>
              </>
            )}
            <li>Wähle, wie viel Unterstützung du dir heute wünschst: angeleitet, unterstützt oder selbstständig.</li>
            <li>Formuliere dein Ziel, plane deine Schritte und arbeite.</li>
            <li>{LOCAL_MODE ? "Wenn du feststeckst: Nutze die Hilfe-Seite und melde dich per Handzeichen." : "Wenn du feststeckst: Nutze die Hilfe-Seite – oder hol dir mit einem Klick Unterstützung."}</li>
            <li>In den letzten 10 Minuten schaust du zurück: Was nimmst du mit?</li>
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-bold text-navy">Was die App bewusst nicht tut</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Sie vergibt keine Punkte, Abzeichen oder Ranglisten. Lernen ist kein Wettbewerb.</li>
            <li>Sie bewertet dich nicht und speichert kein Profil über dich.</li>
            <li>Sie überwacht nicht, wie schnell du tippst oder wie lange du auf einer Seite bist.</li>
            <li>Sie nimmt dir das Denken nicht ab – sie stellt Fragen, damit du selbst Antworten findest.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-navy">Immer selbstständiger</h2>
          <p className="mt-2">
            Je öfter du mit dem Kompass arbeitest, desto weniger Hilfe brauchst du. Deshalb gibt die App auf der Stufe „angeleitet“ viele
            Beispiele und Hinweise, auf der Stufe „selbstständig“ nur noch Orientierung. Das Ziel ist, dass du die vier Fragen irgendwann
            ganz ohne App im Kopf hast – die <Link href="/kompass" className="font-semibold text-navy underline underline-offset-2">Lernkarte</Link> hilft dabei.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-navy">Wissenschaftlicher Hintergrund</h2>
          <p className="mt-2">
            Der Kompass orientiert sich am Zyklusmodell des selbstregulierten Lernens (Zimmerman, 2000), an Forschung zu Lernzielen
            (Locke &amp; Latham, 2002), Wenn-dann-Plänen (Gollwitzer, 1999), Feedback (Hattie &amp; Timperley, 2007) und Lerntechniken
            (Dunlosky u. a., 2013). Bei jeder Strategie in der{" "}
            <Link href="/strategien" className="font-semibold text-navy underline underline-offset-2">Bibliothek</Link> steht, wie gut
            ihre Wirksamkeit belegt ist.
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
