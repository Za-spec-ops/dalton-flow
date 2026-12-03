/**
 * Planungshilfen je Zielkategorie: Vorschläge für Arbeitsschritte, passende Strategien
 * und typische Wenn-dann-Auslöser. Vorschläge sind Angebote – Schüler:innen passen sie an.
 */
import type { GoalCategory } from "./types";

export const STEP_TEMPLATES: Record<GoalCategory, { text: string; minutes: number }[]> = {
  aufgabe: [
    { text: "Aufgabenstellung genau lesen", minutes: 3 },
    { text: "Beispiel nachvollziehen", minutes: 5 },
    { text: "Aufgaben bearbeiten", minutes: 15 },
    { text: "Ergebnisse überprüfen", minutes: 5 },
    { text: "Fehler korrigieren", minutes: 5 },
  ],
  verstehen: [
    { text: "Vorwissen notieren", minutes: 3 },
    { text: "Text/Material abschnittsweise lesen", minutes: 10 },
    { text: "Kernaussagen in eigenen Worten aufschreiben", minutes: 10 },
    { text: "Thema ohne Material erklären (Feynman)", minutes: 7 },
    { text: "Offene Fragen notieren", minutes: 3 },
  ],
  klassenarbeit: [
    { text: "Themen der Arbeit auflisten und selbst einschätzen", minutes: 5 },
    { text: "Übungsaufgaben gemischt lösen", minutes: 15 },
    { text: "Mit Lösungen vergleichen", minutes: 5 },
    { text: "Fehler analysieren und notieren", minutes: 7 },
  ],
  wiederholen: [
    { text: "Material bereitlegen (Karteikarten/Heft)", minutes: 2 },
    { text: "Selbst abfragen (ohne nachzuschauen)", minutes: 12 },
    { text: "Lücken gezielt wiederholen", minutes: 10 },
    { text: "Abschlusstest: Wie viele kann ich?", minutes: 5 },
  ],
  strategie: [
    { text: "Strategie in der Bibliothek nachlesen", minutes: 4 },
    { text: "Strategie an meiner Aufgabe ausprobieren", minutes: 20 },
    { text: "Notieren: Hat sie geholfen?", minutes: 3 },
  ],
  abschliessen: [
    { text: "Stand prüfen: Was fehlt noch?", minutes: 3 },
    { text: "Fehlende Teile bearbeiten", minutes: 20 },
    { text: "Mit Checkliste/Kriterien überprüfen", minutes: 5 },
    { text: "Letzte Korrekturen", minutes: 5 },
  ],
  herausforderung: [
    { text: "Aufgabe analysieren: gegeben, gesucht", minutes: 5 },
    { text: "Ersten Lösungsansatz ausprobieren", minutes: 12 },
    { text: "Lösungsweg nachvollziehbar aufschreiben", minutes: 10 },
    { text: "Ergebnis überprüfen", minutes: 5 },
  ],
  eigenes: [
    { text: "Ersten kleinen Schritt erledigen", minutes: 10 },
    { text: "Zweiten Schritt erledigen", minutes: 10 },
    { text: "Ergebnis überprüfen", minutes: 5 },
  ],
};

export const STRATEGY_SUGGESTIONS: Record<GoalCategory, string[]> = {
  aufgabe: ["aufgaben-zerlegen", "aufgabenstellung-analysieren", "lernfortschritt-pruefen", "pomodoro"],
  verstehen: ["feynman", "elaborieren", "beispiele-gegenbeispiele", "vorwissen-aktivieren"],
  klassenarbeit: ["selbsttests", "interleaving", "selbstdiagnose", "spaced-practice"],
  wiederholen: ["active-recall", "karteikarten", "spaced-practice", "selbsttests"],
  strategie: ["active-recall", "pomodoro", "feynman", "wenn-dann-plaene"],
  abschliessen: ["lernfortschritt-pruefen", "pomodoro", "zwischenziele", "aufgaben-zerlegen"],
  herausforderung: ["think-aloud", "hilfekette", "fehleranalyse", "frustrationstoleranz"],
  eigenes: ["aufgaben-zerlegen", "wenn-dann-plaene", "lernfortschritt-pruefen", "pomodoro"],
};

export const IF_TRIGGERS = [
  { when: "ich zum Handy greifen möchte", then: "lege ich es weg und bearbeite den nächsten Arbeitsschritt" },
  { when: "ich bei einer Aufgabe nicht weiterkomme", then: "markiere ich die Schwierigkeit und frage gezielt nach Hilfe" },
  { when: "mich ein Gespräch ablenkt", then: "lese ich mein Ziel und setze mich ggf. an einen ruhigeren Platz" },
  { when: "ich keine Lust mehr habe", then: "arbeite ich noch 5 Minuten am kleinsten nächsten Schritt" },
  { when: "ich vor der Zeit fertig bin", then: "überprüfe ich meine Ergebnisse und teste mich selbst" },
  { when: "ich einen Fehler entdecke", then: "finde ich heraus, welche Art Fehler es war, und korrigiere ihn" },
];

/** Verfügbare Arbeitszeit in der Phase „Lernen steuern“ bei einer 55-Minuten-Stunde */
export const WORK_MINUTES = 35;
