import type { NextRequest } from "next/server";
import { apiError, checkMutation, handleError, json, readBody, teacherFromRequest } from "@/server/http";
import { getActiveLesson } from "@/server/lessons";
import { createRoom, listRoomsForTeacher } from "@/server/persistent-store";
import { roomCreateSchema } from "@/server/schemas";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const teacher = teacherFromRequest(req);
  if (!teacher) return apiError(401, "Bitte melde dich an.", "unauthenticated");
  const rooms = listRoomsForTeacher(teacher.id).map((r) => {
    const l = getActiveLesson(r.id);
    return {
      id: r.id,
      publicId: r.publicId,
      name: r.name,
      isOwner: r.ownerId === teacher.id,
      activeLesson: l ? { startedAt: l.startedAt, participants: l.participants.size } : null,
    };
  });
  return json({ rooms });
}

export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const teacher = teacherFromRequest(req);
  if (!teacher) return apiError(401, "Bitte melde dich an.", "unauthenticated");
  const body = await readBody(req, roomCreateSchema);
  if (!body.ok) return body.res;
  try {
    if (listRoomsForTeacher(teacher.id).length >= 50) return apiError(409, "Maximal 50 Räume pro Lehrkraft.");
    const room = createRoom(teacher.id, body.data.name);
    logSecurityEvent("room.created", teacher.username, room.name);
    return json({ room: { id: room.id, publicId: room.publicId, name: room.name } }, 201);
  } catch (e) {
    if (e instanceof Error && !(e as { code?: string }).code) return apiError(400, e.message);
    return handleError(e);
  }
}
