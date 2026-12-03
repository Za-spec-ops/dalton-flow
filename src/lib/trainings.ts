/**
 * Trainingsmodule: kurze, geführte Übungen (ca. 5–8 Minuten) zu Kernkompetenzen des
 * selbstregulierten Lernens. Jede Übung folgt dem Muster: verstehen → üben → anwenden → mitnehmen.
 * Alle Eingaben bleiben im Browser; es wird kein Fortschritt gespeichert.
 */
import type { SegmentId } from "./compass";
import type { SourceKey } from "./sources";

export interface ChoiceOption {
  text: string;
  /** "gut" = empfehlenswert, "teils" = möglich, aber verbesserbar, "weniger" = wenig hilfreich */
  rating: "gut" | "teils" | "weniger";
  feedback: string;
}

export type TrainingStep =
  | { kind: "info"; title: string; body: string[]; example?: { bad: string; good: string } }
  | { kind: "choice"; title: string; scenario: string; question: string; options: ChoiceOption[] }
  | { kind: "goal"; title: string; prompt: string; placeholder: string }
  | { kind: "order"; title: string; prompt: string; items: string[]; explanation: string }
  | { kind: "split"; title: string; prompt: string; placeholder: string }
  | { kind: "ifthen"; title: string; prompt: string; triggers: string[]; actions: string[] }
  | { kind: "write"; title: string; prompt: string; fields: { label: string; placeholder?: string }[] };

export interface Training {
  id: string;
  title: string;
  teaser: string;
  segment: SegmentId;
  minutes: number;
  steps: TrainingStep[];
  /** Strategien zum Weiterlesen */
  strategyIds: string[];
  sources: SourceKey[];
}

export const TRAININGS: Training[] = [
  {
    id: "lernziel-konkretisieren",
    title: "Lernziel konkretisieren",
    teaser: "Aus „Ich mache Mathe“ wird ein Ziel, bei dem du am Ende weißt, ob du es geschafft hast.",
    segment: "ziel",
    minutes: 6,
    strategyIds: ["smart-ziele", "lernziele-konkretisieren"],
    sources: ["locke2002", "doran1981"],
    steps: [
      {
        kind: "info",
        title: "Was macht ein Ziel konkret?",
        body: [
          "Ein konkretes Ziel beantwortet drei Fragen: Woran genau arbeite ich? Was tue ich dabei? Woran erkenne ich, dass ich fertig bin?",
          "Ziele wie „Ich gebe mein Bestes“ klingen gut, helfen aber wenig – du kannst nie sagen, ob du sie erreicht hast.",
        ],
        example: {
          bad: "Ich lerne Englisch.",
          good: "Ich übe die 20 Vokabeln aus Unit 4, bis ich mindestens 16 ohne Nachsehen kann.",
        },
      },
      {
        kind: "choice",
        title: "Welches Ziel ist konkreter?",
        scenario: "Mia möchte sich auf die Mathearbeit zu Brüchen vorbereiten.",
        question: "Welches Ziel hilft ihr in der Daltonstunde am meisten?",
        options: [
          { text: "Ich lerne für die Mathearbeit.", rating: "weniger", feedback: "Hier fehlt, was genau Mia tut und woran sie merkt, dass sie fertig ist." },
          { text: "Ich mache heute Brüche.", rating: "teils", feedback: "Das Thema ist genannt – aber was „machen“ heißt und wann sie fertig ist, bleibt offen." },
          { text: "Ich rechne die Aufgaben 1–8 auf dem Übungsblatt zum Kürzen und kontrolliere sie mit den Lösungen.", rating: "gut", feedback: "Genau: Material, Tätigkeit und Kontrolle sind klar. Mia weiß am Ende, ob sie es geschafft hat." },
        ],
      },
      {
        kind: "choice",
        title: "Woran erkennst du es?",
        scenario: "Jonas hat als Ziel: „Ich verstehe die Fotosynthese.“",
        question: "Welches Erfolgskriterium passt am besten?",
        options: [
          { text: "Wenn ich mich gut fühle.", rating: "weniger", feedback: "Gefühle täuschen beim Lernen oft. Ein überprüfbares Kriterium ist verlässlicher." },
          { text: "Wenn ich den Text gelesen habe.", rating: "teils", feedback: "Lesen ist ein guter Schritt – aber gelesen heißt noch nicht verstanden." },
          { text: "Wenn ich den Ablauf ohne Buch in einer Skizze erklären kann.", rating: "gut", feedback: "Sehr gut: Das kann Jonas selbst überprüfen – und es ist gleichzeitig eine wirksame Lernstrategie (Abrufen)." },
        ],
      },
      {
        kind: "goal",
        title: "Jetzt du",
        prompt: "Schreibe ein Ziel für deine nächste Daltonstunde. Der Zielcheck gibt dir sofort Hinweise.",
        placeholder: "z. B. Ich bearbeite … und erkenne, dass ich fertig bin, wenn …",
      },
      {
        kind: "write",
        title: "Mitnehmen",
        prompt: "Was achtest du beim nächsten Ziel besonders?",
        fields: [{ label: "Mein Merksatz", placeholder: "z. B. Immer ein Erfolgskriterium dazuschreiben." }],
      },
    ],
  },
  {
    id: "aufgabe-zerlegen",
    title: "Aufgabe zerlegen",
    teaser: "Große Aufgaben wirken schnell überwältigend. In kleinen Schritten wird der Anfang leicht.",
    segment: "planen",
    minutes: 7,
    strategyIds: ["aufgaben-zerlegen", "zeitplanung", "zwischenziele"],
    sources: ["zimmerman2002", "locke2002"],
    steps: [
      {
        kind: "info",
        title: "Warum zerlegen?",
        body: [
          "Eine große Aufgabe hat keinen klaren Anfang – deshalb schieben wir sie auf. Kleine Schritte geben dir einen Startpunkt und zeigen dir unterwegs, wie weit du schon bist.",
          "Gute Schritte beginnen mit einem Tätigkeitswort, sind in 5–15 Minuten machbar und haben ein sichtbares Ergebnis.",
        ],
        example: { bad: "Referat machen", good: "1. Drei Quellen zum Thema suchen  2. Stichpunkte zu jeder Quelle notieren  3. Gliederung mit 4 Teilen erstellen" },
      },
      {
        kind: "order",
        title: "Bring die Schritte in eine sinnvolle Reihenfolge",
        prompt: "Aufgabe: „Eine Erörterung zum Thema Handyverbot schreiben.“ Ordne die Schritte mit den Pfeilen.",
        items: [
          "Aufgabenstellung lesen und Schlüsselwörter markieren",
          "Pro- und Contra-Argumente sammeln",
          "Argumente nach Stärke ordnen",
          "Einleitung und Hauptteil schreiben",
          "Schluss schreiben und mit Checkliste überprüfen",
        ],
        explanation:
          "Erst verstehen, dann sammeln, dann ordnen, dann schreiben, zum Schluss prüfen. Manche Schritte kann man auch anders anordnen – wichtig ist, dass du eine bewusste Entscheidung triffst.",
      },
      {
        kind: "split",
        title: "Zerlege deine eigene Aufgabe",
        prompt: "Denke an eine Aufgabe aus deinem Daltonplan. Schreibe 3–5 Schritte auf.",
        placeholder: "Schritt mit Tätigkeitswort, z. B. „Text auf S. 42 lesen und markieren“",
      },
      {
        kind: "write",
        title: "Mitnehmen",
        prompt: "Welcher deiner Schritte ist der allererste, den du nächstes Mal machst?",
        fields: [{ label: "Mein erster Schritt" }],
      },
    ],
  },
  {
    id: "ablenkung-loesen",
    title: "Ablenkungssituation lösen",
    teaser: "Ablenkung passiert jedem. Entscheidend ist, wie schnell du zurückfindest.",
    segment: "steuern",
    minutes: 6,
    strategyIds: ["ablenkungen-identifizieren", "wiedereinstieg", "smartphone-ablenkung"],
    sources: ["duckworth2016", "gollwitzer1999"],
    steps: [
      {
        kind: "info",
        title: "Ablenkung ist normal",
        body: [
          "Niemand kann 35 Minuten am Stück perfekt konzentriert sein. Wer gut lernt, merkt aber schneller, wenn er abschweift – und hat einen Plan, wie er zurückkommt.",
          "Am besten wirkt Vorbeugen: Ablenkungen außer Sicht bringen, bevor du anfängst. Es ist leichter, das Handy wegzulegen, als ihm zu widerstehen.",
        ],
      },
      {
        kind: "choice",
        title: "Situation 1",
        scenario: "Neben dir unterhalten sich zwei Mitschüler über ein Spiel. Du hörst immer wieder hin.",
        question: "Was hilft dir am ehesten?",
        options: [
          { text: "Ich höre noch kurz zu und arbeite dann weiter.", rating: "weniger", feedback: "„Noch kurz“ wird oft länger. Das Problem bleibt bestehen." },
          { text: "Ich suche mir – wenn erlaubt – einen ruhigeren Platz.", rating: "gut", feedback: "Die Umgebung zu ändern ist eine der wirksamsten Strategien: Die Ablenkung verschwindet ganz." },
          { text: "Ich bitte die beiden freundlich, leiser zu sein.", rating: "gut", feedback: "Auch gut – du kümmerst dich aktiv um deine Lernbedingungen." },
        ],
      },
      {
        kind: "choice",
        title: "Situation 2",
        scenario: "Du merkst, dass du seit fünf Minuten auf dieselbe Aufgabe starrst und an etwas anderes denkst.",
        question: "Was ist ein guter Wiedereinstieg?",
        options: [
          { text: "Ich lese mein Ziel und meinen nächsten Schritt noch einmal.", rating: "gut", feedback: "Genau: Ziel und nächster Schritt holen dich in Sekunden zurück." },
          { text: "Ich ärgere mich über mich selbst.", rating: "weniger", feedback: "Verständlich – aber Ärger kostet Energie. Abschweifen ist normal, entscheidend ist das Zurückkommen." },
          { text: "Ich mache eine sehr kurze Bewegungspause und starte dann mit dem kleinsten möglichen Schritt.", rating: "gut", feedback: "Gute Idee, solange die Pause kurz bleibt und du einen klaren Startpunkt hast." },
        ],
      },
      {
        kind: "ifthen",
        title: "Dein Plan gegen Ablenkung",
        prompt: "Baue einen Wenn-dann-Plan für deine häufigste Ablenkung.",
        triggers: ["ich merke, dass ich abschweife", "mein Handy vibriert", "andere sich neben mir unterhalten", "ich keine Lust mehr habe"],
        actions: [
          "lese ich mein Ziel und meinen nächsten Schritt",
          "lege ich das Handy in die Tasche",
          "setze ich mich um oder nutze Gehörschutz",
          "arbeite ich noch 5 Minuten am kleinsten Schritt weiter",
        ],
      },
    ],
  },
  {
    id: "wenn-dann-plan",
    title: "Wenn-dann-Plan erstellen",
    teaser: "Lege vorher fest, was du in einer schwierigen Situation tust – dann musst du im Moment nicht lange überlegen.",
    segment: "planen",
    minutes: 6,
    strategyIds: ["wenn-dann-plaene", "hilfekette"],
    sources: ["gollwitzer1999", "gollwitzer2006", "duckworth2011"],
    steps: [
      {
        kind: "info",
        title: "So funktionieren Wenn-dann-Pläne",
        body: [
          "Ein Wenn-dann-Plan verbindet eine Situation mit einer Handlung: „Wenn X passiert, dann tue ich Y.“ In der Forschung heißen sie Implementation Intentions.",
          "Sie wirken, weil du die Entscheidung schon vorher getroffen hast. Wenn die Situation eintritt, startet die Handlung fast automatisch.",
          "Wichtig: Das „Wenn“ beschreibt eine erkennbare Situation, das „Dann“ eine konkrete, sofort machbare Handlung.",
        ],
        example: {
          bad: "Wenn es schwer wird, dann strenge ich mich an.",
          good: "Wenn ich eine Aufgabe nach 5 Minuten nicht verstehe, dann schaue ich mir das Beispiel im Buch an.",
        },
      },
      {
        kind: "choice",
        title: "Welcher Plan ist gut formuliert?",
        scenario: "Lena vergisst oft, ihre Ergebnisse zu kontrollieren.",
        question: "Welcher Wenn-dann-Plan hilft ihr am meisten?",
        options: [
          { text: "Ich will meine Ergebnisse öfter kontrollieren.", rating: "weniger", feedback: "Das ist ein Vorsatz, aber kein Wenn-dann-Plan – es fehlt die auslösende Situation." },
          { text: "Wenn ich eine Aufgabe fertig habe, dann vergleiche ich sofort mit dem Lösungsblatt.", rating: "gut", feedback: "Klare Situation, klare Handlung. So wird Kontrollieren zur Gewohnheit." },
          { text: "Wenn ich Zeit habe, dann kontrolliere ich vielleicht.", rating: "teils", feedback: "„Wenn ich Zeit habe“ und „vielleicht“ machen den Plan unverbindlich." },
        ],
      },
      {
        kind: "ifthen",
        title: "Baue deinen eigenen Plan",
        prompt: "Wähle eine Situation und eine Handlung – oder formuliere eigene.",
        triggers: [
          "ich bei einer Aufgabe nicht weiterkomme",
          "ich merke, dass die Zeit knapp wird",
          "ich mit einem Schritt fertig bin",
          "ich nicht weiß, wie ich anfangen soll",
        ],
        actions: [
          "lese ich die Aufgabe noch einmal und markiere Schlüsselwörter",
          "konzentriere ich mich auf den wichtigsten nächsten Schritt",
          "hake ich ihn ab und lese den nächsten Schritt",
          "schreibe ich den allerersten kleinen Schritt auf",
        ],
      },
      {
        kind: "write",
        title: "Mitnehmen",
        prompt: "Schreibe deinen Plan dorthin, wo du ihn siehst – zum Beispiel auf die Lernkarte.",
        fields: [{ label: "Wann setzt du deinen Plan zum ersten Mal ein?" }],
      },
    ],
  },
  {
    id: "strategie-auswaehlen",
    title: "Lernstrategie auswählen",
    teaser: "Nicht jede Strategie passt zu jeder Aufgabe. Hier übst du, die passende zu finden.",
    segment: "steuern",
    minutes: 7,
    strategyIds: ["active-recall", "spaced-practice", "elaborieren", "strategiewechsel"],
    sources: ["dunlosky2013", "roediger2006", "cepeda2006"],
    steps: [
      {
        kind: "info",
        title: "Die Strategie folgt dem Ziel",
        body: [
          "Willst du etwas behalten, hilft Abrufen: Buch zu, aufschreiben, was du noch weißt. Willst du etwas verstehen, hilft Erklären und Fragen stellen. Willst du eine Aufgabe lösen, hilft ein Beispiel und das Zerlegen der Aufgabe.",
          "Viele beliebte Methoden – mehrfach lesen, markieren – fühlen sich gut an, bringen aber laut Forschung vergleichsweise wenig. Das Gefühl „Ich kann das“ täuscht beim bloßen Wiederlesen leicht.",
        ],
      },
      {
        kind: "choice",
        title: "Vokabeln für Freitag",
        scenario: "Du musst bis Freitag 40 Vokabeln können. Heute ist Montag.",
        question: "Welches Vorgehen ist am wirksamsten?",
        options: [
          { text: "Am Donnerstagabend alle 40 Vokabeln mehrmals durchlesen.", rating: "weniger", feedback: "Kurzfristig klappt das manchmal – aber das Wissen ist schnell wieder weg." },
          { text: "Jeden Tag 10 Minuten: mich selbst abfragen und falsche Vokabeln öfter wiederholen.", rating: "gut", feedback: "Verteiltes Üben plus Selbstabfrage – beide Strategien gehören zu den am besten belegten." },
          { text: "Die Vokabeln einmal abschreiben.", rating: "teils", feedback: "Abschreiben kann helfen, ist aber weniger wirksam als dich selbst zu testen." },
        ],
      },
      {
        kind: "choice",
        title: "Ein schwieriger Sachtext",
        scenario: "Du sollst einen Sachtext über den Wasserkreislauf verstehen und erklären können.",
        question: "Was hilft dir am meisten?",
        options: [
          { text: "Alles Wichtige gelb markieren.", rating: "teils", feedback: "Markieren ist ein Anfang, aber allein wenig wirksam. Kombiniere es mit einer Zusammenfassung in eigenen Worten." },
          { text: "Nach jedem Absatz fragen: Warum ist das so? Und es in eigenen Worten erklären.", rating: "gut", feedback: "Elaborieren und Erklären verknüpfen neues Wissen mit dem, was du schon weißt." },
          { text: "Den Text dreimal lesen.", rating: "weniger", feedback: "Wiederholtes Lesen erzeugt das Gefühl von Verstehen, ohne dass du es wirklich prüfst." },
        ],
      },
      {
        kind: "choice",
        title: "Es klappt nicht",
        scenario: "Du nutzt seit 15 Minuten Karteikarten, aber die Mathe-Textaufgaben klappen trotzdem nicht.",
        question: "Was ist jetzt sinnvoll?",
        options: [
          { text: "Weitermachen – irgendwann klappt es.", rating: "weniger", feedback: "Durchhalten ist wichtig, aber nicht mit einer Strategie, die nicht passt." },
          { text: "Strategie wechseln: ein gelöstes Beispiel Schritt für Schritt nachvollziehen.", rating: "gut", feedback: "Genau: Wenn eine Strategie nicht passt, ist ein bewusster Wechsel klug – kein Aufgeben." },
          { text: "Die Lehrkraft fragen, nachdem ich das Beispiel versucht habe.", rating: "gut", feedback: "Hilfe holen gehört zum selbstständigen Lernen – besonders mit einer konkreten Frage." },
        ],
      },
      {
        kind: "write",
        title: "Mitnehmen",
        prompt: "Welche Strategie möchtest du in deiner nächsten Daltonstunde ausprobieren – und wofür?",
        fields: [{ label: "Strategie und Aufgabe" }],
      },
    ],
  },
  {
    id: "reflexion-durchfuehren",
    title: "Reflexion durchführen",
    teaser: "Ein guter Rückblick dauert fünf Minuten und macht die nächste Stunde besser.",
    segment: "reflexion",
    minutes: 6,
    strategyIds: ["zielerreichung-reflektieren", "strategien-anpassen", "lernjournal"],
    sources: ["zimmerman2000", "hattie2007"],
    steps: [
      {
        kind: "info",
        title: "Reflexion ist mehr als „War gut“",
        body: [
          "Bei der Reflexion schaust du nicht nur auf das Ergebnis, sondern auf deinen Weg: Was hat geholfen? Was hat gestört? Was ändere ich?",
          "Hilfreich ist, Erfolge und Misserfolge auf Dinge zurückzuführen, die du beeinflussen kannst – zum Beispiel deine Strategie oder deinen Plan – statt auf Begabung oder Glück.",
        ],
        example: {
          bad: "Lief nicht so gut.",
          good: "Ich habe nur 2 von 4 Schritten geschafft, weil ich zu lange für die erste Aufgabe gebraucht habe. Nächstes Mal plane ich Zeiten pro Schritt.",
        },
      },
      {
        kind: "choice",
        title: "Welche Reflexion hilft weiter?",
        scenario: "Tim hat sein Ziel nicht erreicht.",
        question: "Welcher Gedanke hilft ihm für die nächste Stunde?",
        options: [
          { text: "Ich bin einfach schlecht in Mathe.", rating: "weniger", feedback: "Das erklärt nichts und lässt sich nicht ändern. Besser: auf Strategie und Plan schauen." },
          { text: "Mein Ziel war zu groß. Nächstes Mal nehme ich mir drei statt sechs Aufgaben vor.", rating: "gut", feedback: "Genau: konkrete Ursache, konkrete Veränderung." },
          { text: "Egal, nächstes Mal wird es besser.", rating: "teils", feedback: "Zuversicht ist gut – aber ohne Veränderung passiert oft dasselbe wieder." },
        ],
      },
      {
        kind: "write",
        title: "Probiere es aus",
        prompt: "Denke an deine letzte Daltonstunde.",
        fields: [
          { label: "Was hat mir geholfen?" },
          { label: "Was hat mich behindert?" },
          { label: "Was mache ich nächstes Mal anders?" },
        ],
      },
    ],
  },
];

export const TRAINING_BY_ID: Record<string, Training> = Object.fromEntries(TRAININGS.map((t) => [t.id, t]));
