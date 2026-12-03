/** Eingabevalidierung (zod) für alle API-Endpunkte. */
import { z } from "zod";
import { LIMITS } from "./lessons";

const text = (max: number) => z.string().max(max * 2);

export const supportLevel = z.enum(["angeleitet", "unterstuetzt", "selbststaendig"]);
export const goalCategory = z.enum(["aufgabe", "verstehen", "klassenarbeit", "wiederholen", "strategie", "abschliessen", "herausforderung", "eigenes"]);
export const supportType = z.enum(["verstaendnis", "anfangen", "nicht-weiter", "konzentration", "rueckmeldung", "lernziel"]);

export const studentActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("setSupportLevel"), level: supportLevel }),
  z.object({
    type: z.literal("setGoal"),
    goal: z.object({
      category: goalCategory,
      text: text(LIMITS.goalText).min(1, "Bitte formuliere ein Ziel."),
      criterion: text(LIMITS.criterion).default(""),
      plannedMinutes: z.number().int().min(1).max(180).nullable().default(null),
      concentration: z.number().int().min(1).max(5).nullable().default(null),
      shareConcentration: z.boolean().default(false),
    }),
  }),
  z.object({
    type: z.literal("setPlan"),
    steps: z.array(z.object({ id: z.string().max(20).optional(), text: text(LIMITS.stepText), done: z.boolean().optional(), minutes: z.number().int().min(1).max(120).nullable().optional() })).max(LIMITS.steps * 2),
    ifThen: z.array(z.object({ when: text(LIMITS.ifThenText), then: text(LIMITS.ifThenText) })).max(LIMITS.ifThen * 2),
    strategyIds: z.array(z.string().max(60)).max(30),
    confirm: z.boolean(),
  }),
  z.object({ type: z.literal("toggleStep"), stepId: z.string().max(20), done: z.boolean() }),
  z.object({ type: z.literal("addStep"), text: text(LIMITS.stepText) }),
  z.object({ type: z.literal("requestSupport"), supportType, note: text(LIMITS.note).default("") }),
  z.object({ type: z.literal("cancelSupport") }),
  z.object({ type: z.literal("completeReflection"), goalAchieved: z.enum(["ja", "teilweise", "nein"]), wantsSupportNext: z.boolean() }),
  z.object({ type: z.literal("dismissTeacherMessage") }),
  z.object({ type: z.literal("setShareConcentration"), share: z.boolean() }),
]);

const pid = z.string().min(1).max(20);
export const teacherLessonActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("end") }),
  z.object({ type: z.literal("reset") }),
  z.object({ type: z.literal("startReflection") }),
  z.object({ type: z.literal("broadcast"), text: text(LIMITS.broadcast) }),
  z.object({ type: z.literal("clearBroadcast") }),
  z.object({ type: z.literal("rotateCode") }),
  z.object({ type: z.literal("dismissNotice") }),
  z.object({ type: z.literal("ackSupport"), participantId: pid }),
  z.object({ type: z.literal("resolveSupport"), participantId: pid }),
  z.object({ type: z.literal("message"), participantId: pid, text: text(LIMITS.message) }),
  z.object({ type: z.literal("removeParticipant"), participantId: pid }),
]);

export const joinSchema = z.object({
  room: z.string().min(4).max(20),
  code: z.string().min(6).max(20).regex(/^[0-9 ]+$/),
});

export const loginSchema = z.object({
  username: z.string().min(1).max(60),
  password: z.string().min(1).max(200),
});

export const roomCreateSchema = z.object({ name: z.string().min(1, "Bitte einen Raumnamen angeben.").max(60) });
export const roomUpdateSchema = z.object({
  name: z.string().min(1).max(60).optional(),
  addMember: z.string().max(60).optional(),
  removeMemberId: z.string().max(60).optional(),
  regeneratePublicId: z.boolean().optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(1).max(200),
});

export const teacherCreateSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[A-Za-z0-9._-]+$/, "Benutzername: nur Buchstaben a–z, Ziffern, Punkt, Bindestrich, Unterstrich."),
  displayName: z.string().max(80).default(""),
  role: z.enum(["admin", "teacher"]).default("teacher"),
  password: z.string().min(1).max(200),
});

export const teacherUpdateSchema = z.object({
  active: z.boolean().optional(),
  role: z.enum(["admin", "teacher"]).optional(),
  displayName: z.string().max(80).optional(),
  newPassword: z.string().max(200).optional(),
});
