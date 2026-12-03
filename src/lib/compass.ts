/**
 * Der Dalton-Kompass – einzige Quelle der Wahrheit für Segmente, Farben, Leitfragen,
 * Zeitfenster und Teilnehmerstatus. UI, Timer, Strategiezuordnung und Dashboard
 * leiten sich ausschließlich hieraus ab.
 */

export type SegmentId = "ziel" | "planen" | "steuern" | "reflexion";

export interface CompassSegment {
  id: SegmentId;
  index: number;
  title: string;
  shortTitle: string;
  question: string;
  explanation: string;
  /** Zimmerman-Phase, auf die sich das Segment bezieht */
  srlPhase: string;
  /** Route im Schülerbereich während der Stunde */
  route: string;
  /** Empfohlenes Zeitfenster in Minuten (bei 55-Minuten-Stunde) */
  window: string;
  /** Lucide-Iconname, wird in components/compass/icons.tsx aufgelöst */
  icon: "Target" | "ListChecks" | "Compass" | "Sparkles";
  color: { base: string; strong: string; tint: string; tintStrong: string };
  /** Selbstfragen für die druckbare Lernkarte (offline nutzbar) */
  selfQuestions: string[];
}

export const SEGMENTS: CompassSegment[] = [
  {
    id: "ziel",
    index: 0,
    title: "Ziel setzen",
    shortTitle: "Ziel",
    question: "Was möchte ich erreichen?",
    explanation:
      "Ein klares Ziel gibt deiner Lernzeit eine Richtung. Je konkreter es ist, desto leichter fällt der Start – und desto besser erkennst du am Ende, ob du es geschafft hast.",
    srlPhase: "Vorbereitung (Forethought)",
    route: "/lernen/ziel",
    window: "Minute 0–5",
    icon: "Target",
    color: { base: "#1D5FD1", strong: "#174BA6", tint: "#E8F0FC", tintStrong: "#C9DBF8" },
    selfQuestions: [
      "Was genau möchte ich heute schaffen?",
      "Woran erkenne ich, dass ich mein Ziel erreicht habe?",
      "Wie viel Zeit plane ich dafür ein?",
    ],
  },
  {
    id: "planen",
    index: 1,
    title: "Planen und handeln",
    shortTitle: "Planen",
    question: "Wie gehe ich vor?",
    explanation:
      "Ein Plan zerlegt dein Ziel in machbare Schritte. Du legst fest, womit du anfängst, welche Strategie du nutzt und was du tust, wenn etwas dazwischenkommt.",
    srlPhase: "Vorbereitung (Forethought)",
    route: "/lernen/planen",
    window: "Minute 5–10",
    icon: "ListChecks",
    color: { base: "#16803C", strong: "#106430", tint: "#E7F4EC", tintStrong: "#C5E6D1" },
    selfQuestions: [
      "Welche Schritte sind nötig – und in welcher Reihenfolge?",
      "Welche Lernstrategie passt zu meiner Aufgabe?",
      "Wenn … passiert, dann werde ich …",
    ],
  },
  {
    id: "steuern",
    index: 2,
    title: "Lernen steuern",
    shortTitle: "Steuern",
    question: "Was hilft mir, wenn es schwierig wird?",
    explanation:
      "Während du arbeitest, behältst du dein Ziel im Blick, prüfst deinen Fortschritt und wählst bewusst eine Strategie, wenn du feststeckst oder abgelenkt bist.",
    srlPhase: "Durchführung (Performance)",
    route: "/lernen/arbeiten",
    window: "Minute 10–45",
    icon: "Compass",
    color: { base: "#C2510F", strong: "#9A3F0A", tint: "#FCEEE5", tintStrong: "#F6D3BC" },
    selfQuestions: [
      "Bin ich noch bei meinem Ziel?",
      "Was ist mein nächster konkreter Schritt?",
      "Was kann ich tun, wenn ich nicht weiterkomme?",
    ],
  },
  {
    id: "reflexion",
    index: 3,
    title: "Reflektieren",
    shortTitle: "Reflexion",
    question: "Was nehme ich für das nächste Mal mit?",
    explanation:
      "Ein kurzer Rückblick zeigt dir, was funktioniert hat und was du ändern möchtest. So wird jede Daltonstunde ein bisschen besser als die letzte.",
    srlPhase: "Reflexion (Self-Reflection)",
    route: "/lernen/reflexion",
    window: "Minute 45–55",
    icon: "Sparkles",
    color: { base: "#7442C8", strong: "#5B32A0", tint: "#F1EBFA", tintStrong: "#DCCDF3" },
    selfQuestions: [
      "Habe ich mein Ziel erreicht – ganz, teilweise oder nicht?",
      "Was hat mir geholfen, was hat mich behindert?",
      "Was mache ich nächstes Mal anders?",
    ],
  },
];

export const SEGMENT_BY_ID: Record<SegmentId, CompassSegment> = Object.fromEntries(
  SEGMENTS.map((s) => [s.id, s]),
) as Record<SegmentId, CompassSegment>;

export function isSegmentId(x: unknown): x is SegmentId {
  return typeof x === "string" && x in SEGMENT_BY_ID;
}

/** Status einer teilnehmenden Person, wie er im Lehrkraft-Dashboard angezeigt wird. */
export type ParticipantStatus =
  | "ziel-offen"
  | "plant"
  | "arbeitet"
  | "braucht-unterstuetzung"
  | "unterstuetzung-aufgenommen"
  | "reflexion-abgeschlossen";

export const STATUS_META: Record<ParticipantStatus, { label: string; segment: SegmentId; priority: number }> = {
  "braucht-unterstuetzung": { label: "Benötigt Unterstützung", segment: "steuern", priority: 0 },
  "unterstuetzung-aufgenommen": { label: "Unterstützung aufgenommen", segment: "steuern", priority: 1 },
  "ziel-offen": { label: "Ziel noch nicht festgelegt", segment: "ziel", priority: 2 },
  plant: { label: "Plant die Arbeit", segment: "planen", priority: 3 },
  arbeitet: { label: "Arbeitet selbstständig", segment: "steuern", priority: 4 },
  "reflexion-abgeschlossen": { label: "Reflexion abgeschlossen", segment: "reflexion", priority: 5 },
};

export interface StatusInput {
  hasGoal: boolean;
  planConfirmed: boolean;
  supportStatus: "none" | "requested" | "acknowledged";
  reflectionDone: boolean;
}

export function deriveStatus(p: StatusInput): ParticipantStatus {
  if (p.supportStatus === "requested") return "braucht-unterstuetzung";
  if (p.supportStatus === "acknowledged") return "unterstuetzung-aufgenommen";
  if (p.reflectionDone) return "reflexion-abgeschlossen";
  if (!p.hasGoal) return "ziel-offen";
  if (!p.planConfirmed) return "plant";
  return "arbeitet";
}
