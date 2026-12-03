import type { NextRequest } from "next/server";
import { PARTICIPANT_COOKIE } from "@/server/auth";
import { apiError, checkMutation, handleError, json, readBody } from "@/server/http";
import { applyStudentAction, getParticipantByToken, toStudentSnapshot } from "@/server/lessons";
import { hit } from "@/server/rate-limit";
import { studentActionSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";

/** Schüleraktionen – werden nur bei bewusster Bestätigung gesendet (keine Tastaturüberwachung). */
export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const found = getParticipantByToken(req.cookies.get(PARTICIPANT_COOKIE)?.value);
  if (!found) return apiError(401, "Deine Sitzung ist abgelaufen. Bitte tritt der Stunde neu bei.", "no-session");
  if (!hit(`act:${found.participant.id}`, 120, 60_000)) return apiError(429, "Zu viele Anfragen. Bitte kurz warten.", "rate-limited");
  const body = await readBody(req, studentActionSchema);
  if (!body.ok) return body.res;
  try {
    applyStudentAction(found.lesson, found.participant, body.data);
    return json(toStudentSnapshot(found.lesson, found.participant));
  } catch (e) {
    return handleError(e);
  }
}
