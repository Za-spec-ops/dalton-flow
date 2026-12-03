import type { NextRequest } from "next/server";
import { PARTICIPANT_COOKIE } from "@/server/auth";
import { apiError } from "@/server/http";
import { getParticipantByToken, toStudentSnapshot } from "@/server/lessons";
import { onLessonEvent } from "@/server/runtime-store";
import { sseResponse } from "@/server/sse";

export const dynamic = "force-dynamic";

/** Echtzeit für Schüler:innen: nur Stundeninfos und der eigene Zustand. */
export async function GET(req: NextRequest) {
  const token = req.cookies.get(PARTICIPANT_COOKIE)?.value;
  const found = getParticipantByToken(token);
  if (!found) return apiError(401, "Keine aktive Teilnahme.", "no-session");
  const { roomId } = found.lesson;
  const myId = found.participant.id;

  return sseResponse(req, (send, close) => {
    send("snapshot", toStudentSnapshot(found.lesson, found.participant));
    return onLessonEvent((ev) => {
      if (ev.roomId !== roomId) return;
      if (ev.type === "ended" || ev.type === "reset") {
        send("ended", { reason: ev.type });
        close();
        return;
      }
      if (ev.type === "removed" && ev.scope === myId) {
        send("ended", { reason: "removed" });
        close();
        return;
      }
      if (ev.scope === "all" || ev.scope === myId) {
        const cur = getParticipantByToken(token);
        if (cur) send("snapshot", toStudentSnapshot(cur.lesson, cur.participant));
        else {
          send("ended", { reason: "ended" });
          close();
        }
      }
    });
  });
}
