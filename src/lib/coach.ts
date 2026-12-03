/**
 * Persönlicher Lerncoach: kurze, situationsbezogene Hinweise auf Basis konkreter Strategien.
 * Keine Punkte, keine Belohnungen, keine Bewertung. Der Umfang der Hinweise sinkt mit der
 * selbst gewählten Unterstützungsstufe (Fading: angeleitet → unterstützt → selbstständig).
 */
import type { LessonStage } from "./phases";
import { MINUTE } from "./phases";
import type { GoalAchieved, SupportLevel } from "./types";

export interface CoachContext {
  stage: LessonStage;
  remainingMs: number;
  supportLevel: SupportLevel | null;
  hasGoal: boolean;
  planConfirmed: boolean;
  stepsDone: number;
  stepsTotal: number;
  nextStep: string | null;
}

export interface CoachHint {
  text: string;
  strategyId?: string;
}

export function coachHint(ctx: CoachContext): CoachHint | null {
  const level = ctx.supportLevel ?? "angeleitet";
  const min = Math.ceil(ctx.remainingMs / MINUTE);

  // Selbstständig: nur Orientierung an Schlüsselstellen
  if (level === "selbststaendig") {
    if (ctx.stage === "steuern" && min <= 12 && min > 10 && ctx.stepsTotal > ctx.stepsDone) {
      return { text: "Noch gut 10 Minuten bis zur Reflexion. Passt dein Plan noch?" };
    }
    return null;
  }

  if (!ctx.hasGoal) {
    return {
      text: "Starte mit einem konkreten Ziel – dann weißt du, woran du heute arbeitest.",
      strategyId: "smart-ziele",
    };
  }
  if (!ctx.planConfirmed) {
    return {
      text: "Zerlege dein Ziel in 3–5 kleine Schritte. Der erste Schritt sollte in wenigen Minuten machbar sein.",
      strategyId: "aufgaben-zerlegen",
    };
  }

  if (ctx.stage === "steuern" || ctx.stage === "planen" || ctx.stage === "ziel") {
    const progress = ctx.stepsTotal > 0 ? ctx.stepsDone / ctx.stepsTotal : 0;

    if (ctx.stepsTotal > 0 && ctx.stepsDone === ctx.stepsTotal) {
      return {
        text: "Alle Schritte erledigt! Überprüfe deine Ergebnisse – oder teste dich selbst, ob du es ohne Hilfe kannst.",
        strategyId: "selbsttests",
      };
    }
    if (ctx.stage === "steuern" && min <= 20 && min > 10 && progress < 0.5) {
      return {
        text: `Du hast noch etwa ${min - 10} Minuten Arbeitszeit. Was ist der wichtigste nächste Schritt, um deinem Ziel näherzukommen? Vielleicht hilft ein realistisches Zwischenziel.`,
        strategyId: "zwischenziele",
      };
    }
    if (ctx.stage === "steuern" && min <= 30 && min > 20 && level === "angeleitet") {
      return {
        text: "Halbzeit der Arbeitsphase: Lies kurz dein Ziel. Bist du noch auf Kurs?",
        strategyId: "lernfortschritt-pruefen",
      };
    }
    if (level === "angeleitet" && ctx.nextStep) {
      return { text: `Dein nächster Schritt: „${ctx.nextStep}“. Konzentriere dich nur darauf.` };
    }
    return null;
  }

  if (ctx.stage === "reflexion" || ctx.stage === "nachlauf") {
    return {
      text: "Zeit für den Rückblick: Was hat heute funktioniert – und was nimmst du mit?",
      strategyId: "zielerreichung-reflektieren",
    };
  }
  return null;
}

/** Konzentrationsimpulse (freiwillig, standardmäßig aus). */
export const FOCUS_IMPULSES = [
  "Bist du noch bei deinem Ziel?",
  "Was ist dein nächster konkreter Arbeitsschritt?",
  "Brauchst du gerade eine Pause oder eine andere Strategie?",
  "Kannst du deine bisherigen Ergebnisse überprüfen?",
];

export interface ReflectionInput {
  goalAchieved: GoalAchieved;
  concentration: number; // 1–5
  satisfaction: number; // 1–5
  usedStrategy: string;
  requestedSupport: boolean;
  wantsSupportNext: boolean;
}

/**
 * Wertschätzende, nicht wertende Rückmeldungen zur Reflexion.
 * Fokus auf Prozess und Strategie (Hattie & Timperley: Feedback auf Prozess- und
 * Selbstregulationsebene), nicht auf die Person.
 */
export function reflectionFeedback(r: ReflectionInput): string[] {
  const out: string[] = [];
  if (r.goalAchieved === "ja") {
    out.push("Du hast dein Ziel erreicht. Was genau hat dazu beigetragen? Das kannst du nächstes Mal bewusst wieder einsetzen.");
  } else if (r.goalAchieved === "teilweise") {
    out.push("Du hast dein Ziel teilweise erreicht. Überlege, ob du dir für die nächste Stunde kleinere Arbeitsschritte vornehmen möchtest.");
  } else {
    out.push("Du hast dein Ziel dieses Mal nicht erreicht – das passiert beim Lernen. Wichtig ist, was du daraus ableitest: War das Ziel zu groß, der Plan unklar oder gab es viele Ablenkungen?");
  }

  if (r.concentration >= 4) {
    out.push("Du konntest dich gut konzentrieren. Welche Strategie oder Bedingung hat dir dabei geholfen?");
  } else if (r.concentration <= 2) {
    out.push("Konzentration war heute schwierig. Ein Wenn-dann-Plan oder ein anderer Arbeitsplatz kann nächstes Mal helfen.");
  }

  if (r.requestedSupport) {
    out.push("Du hast Unterstützung angefordert. Das ist ein sinnvoller Schritt beim selbstständigen Lernen.");
  }
  if (r.usedStrategy.trim().length > 0) {
    out.push("Du hast bewusst eine Strategie eingesetzt. Prüfe beim nächsten Mal, ob sie wieder passt – oder ob eine andere besser wäre.");
  }
  if (r.wantsSupportNext) {
    out.push("Du wünschst dir Unterstützung für die nächste Stunde. Deine Lehrkraft sieht diesen Wunsch – sprich sie gern auch direkt an.");
  }
  if (r.satisfaction <= 2 && r.goalAchieved !== "nein") {
    out.push("Du bist mit deiner Arbeitsweise nicht ganz zufrieden, obwohl du etwas geschafft hast. Was möchtest du konkret verändern?");
  }
  return out;
}
