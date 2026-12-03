import type { NextRequest } from "next/server";
import { canManageRoom } from "@/server/auth";
import { apiError, checkMutation, json, readBody, requireRoomAccess } from "@/server/http";
import { endLesson } from "@/server/lessons";
import { deleteRoom, generatePublicRoomId, getTeacherByUsername, listRooms, updateRoom } from "@/server/persistent-store";
import { roomUpdateSchema } from "@/server/schemas";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ roomId: string }> };

/** Raum umbenennen, Kolleg:innen hinzufügen/entfernen, QR-Kennung erneuern (nur Eigentümer:in). */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const { roomId } = await ctx.params;
  const access = requireRoomAccess(req, roomId);
  if (!access.ok) return access.res;
  const { teacher, room } = access;
  if (!canManageRoom(teacher, room)) return apiError(403, "Nur die Raumverantwortliche Lehrkraft kann den Raum verwalten.", "forbidden");
  const body = await readBody(req, roomUpdateSchema);
  if (!body.ok) return body.res;
  const { name, addMember, removeMemberId, regeneratePublicId } = body.data;

  let memberIds = room.memberIds;
  if (addMember) {
    const other = getTeacherByUsername(addMember);
    if (!other || !other.active) return apiError(404, "Keine aktive Lehrkraft mit diesem Benutzernamen gefunden.");
    if (other.id === room.ownerId) return apiError(400, "Du bist bereits verantwortlich für diesen Raum.");
    if (!memberIds.includes(other.id)) memberIds = [...memberIds, other.id];
  }
  if (removeMemberId) memberIds = memberIds.filter((m) => m !== removeMemberId);

  let publicId = room.publicId;
  if (regeneratePublicId) {
    const taken = new Set(listRooms().map((r) => r.publicId));
    do publicId = generatePublicRoomId();
    while (taken.has(publicId));
  }
  const updated = updateRoom(room.id, { name: name?.trim() || room.name, memberIds, publicId });
  logSecurityEvent("room.updated", teacher.username, updated.name);
  return json({ room: { id: updated.id, publicId: updated.publicId, name: updated.name, memberIds: updated.memberIds } });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const { roomId } = await ctx.params;
  const access = requireRoomAccess(req, roomId);
  if (!access.ok) return access.res;
  if (!canManageRoom(access.teacher, access.room)) return apiError(403, "Nur die Raumverantwortliche Lehrkraft kann den Raum löschen.", "forbidden");
  endLesson(roomId, access.teacher.username);
  deleteRoom(roomId);
  logSecurityEvent("room.deleted", access.teacher.username, access.room.name);
  return json({ ok: true });
}
