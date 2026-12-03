import type { NextRequest } from "next/server";
import { requireRoomAccess } from "@/server/http";
import { getActiveLesson, toTeacherSnapshot } from "@/server/lessons";
import { getRoom } from "@/server/persistent-store";
import { onLessonEvent } from "@/server/runtime-store";
import { sseResponse } from "@/server/sse";

export const dynamic = "force-dynamic";

/** Echtzeit-Dashboard: gedrosselte Snapshots (max. 4/s) bei jeder Änderung im Raum. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await ctx.params;
  const access = requireRoomAccess(req, roomId);
  if (!access.ok) return access.res;

  return sseResponse(req, (send) => {
    const push = () => {
      const room = getRoom(roomId);
      if (room) send("snapshot", toTeacherSnapshot(room, getActiveLesson(roomId)));
    };
    push();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const off = onLessonEvent((ev) => {
      if (ev.roomId !== roomId || timer) return;
      timer = setTimeout(() => {
        timer = null;
        push();
      }, 250);
    });
    return () => {
      off();
      if (timer) clearTimeout(timer);
    };
  });
}
