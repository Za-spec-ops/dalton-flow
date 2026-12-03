/**
 * Zielcheck: regelbasierte, transparente Rückmeldung zur Qualität eines Lernziels.
 *
 * Pädagogische Grundlage: Zielsetzungstheorie (Locke & Latham) – spezifische, überprüfbare Ziele
 * wirken besser als „Gib dein Bestes“. Der Check bewertet NICHT die Person und blockiert nichts.
 * Er stellt Hilfsfragen, die Schüler:innen selbst beantworten. Keine KI, keine Datenübertragung.
 */

export type GoalQuality = "leer" | "vage" | "auf-dem-weg" | "konkret";

export interface GoalCheck {
  quality: GoalQuality;
  checks: {
    /** Benennt Inhalt/Material genau (Aufgabe, Seite, Thema, Zahl …) */
    konkret: boolean;
    /** Beschreibt eine beobachtbare Tätigkeit statt „lernen/machen“ */
    handlung: boolean;
    /** Enthält oder hat ein überprüfbares Erfolgskriterium */
    ueberpruefbar: boolean;
  };
  /** Hilfsfragen, die zur Verbesserung anregen (max. 2, priorisiert) */
  questions: string[];
  /** Kurze, wertschätzende Gesamtrückmeldung */
  message: string;
}

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

// Hinweise auf konkretes Material/Inhalt
const CONCRETE =
  /\d|aufgabe|nummer|\bnr\b|seite|\bs\.|kapitel|abschnitt|arbeitsblatt|\bab\b|vokabel|unit|lektion|text|gedicht|formel|regel|thema|funktion|gleichung|bruch|prozent|grammatik|zeitform|tense|referat|plakat|präsentation|erörterung|aufsatz|zusammenfassung|mindmap|karteikarte|protokoll|projekt|steckbrief|definition|begriff|quelle|karte|diagramm|versuch|experiment|wochenplan|daltonaufgabe|dalton-aufgabe|übung|übungsaufgabe|lernzettel/;

// Beobachtbare, eher spezifische Handlungen
const ACTION =
  /bearbeite|löse|schreibe|lese .* und|erkläre|erklären|übersetze|fasse .* zusammen|zusammenfass|erstelle|gestalte|teste|frage .* ab|abfragen|vergleiche|korrigiere|überarbeite|beende|schließe .* ab|abschließ|wiederhole .* (indem|mit|bis)|übe .* (indem|mit|bis)|rechne|zeichne|markiere|notiere|formuliere|beantworte|präsentiere|recherchiere|lerne .* auswendig|auswendig|skizziere|plane|ordne|sortiere|kontrolliere|überprüfe|prüfe|verbessere/;

// Hinweise auf ein Erfolgskriterium
const CRITERION =
  /überprüf|kontrollier|prüfe|lösung|fehlerfrei|ohne (hilfe|fehler|nachzuschauen|buch)|erklären kann|kann .* erklären|in eigenen worten|mindestens|alle\b|vollständig|fertig|abgeschlossen|bis ich|sodass|so dass|damit ich|richtig|sicher|checkliste|test|abfrag|\d+ ?(von|\/) ?\d+/;

// Typische vage Muster
const VAGUE_ONLY =
  /^(ich )?(will |möchte |werde )?(heute )?(ein bisschen |etwas |was |mal )?(lerne|lernen|mache|machen|übe|üben|arbeite|arbeiten)( an| für| in)? ?[a-zäöüß]{0,20}[.!]?$/;
const FILLER = /\b(irgendwas|irgendwie|bisschen|ein paar sachen|sachen|zeug|mal schauen|gucken|weitermachen)\b/;

export function checkGoal(text: string, criterion = ""): GoalCheck {
  const t = normalize(text);
  const c = normalize(criterion);

  if (t.length === 0) {
    return {
      quality: "leer",
      checks: { konkret: false, handlung: false, ueberpruefbar: false },
      questions: ["Was genau möchtest du heute schaffen?"],
      message: "Formuliere dein Ziel in einem Satz.",
    };
  }

  const words = t.split(" ").filter(Boolean).length;
  const vague = VAGUE_ONLY.test(t) || (FILLER.test(t) && words < 10);

  const konkret = !vague && CONCRETE.test(t) && words >= 4;
  const handlung = !vague && ACTION.test(t);
  const ueberpruefbar = (c.length >= 4 && (CRITERION.test(c) || c.split(" ").length >= 3)) || CRITERION.test(t);

  const questions: string[] = [];
  if (!konkret) questions.push("Was genau möchtest du schaffen? Nenne Aufgabe, Seite, Thema oder Menge.");
  if (!handlung) questions.push("Was wirst du dafür konkret tun – lösen, schreiben, erklären, dich selbst testen …?");
  if (!ueberpruefbar) questions.push("Woran erkennst du am Ende der Stunde, dass du dein Ziel erreicht hast?");

  const score = [konkret, handlung, ueberpruefbar].filter(Boolean).length;
  let quality: GoalQuality;
  let message: string;
  if (vague || score <= 1) {
    quality = "vage";
    message = "Ein guter Anfang! Mit ein paar Details wird dein Ziel greifbarer.";
  } else if (score === 2) {
    quality = "auf-dem-weg";
    message = "Fast geschafft – eine Ergänzung macht dein Ziel überprüfbar.";
  } else {
    quality = "konkret";
    message = "Dein Ziel ist konkret und überprüfbar. So weißt du genau, woran du arbeitest.";
  }

  return { quality, checks: { konkret, handlung, ueberpruefbar }, questions: questions.slice(0, 2), message };
}

export const GOAL_QUALITY_LABEL: Record<GoalQuality, string> = {
  leer: "Noch kein Ziel",
  vage: "Noch unscharf",
  "auf-dem-weg": "Auf dem Weg",
  konkret: "Konkret",
};
