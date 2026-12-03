import { NextResponse, type NextRequest } from "next/server";
import { PARTICIPANT_COOKIE } from "@/server/auth";
import { checkMutation, json } from "@/server/http";
import { getParticipantByToken, leaveLesson, toStudentSnapshot } from "@/server/lessons";

export const dynamic = "force-dynamic";

/** Eigener Zustand in der laufenden Stunde (nur mit gültigem Teilnehmer-Cookie). */
export async function GET(req: NextRequest) {
  const found = getParticipantByToken(req.cookies.get(PARTICIPANT_COOKIE)?.value);
  if (!found) {
    // 204 statt 404: „keine Teilnahme“ ist ein normaler Zustand, kein Fehler.
    const res = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    res.cookies.delete(PARTICIPANT_COOKIE);
    return res;
  }
  return json(toStudentSnapshot(found.lesson, found.participant));
}

/** „Stunde verlassen“: eigene Daten sofort löschen. */
export async function DELETE(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  leaveLesson(req.cookies.get(PARTICIPANT_COOKIE)?.value);
  const res = json({ ok: true });
  res.cookies.delete(PARTICIPANT_COOKIE);
  return res;
}
