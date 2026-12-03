import type { NextRequest } from "next/server";
import { PARTICIPANT_COOKIE, cookieOptions } from "@/server/auth";
import { apiError, checkMutation, clientKey, handleError, json, readBody } from "@/server/http";
import { joinLesson, toStudentSnapshot } from "@/server/lessons";
import { getRoomByPublicId } from "@/server/persistent-store";
import { hit } from "@/server/rate-limit";
import { joinSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";

/**
 * Beitritt zu einer laufenden Daltonstunde: Raumkennung + aktueller Beitrittscode (nur im Body).
 * Es werden KEINE personenbezogenen Daten abgefragt. Ergebnis: zufälliger Codename + httpOnly-Cookie.
 */
export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  // Großzügig, da sich ganze Klassen eine IP (NAT) teilen; Schutz pro Raum zusätzlich in joinLesson.
  if (!hit(`join:${clientKey(req)}`, 60, 60_000)) return apiError(429, "Zu viele Versuche. Bitte warte kurz.", "rate-limited");
  const body = await readBody(req, joinSchema);
  if (!body.ok) return body.res;
  const room = getRoomByPublicId(body.data.room);
  if (!room) return apiError(404, "Diesen Raum gibt es nicht. Prüfe den Raumcode.", "no-room");
  try {
    const { lesson, participant, token } = joinLesson(room, body.data.code);
    const res = json(toStudentSnapshot(lesson, participant));
    const maxAge = Math.ceil((lesson.startedAt + lesson.durationMs + lesson.graceMs - Date.now()) / 1000);
    res.cookies.set(PARTICIPANT_COOKIE, token, cookieOptions(Math.max(60, maxAge)));
    return res;
  } catch (e) {
    return handleError(e);
  }
}
