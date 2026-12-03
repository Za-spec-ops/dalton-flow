import type { NextRequest } from "next/server";
import { apiError, checkMutation, handleError, json, readBody, requireRoomAccess } from "@/server/http";
import { applyTeacherAction, endLesson, getActiveLesson, resetLesson, startLesson, toTeacherSnapshot } from "@/server/lessons";
import { teacherLessonActionSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ roomId: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const { roomId } = await ctx.params;
  const access = requireRoomAccess(req, roomId);
  if (!access.ok) return access.res;
  return json(toTeacherSnapshot(access.room, getActiveLesson(roomId)));
}

/** Stundensteuerung: start · end · reset · startReflection · broadcast · Hilfe annehmen · Nachricht … */
export async function POST(req: NextRequest, ctx: Ctx) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const { roomId } = await ctx.params;
  const access = requireRoomAccess(req, roomId);
  if (!access.ok) return access.res;
  const { teacher, room } = access;
  const body = await readBody(req, teacherLessonActionSchema);
  if (!body.ok) return body.res;
  const a = body.data;
  try {
    switch (a.type) {
      case "start":
        startLesson(room, teacher);
        break;
      case "end":
        endLesson(room.id, teacher.username);
        break;
      case "reset":
        resetLesson(room, teacher);
        break;
      default: {
        const lesson = getActiveLesson(room.id);
        if (!lesson) return apiError(409, "Es läuft keine Daltonstunde.", "no-lesson");
        applyTeacherAction(lesson, a);
      }
    }
    return json(toTeacherSnapshot(room, getActiveLesson(room.id)));
  } catch (e) {
    return handleError(e);
  }
}
