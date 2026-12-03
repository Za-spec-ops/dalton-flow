import type { NextRequest } from "next/server";
import { destroyAllSessionsFor } from "@/server/auth";
import { apiError, checkMutation, json, readBody, teacherFromRequest } from "@/server/http";
import { endLesson } from "@/server/lessons";
import { checkPasswordPolicy, hashPassword } from "@/server/passwords";
import { deleteTeacher, getTeacherById, listRooms, listTeachers, updateTeacher } from "@/server/persistent-store";
import { teacherUpdateSchema } from "@/server/schemas";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ teacherId: string }> };

function guard(req: NextRequest) {
  const t = teacherFromRequest(req);
  if (!t) return { res: apiError(401, "Bitte melde dich an.", "unauthenticated") };
  if (t.role !== "admin") return { res: apiError(403, "Nur für Administrator:innen.", "forbidden") };
  return { admin: t };
}

const otherActiveAdmins = (exceptId: string) => listTeachers().filter((t) => t.role === "admin" && t.active && t.id !== exceptId).length;

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const g = guard(req);
  if (!g.admin) return g.res;
  const { teacherId } = await ctx.params;
  const target = getTeacherById(teacherId);
  if (!target) return apiError(404, "Lehrkraft nicht gefunden.");
  const body = await readBody(req, teacherUpdateSchema);
  if (!body.ok) return body.res;
  const { active, role, displayName, newPassword } = body.data;
  if ((active === false || role === "teacher") && target.role === "admin" && otherActiveAdmins(target.id) === 0)
    return apiError(409, "Es muss mindestens eine aktive Administrator:in geben.");
  const patch: Parameters<typeof updateTeacher>[1] = {};
  if (active !== undefined) patch.active = active;
  if (role) patch.role = role;
  if (displayName !== undefined) patch.displayName = displayName.trim().slice(0, 80) || target.username;
  if (newPassword) {
    const p = checkPasswordPolicy(newPassword, target.username);
    if (!p.ok) return apiError(422, p.message!);
    patch.passwordHash = await hashPassword(newPassword);
  }
  updateTeacher(target.id, patch);
  if (active === false || newPassword) destroyAllSessionsFor(target.id);
  logSecurityEvent("teacher.updated", g.admin.username, target.username);
  return json({ ok: true });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const g = guard(req);
  if (!g.admin) return g.res;
  const { teacherId } = await ctx.params;
  const target = getTeacherById(teacherId);
  if (!target) return apiError(404, "Lehrkraft nicht gefunden.");
  if (target.id === g.admin.id) return apiError(409, "Du kannst dein eigenes Konto nicht löschen.");
  if (target.role === "admin" && otherActiveAdmins(target.id) === 0) return apiError(409, "Es muss mindestens eine aktive Administrator:in geben.");
  for (const r of listRooms().filter((r) => r.ownerId === target.id)) endLesson(r.id, g.admin.username);
  destroyAllSessionsFor(target.id);
  deleteTeacher(target.id);
  logSecurityEvent("teacher.deleted", g.admin.username, target.username);
  return json({ ok: true });
}
