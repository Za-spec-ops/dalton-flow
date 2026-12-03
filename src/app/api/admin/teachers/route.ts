import type { NextRequest } from "next/server";
import { apiError, checkMutation, json, readBody, teacherFromRequest } from "@/server/http";
import { checkPasswordPolicy, hashPassword } from "@/server/passwords";
import { createTeacher, listRooms, listTeachers } from "@/server/persistent-store";
import { teacherCreateSchema } from "@/server/schemas";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";

function requireAdmin(req: NextRequest) {
  const t = teacherFromRequest(req);
  if (!t) return { res: apiError(401, "Bitte melde dich an.", "unauthenticated") };
  if (t.role !== "admin") return { res: apiError(403, "Nur für Administrator:innen.", "forbidden") };
  return { admin: t };
}

export async function GET(req: NextRequest) {
  const r = requireAdmin(req);
  if (!r.admin) return r.res;
  const rooms = listRooms();
  return json({
    teachers: listTeachers().map((t) => ({
      id: t.id,
      username: t.username,
      displayName: t.displayName,
      role: t.role,
      active: t.active,
      createdAt: t.createdAt,
      roomCount: rooms.filter((x) => x.ownerId === t.id).length,
    })),
  });
}

export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const r = requireAdmin(req);
  if (!r.admin) return r.res;
  const body = await readBody(req, teacherCreateSchema);
  if (!body.ok) return body.res;
  const policy = checkPasswordPolicy(body.data.password, body.data.username);
  if (!policy.ok) return apiError(422, policy.message!);
  try {
    const t = createTeacher({
      username: body.data.username,
      displayName: body.data.displayName,
      role: body.data.role,
      passwordHash: await hashPassword(body.data.password),
    });
    logSecurityEvent("teacher.created", r.admin.username, t.username);
    return json({ teacher: { id: t.id, username: t.username } }, 201);
  } catch (e) {
    return apiError(400, e instanceof Error ? e.message : "Fehler");
  }
}
