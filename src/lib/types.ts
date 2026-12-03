/**
 * Gemeinsame Datentypen für Client und Server.
 * Bewusst minimal: Nur was für die Stunde und die pädagogische Unterstützung nötig ist.
 */
import type { ParticipantStatus } from "./compass";

export type SupportLevel = "angeleitet" | "unterstuetzt" | "selbststaendig";

export const SUPPORT_LEVELS: { id: SupportLevel; title: string; description: string }[] = [
  {
    id: "angeleitet",
    title: "Angeleitet",
    description: "Ich möchte Schritt für Schritt begleitet werden – mit Beispielen und Fragen.",
  },
  {
    id: "unterstuetzt",
    title: "Unterstützt",
    description: "Ein paar Hinweise reichen mir. Die Entscheidungen treffe ich selbst.",
  },
  {
    id: "selbststaendig",
    title: "Selbstständig",
    description: "Ich nutze den Kompass nur zur Orientierung und plane eigenständig.",
  },
];

export type GoalCategory =
  | "aufgabe"
  | "verstehen"
  | "klassenarbeit"
  | "wiederholen"
  | "strategie"
  | "abschliessen"
  | "herausforderung"
  | "eigenes";

export const GOAL_CATEGORIES: { id: GoalCategory; label: string; example: string }[] = [
  { id: "aufgabe", label: "Eine bestimmte Aufgabe vollständig bearbeiten", example: "Ich bearbeite heute die Aufgaben 3 bis 6 auf S. 84 und vergleiche danach mit den Lösungen." },
  { id: "verstehen", label: "Ein Thema verstehen", example: "Ich kann am Ende der Stunde in eigenen Worten erklären, was eine lineare Funktion ist, und ein eigenes Beispiel nennen." },
  { id: "klassenarbeit", label: "Mich auf eine Klassenarbeit vorbereiten", example: "Ich teste mich mit 10 Übungsaufgaben zur Prozentrechnung und notiere, welche Aufgabentypen ich noch üben muss." },
  { id: "wiederholen", label: "Meine Kenntnisse wiederholen", example: "Ich wiederhole die 30 Vokabeln aus Unit 3, indem ich mich selbst abfrage, bis ich mindestens 25 sicher kann." },
  { id: "strategie", label: "Eine bestimmte Lernstrategie ausprobieren", example: "Ich probiere Active Recall aus: Ich lese den Text, schließe das Buch und schreibe auf, was ich noch weiß." },
  { id: "abschliessen", label: "Eine begonnene Aufgabe abschließen", example: "Ich schreibe den Schluss meiner Erörterung fertig und überprüfe sie mit der Checkliste." },
  { id: "herausforderung", label: "An einer individuellen Herausforderung arbeiten", example: "Ich löse die zwei Knobelaufgaben vom Zusatzblatt und schreibe meinen Lösungsweg nachvollziehbar auf." },
  { id: "eigenes", label: "Etwas anderes – ich formuliere mein eigenes Ziel", example: "" },
];

export interface Goal {
  category: GoalCategory;
  text: string;
  criterion: string;
  plannedMinutes: number | null;
  /** Selbsteinschätzung 1–5: „Wie gut kannst du heute konzentriert arbeiten?“ */
  concentration: number | null;
  /** Nur wenn true, sieht die Lehrkraft die Konzentrations-Selbsteinschätzung */
  shareConcentration: boolean;
}

export interface Step {
  id: string;
  text: string;
  done: boolean;
  /** geschätzte Minuten (optional, für die Zeitplanung) */
  minutes: number | null;
}

export interface IfThenPlan {
  id: string;
  when: string;
  then: string;
}

export type SupportType = "verstaendnis" | "anfangen" | "nicht-weiter" | "konzentration" | "rueckmeldung" | "lernziel";

export const SUPPORT_TYPES: { id: SupportType; label: string; short: string; selfHelp: string[] }[] = [
  { id: "verstaendnis", short: "Verständnisfrage", label: "Ich habe eine Verständnisfrage.", selfHelp: ["vorwissen-aktivieren", "beispiele-gegenbeispiele"] },
  { id: "anfangen", short: "Weiß nicht, wie anfangen", label: "Ich weiß nicht, wie ich anfangen soll.", selfHelp: ["aufgaben-zerlegen", "aufgabenstellung-analysieren"] },
  { id: "nicht-weiter", short: "Kommt nicht weiter", label: "Ich komme bei einer Aufgabe nicht weiter.", selfHelp: ["hilfekette", "think-aloud"] },
  { id: "konzentration", short: "Konzentration fällt schwer", label: "Ich kann mich gerade schlecht konzentrieren.", selfHelp: ["wiedereinstieg", "aufmerksamkeitsroutine"] },
  { id: "rueckmeldung", short: "Möchte Rückmeldung", label: "Ich brauche eine Rückmeldung zu meiner Arbeit.", selfHelp: ["selbstdiagnose", "lernfortschritt-pruefen"] },
  { id: "lernziel", short: "Gespräch über Lernziel", label: "Ich möchte mit jemandem über mein Lernziel sprechen.", selfHelp: ["smart-ziele", "lernziele-konkretisieren"] },
];

export const SUPPORT_TYPE_SHORT: Record<SupportType, string> = Object.fromEntries(
  SUPPORT_TYPES.map((t) => [t.id, t.short]),
) as Record<SupportType, string>;

export const SUPPORT_TYPE_LABEL: Record<SupportType, string> = Object.fromEntries(
  SUPPORT_TYPES.map((t) => [t.id, t.label]),
) as Record<SupportType, string>;

export interface SupportState {
  status: "none" | "requested" | "acknowledged";
  type: SupportType | null;
  note: string;
  requestedAt: number | null;
  acknowledgedAt: number | null;
}

export type GoalAchieved = "ja" | "teilweise" | "nein";

/** Nur diese Zusammenfassung der Reflexion verlässt das Gerät. Freitexte bleiben lokal. */
export interface ReflectionSummary {
  done: boolean;
  goalAchieved: GoalAchieved | null;
  wantsSupportNext: boolean;
}

export interface TimedMessage {
  text: string;
  at: number;
}

export interface ParticipantSelf {
  codename: string;
  supportLevel: SupportLevel | null;
  goal: Goal | null;
  steps: Step[];
  ifThen: IfThenPlan[];
  strategyIds: string[];
  planConfirmed: boolean;
  support: SupportState;
  reflection: ReflectionSummary;
  teacherMessage: TimedMessage | null;
}

export interface LessonInfo {
  id: string;
  roomName: string;
  roomPublicId: string;
  startedAt: number;
  durationMs: number;
  graceMs: number;
  reflectionForcedAtMs: number | null;
  broadcast: TimedMessage | null;
  strategyOfDayId: string;
}

export interface StudentSnapshot {
  serverNow: number;
  lesson: LessonInfo;
  me: ParticipantSelf;
}

export interface TeacherParticipantView {
  id: string;
  codename: string;
  status: ParticipantStatus;
  goal: Pick<Goal, "category" | "text" | "criterion" | "plannedMinutes"> | null;
  concentration: number | null;
  steps: Step[];
  currentStep: string | null;
  stepsDone: number;
  stepsTotal: number;
  support: SupportState;
  reflection: Pick<ReflectionSummary, "done" | "wantsSupportNext">;
  hasMessage: boolean;
  joinedAt: number;
  updatedAt: number;
}

export interface TeacherLessonView {
  id: string;
  startedAt: number;
  durationMs: number;
  graceMs: number;
  reflectionForcedAtMs: number | null;
  joinCode: string;
  joinCodeExpiresAt: number;
  broadcast: TimedMessage | null;
  participants: TeacherParticipantView[];
  /** Aggregierte, nicht personenbezogene Rückmeldung zur Zielerreichung */
  goalAchievedCounts: Record<GoalAchieved, number>;
  securityNotice: string | null;
}

export interface TeacherSnapshot {
  serverNow: number;
  room: { id: string; publicId: string; name: string };
  lesson: TeacherLessonView | null;
}

export interface ApiError {
  error: string;
  code?: string;
}
