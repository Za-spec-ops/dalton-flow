/**
 * Situatives Empfehlungssystem – regelbasiert, transparent, ohne Profilbildung.
 * Schüler:innen beschreiben selbst ihre Situation; die App schlägt passende Strategien vor
 * und erklärt, WARUM. Keine psychologischen Diagnosen, keine Datenübertragung.
 */
import type { SegmentId } from "./compass";

export interface Situation {
  id: string;
  label: string;
  segment: SegmentId;
  /** Kurze Erklärung, warum die Empfehlung passt */
  advice: string;
  strategyIds: string[];
}

export const SITUATIONS: Situation[] = [
  {
    id: "kein-anfang",
    label: "Ich weiß nicht, wie ich anfangen soll.",
    segment: "planen",
    advice: "Große oder unklare Aufgaben bremsen. Zerlege sie in kleine Schritte und kläre zuerst, was genau verlangt ist.",
    strategyIds: ["aufgaben-zerlegen", "aufgabenstellung-analysieren", "vorwissen-aktivieren"],
  },
  {
    id: "vergesse-gelesenes",
    label: "Ich lese den Text immer wieder, kann mich aber nicht daran erinnern.",
    segment: "steuern",
    advice: "Wiederlesen fühlt sich vertraut an, verankert aber wenig. Aktives Abrufen zeigt dir sofort, was sitzt.",
    strategyIds: ["active-recall", "zusammenfassungen", "strategiewechsel"],
  },
  {
    id: "abgelenkt",
    label: "Ich lasse mich ständig ablenken.",
    segment: "steuern",
    advice: "Lege vorab fest, wie du auf typische Ablenkungen reagierst, und gestalte deine Umgebung so, dass Versuchungen gar nicht erst auftauchen.",
    strategyIds: ["wenn-dann-plaene", "arbeitsplatz-gestalten", "smartphone-ablenkung", "ablenkungen-identifizieren"],
  },
  {
    id: "falsch-geloest",
    label: "Ich habe eine Aufgabe falsch gelöst.",
    segment: "steuern",
    advice: "Ein Fehler zeigt dir genau, wo du weiterlernen kannst. Finde heraus, welche Art Fehler es war.",
    strategyIds: ["fehleranalyse", "fehlerkultur", "beispiele-gegenbeispiele"],
  },
  {
    id: "verstanden-unklar",
    label: "Ich habe keine Ahnung, ob ich den Stoff verstanden habe.",
    segment: "reflexion",
    advice: "Teste dich selbst, statt dich auf ein Gefühl zu verlassen – das ist zuverlässiger.",
    strategyIds: ["selbsttests", "active-recall", "feynman"],
  },
  {
    id: "feststecken",
    label: "Ich komme bei einer Aufgabe nicht weiter.",
    segment: "steuern",
    advice: "Sprich deinen Lösungsweg aus, nutze ein Beispiel und gehe deine Hilfekette durch, bevor du aufgibst.",
    strategyIds: ["think-aloud", "beispiele-gegenbeispiele", "hilfekette"],
  },
  {
    id: "zu-viel",
    label: "Ich habe zu viele Aufgaben und weiß nicht, womit ich beginnen soll.",
    segment: "planen",
    advice: "Ordne nach Wichtigkeit und Termin und entscheide bewusst, was heute dran ist.",
    strategyIds: ["prioritaeten-setzen", "rueckwaertsplanung", "zeitplanung"],
  },
  {
    id: "zeit-reicht-nicht",
    label: "Die Zeit reicht nicht für mein Ziel.",
    segment: "steuern",
    advice: "Ein angepasstes Ziel ist kein Scheitern. Setze ein realistisches Zwischenziel und plane den Rest für die nächste Stunde.",
    strategyIds: ["zwischenziele", "zeitplanung", "lernfortschritt-pruefen"],
  },
  {
    id: "frust",
    label: "Ich bin frustriert und möchte aufgeben.",
    segment: "steuern",
    advice: "Frust ist ein normales Signal bei schwierigen Aufgaben. Eine kurze Pause und ein kleiner nächster Schritt helfen oft weiter.",
    strategyIds: ["frustrationstoleranz", "aufmerksamkeitsroutine", "zwischenziele"],
  },
  {
    id: "muede",
    label: "Ich bin müde und kann mich schlecht konzentrieren.",
    segment: "steuern",
    advice: "Kurze, klar begrenzte Arbeitsblöcke mit Mini-Pausen sind leichter durchzuhalten.",
    strategyIds: ["aufmerksamkeitsroutine", "pomodoro", "wiedereinstieg"],
  },
  {
    id: "auswendig-lernen",
    label: "Ich muss mir viel merken (Vokabeln, Begriffe, Formeln).",
    segment: "steuern",
    advice: "Abfragen statt anschauen – und lieber mehrmals kurz als einmal lang.",
    strategyIds: ["karteikarten", "spaced-practice", "active-recall"],
  },
  {
    id: "ziel-unklar",
    label: "Ich weiß nicht genau, was ich heute erreichen will.",
    segment: "ziel",
    advice: "Ein konkretes Ziel gibt Richtung. Frag dich: Was genau, woran erkenne ich den Erfolg, wie viel Zeit?",
    strategyIds: ["smart-ziele", "lernziele-konkretisieren", "selbstdiagnose"],
  },
];

export const SITUATION_BY_ID: Record<string, Situation> = Object.fromEntries(SITUATIONS.map((s) => [s.id, s]));

export function recommendForSituation(situationId: string): Situation | undefined {
  return SITUATION_BY_ID[situationId];
}

export function situationsForSegment(segment: SegmentId): Situation[] {
  return SITUATIONS.filter((s) => s.segment === segment);
}
